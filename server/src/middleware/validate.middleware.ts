import { RequestHandler } from "express";
import { ZodType } from "zod";
import { AppError, FieldError } from "../utils/AppError";

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export const validate =
  (schemas: ValidationSchemas): RequestHandler =>
  (req, _res, next) => {
    const errors: FieldError[] = [];

    const run = (
      schema: ZodType | undefined,
      data: unknown,
      onSuccess?: (value: unknown) => void,
    ): void => {
      if (!schema) return;
      const result = schema.safeParse(data);
      if (result.success) {
        onSuccess?.(result.data);
        return;
      }
      for (const issue of result.error.issues) {
        errors.push({
          field: issue.path.map(String).join(".") || "body",
          message: issue.message,
        });
      }
    };

    run(schemas.body, req.body, (value) => {
      req.body = value;
    });
    run(schemas.params, req.params);
    run(schemas.query, req.query);

    if (errors.length > 0) {
      return next(new AppError(400, "Validation Error", errors));
    }
    next();
  };
