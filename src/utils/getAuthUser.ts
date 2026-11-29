import { Request } from "express";
import { AuthUser } from "../types/auth";
import { AppError } from "./AppError";

export const getAuthUser = (req: Request): AuthUser => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user;
};
