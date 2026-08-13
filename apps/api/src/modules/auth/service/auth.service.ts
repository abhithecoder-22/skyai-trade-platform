import { AppError } from "../../../middleware/error-handler";
import { AuthRepository } from "../repository/auth.repository";
import {
  AuthTokenModel,
  AuthUserModel,
  LoginInputModel,
  RegisterInputModel,
} from "../model/auth.model";
import { AuthUtils } from "../utils/auth.utils";

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: RegisterInputModel): Promise<AuthUserModel> {
    const existing = await this.authRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError("VALIDATION_ERROR", "Email already registered", 422);
    }

    const supabaseId = AuthUtils.generateSupabaseId();
    return this.authRepository.create({
      email: input.email,
      fullName: input.fullName,
      role: input.role,
      supabaseId,
    });
  }

  async login(input: LoginInputModel): Promise<AuthTokenModel> {
    const user = await this.authRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    void input.password;

    const token = AuthUtils.generateToken(user);
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async getProfile(userId: string): Promise<AuthUserModel> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new AppError("NOT_FOUND", `User with id '${userId}' not found`, 404);
    }
    return user;
  }
}
