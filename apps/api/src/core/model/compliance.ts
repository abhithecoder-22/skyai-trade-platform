import { ComplianceRepository } from "../../modules/compliance/repository/compliance.repository";
import { ComplianceService } from "../../modules/compliance/service/compliance.service";
import { ComplianceController } from "../../modules/compliance/controller/compliance.controller";

const complianceRepository = new ComplianceRepository();
const complianceService = new ComplianceService(complianceRepository);
export const complianceController = new ComplianceController(complianceService);
