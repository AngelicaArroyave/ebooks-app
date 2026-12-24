import type { RequestHandler } from "express";
import type { ZodType } from "zod";

interface RequestParts {
  body?: unknown;
  params?: unknown;
  query?: unknown;
}

export function validate(schema: ZodType<RequestParts>): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.parse({ body: req.body, params: req.params, query: req.query });

    if (parsed.body !== undefined) req.body = parsed.body;
    if (parsed.params !== undefined) Object.assign(req.params, parsed.params);
    // En Express 5 `req.query` es un getter: no admite asignación directa
    if (parsed.query !== undefined) {
      Object.defineProperty(req, "query", { value: parsed.query, configurable: true });
    }

    next();
  };
}
