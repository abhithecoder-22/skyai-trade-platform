import { Request, Response, NextFunction } from "express";
import { AuthenticatedUser } from "../core/types/common.model";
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

    // TODO: Verify JWT via Supabase
    req.user = { id: "placeholder", email: "user@example.com", role: "BUYER" };
    next();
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
