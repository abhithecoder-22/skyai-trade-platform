import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodError, ZodSchema } from "zod";
import { AppError } from "../../middleware/error-handler";

type ValidationSchemas = {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
};

export class ValidateUtil {
  static request(schemas: ValidationSchemas): RequestHandler {
    return (req: Request, _res: Response, next: NextFunction) => {
      try {
        if (schemas.body) {
          req.body = schemas.body.parse(req.body);
        }
        if (schemas.query) {
          req.query = schemas.query.parse(req.query) as Request["query"];
        }
        if (schemas.params) {
          req.params = schemas.params.parse(req.params) as Request["params"];
        }
        next();
      } catch (error) {
        if (error instanceof ZodError) {
          const message = error.errors.map((e) => e.message).join(", ");
          next(new AppError("VALIDATION_ERROR", message, 422));
          return;
        }
        next(error);
      }
    };
  }
}
