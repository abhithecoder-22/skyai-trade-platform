import { prisma } from "@skyai/database";
import { AuthUserRecordModel, CreateUserDataModel, UpdateProfileInputModel } from "../model/auth.model";

function toRecord(user: {
  id: string;
  email: string;
  fullName: string;
  role: "BUYER" | "SELLER" | "ADMIN";
  passwordHash: string;
  companyName: string | null;
  country: string | null;
  emailVerified: boolean;
  supabaseId?: string | null;
}): AuthUserRecordModel {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    passwordHash: user.passwordHash,
    companyName: user.companyName ?? undefined,
    country: user.country ?? undefined,
    emailVerified: user.emailVerified,
    supabaseId: user.supabaseId ?? undefined,
  };
}

export class AuthRepository {
  async findByEmail(email: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? toRecord(user) : null;
  }

  async create(data: CreateUserDataModel): Promise<AuthUserRecordModel> {
    const user = await prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        passwordHash: data.passwordHash,
        supabaseId: data.supabaseId,
        emailVerified: data.emailVerified ?? false,
      },
    });
    return toRecord(user);
  }

  async findById(id: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? toRecord(user) : null;
  }

  async findBySupabaseId(supabaseId: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findUnique({ where: { supabaseId } });
    return user ? toRecord(user) : null;
  }

  async linkSupabaseId(id: string, supabaseId: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { supabaseId } });
  }

  async updateProfile(id: string, data: UpdateProfileInputModel): Promise<AuthUserRecordModel | null> {
    try {
      const user = await prisma.user.update({
        where: { id },
        data: {
          ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
          ...(data.companyName !== undefined ? { companyName: data.companyName } : {}),
          ...(data.country !== undefined ? { country: data.country } : {}),
        },
      });
      return toRecord(user);
    } catch {
      return null;
    }
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { passwordHash } });
  }

  async setResetToken(id: string, resetTokenHash: string, resetTokenExpiresAt: Date): Promise<void> {
    await prisma.user.update({ where: { id }, data: { resetTokenHash, resetTokenExpiresAt } });
  }

  async findByResetTokenHash(resetTokenHash: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findFirst({
      where: { resetTokenHash, resetTokenExpiresAt: { gt: new Date() } },
    });
    return user ? toRecord(user) : null;
  }

  async clearResetToken(id: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { resetTokenHash: null, resetTokenExpiresAt: null } });
  }

  async setVerificationToken(id: string, verificationTokenHash: string, verificationTokenExpiresAt: Date): Promise<void> {
    await prisma.user.update({ where: { id }, data: { verificationTokenHash, verificationTokenExpiresAt } });
  }

  async findByVerificationTokenHash(verificationTokenHash: string): Promise<AuthUserRecordModel | null> {
    const user = await prisma.user.findFirst({
      where: { verificationTokenHash, verificationTokenExpiresAt: { gt: new Date() } },
    });
    return user ? toRecord(user) : null;
  }

  async markEmailVerified(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { emailVerified: true, verificationTokenHash: null, verificationTokenExpiresAt: null },
    });
  }
}
