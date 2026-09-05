import crypto from "crypto";
import { AppError } from "../../../middleware/error-handler";
import { AuthRepository } from "../repository/auth.repository";
import {
  AuthTokenModel,
  AuthUserModel,
  ChangePasswordInputModel,
  ForgotPasswordInputModel,
  LoginInputModel,
  RegisterInputModel,
  ResetPasswordInputModel,
  UpdateProfileInputModel,
} from "../model/auth.model";
import { AuthUtils } from "../utils/auth.utils";
import { config } from "../../../config";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function toPublicUser(user: AuthUserModel): AuthUserModel {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    companyName: user.companyName,
    country: user.country,
  };
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: RegisterInputModel): Promise<AuthUserModel> {
    const existing = await this.authRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError("VALIDATION_ERROR", "Email already registered", 422);
    }

    const passwordHash = await AuthUtils.hashPassword(input.password);
    const user = await this.authRepository.create({
      email: input.email,
      fullName: input.fullName,
      role: input.role,
      passwordHash,
    });
    return toPublicUser(user);
  }

  async login(input: LoginInputModel): Promise<AuthTokenModel> {
    const user = await this.authRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const passwordMatches = await AuthUtils.comparePassword(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const token = AuthUtils.generateToken(user);
    return { token, user: toPublicUser(user) };
  }

  async getProfile(userId: string): Promise<AuthUserModel> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new AppError("NOT_FOUND", `User with id '${userId}' not found`, 404);
    }
    return toPublicUser(user);
  }

  async updateProfile(userId: string, input: UpdateProfileInputModel): Promise<AuthUserModel> {
    const user = await this.authRepository.updateProfile(userId, input);
    if (!user) {
      throw new AppError("NOT_FOUND", `User with id '${userId}' not found`, 404);
    }
    return toPublicUser(user);
  }

  async changePassword(userId: string, input: ChangePasswordInputModel): Promise<void> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new AppError("NOT_FOUND", `User with id '${userId}' not found`, 404);
    }

    const matches = await AuthUtils.comparePassword(input.currentPassword, user.passwordHash);
    if (!matches) {
      throw new AppError("UNAUTHORIZED", "Current password is incorrect", 401);
    }

    const newHash = await AuthUtils.hashPassword(input.newPassword);
    await this.authRepository.updatePasswordHash(userId, newHash);
  }

  /**
   * Generates and stores a password reset token. NOTE: no email provider is
   * configured yet — the reset link is logged server-side instead of being
   * emailed. The token mechanism itself (generation, hashing, expiry,
   * one-time consumption) is fully real; only the delivery transport is a
   * stand-in pending real email infrastructure (see docs/CLIENT_REQUIREMENTS.md).
   */
  async forgotPassword(input: ForgotPasswordInputModel): Promise<void> {
    const user = await this.authRepository.findByEmail(input.email);
    // Always behave the same way whether or not the email exists, so this
    // endpoint can't be used to enumerate registered accounts.
    if (!user) return;

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await this.authRepository.setResetToken(user.id, tokenHash, expiresAt);

    const resetLink = `${config.appUrl}/auth/reset-password?token=${rawToken}`;
    // TODO: replace with a real email send once an email provider is configured.
    console.log(`[auth] Password reset requested for ${user.email}. Reset link (dev-only, not emailed): ${resetLink}`);
  }

  async resetPassword(input: ResetPasswordInputModel): Promise<void> {
    const tokenHash = hashToken(input.token);
    const user = await this.authRepository.findByResetTokenHash(tokenHash);
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid or expired reset token", 401);
    }

    const newHash = await AuthUtils.hashPassword(input.newPassword);
    await this.authRepository.updatePasswordHash(user.id, newHash);
    await this.authRepository.clearResetToken(user.id);
  }
}
