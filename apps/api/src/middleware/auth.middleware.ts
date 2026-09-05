import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthenticatedUser } from "../core/types/common.model";
import { AuthUtils } from "../modules/auth/utils/auth.utils";
import { AppError } from "./error-handler";

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

export class AuthMiddleware {
  static authenticate(req: AuthRequest, _res: Response, next: NextFunction): void {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError("UNAUTHORIZED", "Missing or invalid authorization header", 401);
    }

    const token = header.slice("Bearer ".length);

    try {
      const payload = AuthUtils.verifyToken(token);
      req.user = { id: payload.sub, email: payload.email, role: payload.role };
      next();
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        throw new AppError("UNAUTHORIZED", "Session expired, please log in again", 401);
      }
      throw new AppError("UNAUTHORIZED", "Invalid or expired token", 401);
    }
  }

  static requireRole(...roles: string[]) {
    return (req: AuthRequest, _res: Response, next: NextFunction): void => {
      if (!req.user || !roles.includes(req.user.role)) {
        throw new AppError("FORBIDDEN", "Insufficient permissions", 403);
      }
      next();
    };
  }
}
