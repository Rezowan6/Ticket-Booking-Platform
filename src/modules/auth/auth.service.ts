import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import { LoginInput, SignupInput } from "./auth.schema";
import * as authRepository from "./auth.repository";

const SALT_ROUNDS = 10;
const INVALID_CREDENTIALS = "Invalid email or password";

export const signup = async (
  input: SignupInput,
): Promise<authRepository.PublicUser> => {
  const existing = await authRepository.findByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);
  return authRepository.createUser(
    input.name,
    input.email,
    hashedPassword,
    input.role ?? "attendee",
  );
};

export const login = async (
  input: LoginInput,
): Promise<{
  token: string;
  user: { id: number; name: string; email: string; role: string };
}> => {
  const user = await authRepository.findByEmail(input.email);
  if (!user) {
    throw new AppError(401, INVALID_CREDENTIALS);
  }

  const isMatch = await bcrypt.compare(input.password, user.password);
  if (!isMatch) {
    throw new AppError(401, INVALID_CREDENTIALS);
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};
