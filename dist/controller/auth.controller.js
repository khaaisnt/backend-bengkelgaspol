"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.me = exports.login = exports.register = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const env_1 = require("../config/env");
const userSelect = {
    id: true,
    name: true,
    email: true,
    phone: true,
    points: true,
    createdAt: true,
};
const signToken = (userId, email) => {
    return jsonwebtoken_1.default.sign({ sub: userId, email }, env_1.env.JWT_SECRET, {
        expiresIn: "1d",
    });
};
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    phone: zod_1.z.string().optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
});
const register = async (req, res, next) => {
    try {
        const payload = registerSchema.parse(req.body);
        const email = payload.email.toLowerCase().trim();
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            return res.status(409).json({ message: "Email already used" });
        }
        const hashedPassword = await bcrypt_1.default.hash(payload.password, 10);
        const user = await prisma_1.prisma.user.create({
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
    }
    catch (error) {
        return next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const payload = loginSchema.parse(req.body);
        const email = payload.email.toLowerCase().trim();
        const user = await prisma_1.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const passwordMatch = await bcrypt_1.default.compare(payload.password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const token = signToken(user.id, user.email);
        const safeUser = await prisma_1.prisma.user.findUnique({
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
    }
    catch (error) {
        return next(error);
    }
};
exports.login = login;
const me = async (req, res, next) => {
    try {
        const sub = typeof req.user === "object" && req.user !== null ? req.user.sub : null;
        if (!sub || typeof sub !== "string") {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const user = await prisma_1.prisma.user.findUnique({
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
    }
    catch (error) {
        return next(error);
    }
};
exports.me = me;
//# sourceMappingURL=auth.controller.js.map