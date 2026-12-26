import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";

describe("GET /health", () => {
  it("responde ok", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it("permite por CORS solo el origen del frontend", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("responde 400 ante un JSON mal formado", async () => {
    const res = await request(app).post("/health").type("json").send("{");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: "Solicitud inválida" });
  });
});
