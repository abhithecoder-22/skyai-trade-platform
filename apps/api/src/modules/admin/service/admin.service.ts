import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { AdminRepository } from "../repository/admin.repository";
import {
  AdminListQueryModel,
  AdminStatsModel,
  UpdateProductStatusInputModel,
  UpdateUserStatusInputModel,
} from "../model/admin.model";

export class AdminService {
  constructor(private readonly adminRepository: AdminRepository) {}

  async listUsers(query: AdminListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.adminRepository.findUsers(query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async listProducts(query: AdminListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.adminRepository.findProducts(query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async getStats(): Promise<AdminStatsModel> {
    return this.adminRepository.getStats();
  }

  async updateUserStatus(id: string, input: UpdateUserStatusInputModel) {
    const user = await this.adminRepository.updateUserStatus(id, input.status);
    if (!user) throw new AppError("NOT_FOUND", `User with id '${id}' not found`, 404);
    return user;
  }

  async updateProductStatus(id: string, input: UpdateProductStatusInputModel) {
    const success = await this.adminRepository.updateProductStatus(id, input.status);
    if (!success) throw new AppError("NOT_FOUND", `Product with id '${id}' not found`, 404);
    return { id, status: input.status };
  }
}
