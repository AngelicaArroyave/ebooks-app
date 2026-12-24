import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AppError } from "../errors/AppError";
import { logger } from "../lib/logger";
import { errorHandler } from "./errorHandler";

function run(error: unknown, headersSent = false) {
  const res = { headersSent, status: vi.fn().mockReturnThis(), json: vi.fn() };
  const next = vi.fn();
  errorHandler(error, {} as Request, res as unknown as Response, next);
  return { res, next };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("errorHandler", () => {
  it("responde el código y mensaje de un AppError", () => {
    const { res } = run(new AppError(409, "Conflicto"));

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ message: "Conflicto" });
  });

  it("responde 400 con el primer mensaje de un error de Zod", () => {
    const { error } = z.string({ error: "Texto requerido" }).safeParse(1);
    const { res } = run(error);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Texto requerido" });
  });

  it("responde 400 genérico ante un ZodError sin detalles", () => {
    const { res } = run(new z.ZodError([]));

    expect(res.json).toHaveBeenCalledWith({ message: "Datos inválidos" });
  });

  it("conserva el código 4xx de los errores de express", () => {
    const { res } = run({ status: 413 });

    expect(res.status).toHaveBeenCalledWith(413);
    expect(res.json).toHaveBeenCalledWith({ message: "Solicitud inválida" });
  });

  it.each([new Error("secreto interno"), { status: 503 }, null])(
    "responde 500 genérico y registra el error inesperado %o",
    (error) => {
      const log = vi.spyOn(logger, "error");
      const { res } = run(error);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Error interno del servidor" });
      expect(log).toHaveBeenCalled();
    },
  );

  it("delega en express si la respuesta ya se envió", () => {
    const error = new Error("tarde");
    const { res, next } = run(error, true);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });
});
