import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError";
import { logger } from "../lib/logger";

// express.json() lanza errores con `status` 4xx (JSON mal formado, cuerpo demasiado grande)
function clientErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) return undefined;
  const { status } = error;
  return typeof status === "number" && status >= 400 && status < 500 ? status : undefined;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({ message: error.issues[0]?.message ?? "Datos inválidos" });
    return;
  }

  const status = clientErrorStatus(error);
  if (status) {
    res.status(status).json({ message: "Solicitud inválida" });
    return;
  }

  logger.error({ err: error }, "Unhandled error");
  res.status(500).json({ message: "Error interno del servidor" });
};
