import { prisma } from "@skyai/database";
import { AuthUserRecordModel, CreateUserDataModel } from "../model/auth.model";

export class AuthRepository {
  async findByEmail(email: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      passwordHash: user.passwordHash,
    };
  }

  async create(data: CreateUserDataModel): Promise<AuthUserRecordModel> {
    const user = await prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        passwordHash: data.passwordHash,
      },
    });
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      passwordHash: user.passwordHash,
    };
  }

  async findById(id: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      passwordHash: user.passwordHash,
    };
  }
}
