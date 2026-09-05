import { DocumentRepository } from "../../modules/document/repository/document.repository";
import { DocumentService } from "../../modules/document/service/document.service";
import { DocumentController } from "../../modules/document/controller/document.controller";
import { OrderRepository } from "../../modules/order/repository/order.repository";
import { ProductRepository } from "../../modules/product/repository/product.repository";
import { AuthRepository } from "../../modules/auth/repository/auth.repository";

const documentRepository = new DocumentRepository();
const orderRepository = new OrderRepository();
const productRepository = new ProductRepository();
const authRepository = new AuthRepository();
export const documentService = new DocumentService(documentRepository, orderRepository, productRepository, authRepository);
export const documentController = new DocumentController(documentService);
