import { pool } from "../../config/db";
import { Role } from "../../types/auth";

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export interface UserWithPassword extends PublicUser {
  password: string;
}

export const findByEmail = async (
  email: string,
): Promise<UserWithPassword | null> => {
  const result = await pool.query<UserWithPassword>(
    "SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1",
    [email],
  );
  return result.rows[0] ?? null;
};

export const createUser = async (
  name: string,
  email: string,
  hashedPassword: string,
  role: Role,
): Promise<PublicUser> => {
  const result = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );
  return result.rows[0];
};
