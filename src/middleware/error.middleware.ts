import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

type AppError = {
  status?: number;
  message?: string;
};

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      errors: err.flatten(),
    });
  }

  const statusCode = err.status ?? 500;
  const message = err.message ?? "Internal Server Error";

  return res.status(statusCode).json({ message });
};
