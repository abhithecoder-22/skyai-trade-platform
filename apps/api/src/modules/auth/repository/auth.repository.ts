import { CreateUserDataModel, AuthUserModel } from "../model/auth.model";

export class AuthRepository {
  async findByEmail(email: string): Promise<AuthUserModel | null> {
    void email;
    return null;
  }

  async create(data: CreateUserDataModel): Promise<AuthUserModel> {
    return {
      id: crypto.randomUUID(),
      email: data.email,
      fullName: data.fullName,
      role: data.role,
    };
  }

  async findById(id: string): Promise<AuthUserModel | null> {
    void id;
    return null;
  }
}
