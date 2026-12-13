import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export const notFoundHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(new AppError(404, "Route not found"));
};

const pgErrorMap: Record<string, { status: number; message: string }> = {
  "23505": { status: 409, message: "Resource already exists" },
  "23514": { status: 400, message: "Data violates a database constraint" },
  "23503": {
    status: 400,
    message: "Related resource not found or still in use",
  },
  "22P02": { status: 400, message: "Invalid input value" },
  "22003": { status: 400, message: "Numeric value out of range" },
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (typeof err === "object" && err !== null) {
    const e = err as { code?: unknown; type?: unknown };

    if (e.type === "entity.parse.failed") {
      res.status(400).json({ success: false, message: "Invalid JSON body" });
      return;
    }

    if (typeof e.code === "string" && pgErrorMap[e.code]) {
      const mapped = pgErrorMap[e.code];
      res
        .status(mapped.status)
        .json({ success: false, message: mapped.message });
      return;
    }
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};
