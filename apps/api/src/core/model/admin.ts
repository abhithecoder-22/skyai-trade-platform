import { AdminRepository } from "../../modules/admin/repository/admin.repository";
import { AdminService } from "../../modules/admin/service/admin.service";
import { AdminController } from "../../modules/admin/controller/admin.controller";

const adminRepository = new AdminRepository();
const adminService = new AdminService(adminRepository);
export const adminController = new AdminController(adminService);
