import type { ApiSuccessResponse, UserRole } from "../shared/api.model";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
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

export interface AuthFormErrors {
  email?: string;
  password?: string;
  fullName?: string;
  role?: string;
  general?: string;
}
