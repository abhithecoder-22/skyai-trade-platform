import { AppError } from "../../../middleware/error-handler";
import { PaginationUtil } from "../../../core/utils";
import { AdminRepository } from "../repository/admin.repository";
import {
  AdminListQueryModel,
  AdminStatsModel,
  CreateHsCodeInputModel,
  CreateRestrictedCountryInputModel,
  UpdateHsCodeInputModel,
  UpdateProductStatusInputModel,
  UpdateRestrictedCountryInputModel,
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

  // ─── HS codes ──────────────────────────────────────────
  async listHsCodes(query: AdminListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.adminRepository.findHsCodes(query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async createHsCode(input: CreateHsCodeInputModel) {
    return this.adminRepository.createHsCode(input);
  }

  async updateHsCode(id: string, input: UpdateHsCodeInputModel) {
    const hsCode = await this.adminRepository.updateHsCode(id, input);
    if (!hsCode) throw new AppError("NOT_FOUND", `HS code with id '${id}' not found`, 404);
    return hsCode;
  }

  async deleteHsCode(id: string) {
    const success = await this.adminRepository.deleteHsCode(id);
    if (!success) throw new AppError("NOT_FOUND", `HS code with id '${id}' not found`, 404);
  }

  // ─── Restricted countries ───────────────────────────────
  async listRestrictedCountries(query: AdminListQueryModel) {
    const { page, limit } = PaginationUtil.parse(query);
    const { items, total } = await this.adminRepository.findRestrictedCountries(query);
    return { items, meta: PaginationUtil.meta(page, limit, total) };
  }

  async createRestrictedCountry(input: CreateRestrictedCountryInputModel) {
    return this.adminRepository.createRestrictedCountry(input);
  }

  async updateRestrictedCountry(id: string, input: UpdateRestrictedCountryInputModel) {
    const country = await this.adminRepository.updateRestrictedCountry(id, input);
    if (!country) throw new AppError("NOT_FOUND", `Restricted country with id '${id}' not found`, 404);
    return country;
  }

  async deleteRestrictedCountry(id: string) {
    const success = await this.adminRepository.deleteRestrictedCountry(id);
    if (!success) throw new AppError("NOT_FOUND", `Restricted country with id '${id}' not found`, 404);
  }
}
