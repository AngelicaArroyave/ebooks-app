import type { JsonObject } from "swagger-ui-express";

export const openApiDocument: JsonObject = {
  openapi: "3.0.3",
  info: { title: "ebooks-app API", version: "0.1.0" },
  paths: {
    "/health": {
      get: {
        summary: "Estado del servicio",
        responses: {
          "200": {
            description: "El servicio está activo",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["ok"],
                  properties: { ok: { type: "boolean", example: true } },
                },
              },
            },
          },
        },
      },
    },
  },
};
