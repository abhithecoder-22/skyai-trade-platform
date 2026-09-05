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
  ResendVerificationInputModel,
  ResetPasswordInputModel,
  UpdateProfileInputModel,
  VerifyEmailInputModel,
} from "../model/auth.model";
import { AuthUtils } from "../utils/auth.utils";
import { config } from "../../../config";
import { MailerUtils } from "../../notification/utils/mailer.utils";
import { EmailTemplates } from "../../notification/utils/emailTemplates.utils";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function toPublicUser(user: AuthUserModel): AuthUserModel {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    companyName: user.companyName,
    country: user.country,
    emailVerified: user.emailVerified,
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

    // Fire-and-forget: verification email must never block or fail registration.
    void this.sendVerificationEmail(user.id, user.email).catch((err) => {
      console.error(`[auth] Failed to send verification email to ${user.email}:`, err);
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

    // Deliberately not blocking login on an unverified email — see
    // docs/CLIENT_REQUIREMENTS.md for why (avoids locking users out if
    // email delivery has an issue during initial SMTP setup).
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

  /** Generates and stores a password reset token, then emails it (falls back
   *  to a console log if SMTP isn't configured — see MailerUtils). */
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
    const { subject, html } = EmailTemplates.resetPassword(resetLink);
    await MailerUtils.send({ to: user.email, subject, html });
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

  private async sendVerificationEmail(userId: string, email: string): Promise<void> {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);
    await this.authRepository.setVerificationToken(userId, tokenHash, expiresAt);

    const verifyLink = `${config.appUrl}/auth/verify-email?token=${rawToken}`;
    const { subject, html } = EmailTemplates.verifyEmail(verifyLink);
    await MailerUtils.send({ to: email, subject, html });
  }

  async verifyEmail(input: VerifyEmailInputModel): Promise<void> {
    const tokenHash = hashToken(input.token);
    const user = await this.authRepository.findByVerificationTokenHash(tokenHash);
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid or expired verification token", 401);
    }
    await this.authRepository.markEmailVerified(user.id);
  }

  async resendVerification(input: ResendVerificationInputModel): Promise<void> {
    const user = await this.authRepository.findByEmail(input.email);
    // Same no-enumeration behavior as forgotPassword.
    if (!user || user.emailVerified) return;
    await this.sendVerificationEmail(user.id, user.email);
  }
}
