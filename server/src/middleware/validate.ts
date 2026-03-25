import type { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

type Source = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, source: Source = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const zodErr = result.error as ZodError;
      const errors = zodErr.issues.map(issue => ({
        path:    issue.path.join('.'),
        message: issue.message,
      }));
      res.status(400).json({ success: false, error: 'Validation failed', statusCode: 400, details: errors });
      return;
    }
    // Replace with the parsed (coerced) data
    (req as unknown as Record<Source, unknown>)[source] = result.data;
    next();
  };
}
