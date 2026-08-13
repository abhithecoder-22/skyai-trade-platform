export interface AuthUserModel {
  id: string;
  email: string;
  fullName: string;
  role: "BUYER" | "SELLER" | "ADMIN";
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
  supabaseId: string;
}
