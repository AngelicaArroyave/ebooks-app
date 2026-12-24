import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

const valid = { NODE_ENV: "development", PORT: "3000", FRONTEND_URL: "http://localhost:5173" };

describe("parseEnv", () => {
  it("devuelve las variables con el puerto como número", () => {
    expect(parseEnv(valid)).toEqual({ ...valid, PORT: 3000 });
  });

  it.each(["NODE_ENV", "PORT", "FRONTEND_URL"])("nombra la variable %s si falta", (name) => {
    expect(() => parseEnv({ ...valid, [name]: undefined })).toThrow(name);
  });

  it("nombra todas las variables inválidas a la vez", () => {
    expect(() => parseEnv({})).toThrow("NODE_ENV, PORT, FRONTEND_URL");
  });
});
