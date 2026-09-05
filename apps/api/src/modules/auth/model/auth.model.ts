export interface AuthUserModel {
  id: string;
  email: string;
  fullName: string;
  role: "BUYER" | "SELLER" | "ADMIN";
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
