import type { ApiSuccessResponse, UserRole } from "../shared/api.model";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  companyName?: string;
  country?: string;
  emailVerified: boolean;
  authProvider: "LOCAL" | "GOOGLE";
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  role: Extract<UserRole, "BUYER" | "SELLER">;
}

export interface AuthTokenResponse {
  token: string;
  user: AuthUser;
}

export type LoginResponse = ApiSuccessResponse<AuthTokenResponse>;
export type RegisterResponse = ApiSuccessResponse<AuthUser>;
export type MeResponse = ApiSuccessResponse<AuthUser>;

export interface UpdateProfileRequest {
  fullName?: string;
  companyName?: string;
  country?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface GoogleOAuthRequest {
  accessToken: string;
  role?: Extract<UserRole, "BUYER" | "SELLER">;
}

export interface AuthFormErrors {
  email?: string;
  password?: string;
  fullName?: string;
  role?: string;
  general?: string;
}
