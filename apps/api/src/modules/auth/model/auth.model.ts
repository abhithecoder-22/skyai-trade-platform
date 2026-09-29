export interface AuthUserModel {
  id: string;
  email: string;
  fullName: string;
  role: "BUYER" | "SELLER" | "ADMIN";
  companyName?: string;
  country?: string;
  emailVerified: boolean;
  /** "GOOGLE" for accounts created/linked via Google sign-in (no real password
   *  set — see AuthService.loginWithGoogle) — the frontend uses this to hide
   *  the change-password form for those accounts. */
  authProvider: "LOCAL" | "GOOGLE";
}

/** Internal repository-layer representation — includes the password hash.
 *  Never return this directly from a controller/service response. */
export interface AuthUserRecordModel extends Omit<AuthUserModel, "authProvider"> {
  passwordHash: string;
  supabaseId?: string;
}

export interface RegisterInputModel {
  email: string;
  password: string;
  fullName: string;
  role: "BUYER" | "SELLER";
}

export interface LoginInputModel {
  email: string;
  password: string;
}

export interface AuthTokenModel {
  token: string;
  user: Pick<AuthUserModel, "id" | "email" | "fullName" | "role">;
}

export interface CreateUserDataModel {
  email: string;
  fullName: string;
  role: "BUYER" | "SELLER";
  passwordHash: string;
  supabaseId?: string;
  emailVerified?: boolean;
}

export interface GoogleOAuthInputModel {
  /** Supabase session access token obtained client-side from
   *  `supabase.auth.signInWithOAuth({ provider: "google" })`. */
  accessToken: string;
  /** Only used when this Google account signs in for the first time (to
   *  create the user with the right role) — ignored for an existing account. */
  role?: "BUYER" | "SELLER";
}

export interface UpdateProfileInputModel {
  fullName?: string;
  companyName?: string;
  country?: string;
}

export interface ChangePasswordInputModel {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordInputModel {
  email: string;
}

export interface ResetPasswordInputModel {
  token: string;
  newPassword: string;
}

export interface VerifyEmailInputModel {
  token: string;
}

export interface ResendVerificationInputModel {
  email: string;
}
