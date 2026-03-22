import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { prisma } from "../lib/prisma";
import { env } from "../config/env";

const userSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  points: true,
  createdAt: true,
} as const;

const signToken = (userId: string, email: string) => {
  return jwt.sign({ sub: userId, email }, env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = registerSchema.parse(req.body);
    const email = payload.email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ message: "Email already used" });
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email,
        password: hashedPassword,
        phone: payload.phone,
      },
      select: userSelect,
    });

    const token = signToken(user.id, user.email);

    return res.status(201).json({
      message: "Register success",
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = loginSchema.parse(req.body);
    const email = payload.email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(payload.password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken(user.id, user.email);
    const safeUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: userSelect,
    });

    return res.status(200).json({
      message: "Login success",
      data: {
        user: safeUser,
        token,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sub =
      typeof req.user === "object" && req.user !== null ? req.user.sub : null;

    if (!sub || typeof sub !== "string") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        points: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ data: user });
  } catch (error) {
    return next(error);
  }
};
