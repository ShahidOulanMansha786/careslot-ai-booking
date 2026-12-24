import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../lib/app-error';

interface Schemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

export function validate(schemas: Schemas): RequestHandler {
  return (req, _res, next) => {
    for (const part of ['body', 'query', 'params'] as const) {
      const schema = schemas[part];
      if (!schema) continue;
      const result = schema.safeParse(req[part] ?? {});
      if (!result.success) {
        const details = z.flattenError(result.error).fieldErrors;
        return next(
          new AppError(400, 'VALIDATION_FAILED', 'Please check the highlighted fields.', details),
        );
      }
      // Express 5 makes req.query read-only, so parsed values go on req.validated
      req.validated = { ...req.validated, [part]: result.data };
    }
    next();
  };
}
