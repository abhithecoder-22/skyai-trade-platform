export interface AuthUserModel {
  id: string;
  email: string;
  fullName: string;
  role: "BUYER" | "SELLER" | "ADMIN";
  companyName?: string;
  country?: string;
  emailVerified: boolean;
}

/** Internal repository-layer representation — includes the password hash.
 *  Never return this directly from a controller/service response. */
export interface AuthUserRecordModel extends AuthUserModel {
  passwordHash: string;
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
