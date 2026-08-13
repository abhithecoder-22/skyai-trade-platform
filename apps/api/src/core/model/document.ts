import { DocumentRepository } from "../../modules/document/repository/document.repository";
import { DocumentService } from "../../modules/document/service/document.service";
import { DocumentController } from "../../modules/document/controller/document.controller";

const documentRepository = new DocumentRepository();
const documentService = new DocumentService(documentRepository);
export const documentController = new DocumentController(documentService);
