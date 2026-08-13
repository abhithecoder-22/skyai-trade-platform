import { ProductRepository } from "../../modules/product/repository/product.repository";
import { ProductService } from "../../modules/product/service/product.service";
import { ProductController } from "../../modules/product/controller/product.controller";

const productRepository = new ProductRepository();
const productService = new ProductService(productRepository);
export const productController = new ProductController(productService);
