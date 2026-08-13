import { AuthRepository } from "../../modules/auth/repository/auth.repository";
import { AuthService } from "../../modules/auth/service/auth.service";
import { AuthController } from "../../modules/auth/controller/auth.controller";

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
export const authController = new AuthController(authService);
