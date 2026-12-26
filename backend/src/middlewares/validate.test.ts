import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { errorHandler } from "./errorHandler";
import { validate } from "./validate";

const schema = z.object({
  body: z.object({ title: z.string({ error: "El título es obligatorio" }).trim() }),
  params: z.object({ id: z.string().toUpperCase() }),
  query: z.object({ page: z.coerce.number().default(1) }),
});

const app = express();
app.use(express.json());
app.post("/items/:id", validate(schema), (req, res) => {
  res.json({ body: req.body, params: req.params, query: req.query });
});
app.post("/empty", validate(z.object({})), (req, res) => {
  res.json({ body: req.body });
});
app.use(errorHandler);

describe("validate", () => {
  it("entrega al controlador body, params y query ya transformados", async () => {
    const res = await request(app).post("/items/abc?page=2").send({ title: "  Libro " });

    expect(res.body).toEqual({
      body: { title: "Libro" },
      params: { id: "ABC" },
      query: { page: 2 },
    });
  });

  it("responde 400 con el mensaje del esquema si la entrada es inválida", async () => {
    const res = await request(app).post("/items/abc").send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: "El título es obligatorio" });
  });

  it("no toca las partes que el esquema no declara", async () => {
    const res = await request(app).post("/empty").send({ keep: true });

    expect(res.body).toEqual({ body: { keep: true } });
  });
});
