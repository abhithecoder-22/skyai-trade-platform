import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../../../config";
import { AuthUserModel } from "../model/auth.model";

const SALT_ROUNDS = 10;

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: AuthUserModel["role"];
}

export class AuthUtils {
  static hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  static comparePassword(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }

  static generateToken(user: Pick<AuthUserModel, "id" | "email" | "role">): string {
    const payload: AuthTokenPayload = { sub: user.id, email: user.email, role: user.role };
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
  }

  static verifyToken(token: string): AuthTokenPayload {
    return jwt.verify(token, config.jwt.secret) as AuthTokenPayload;
  }
}
