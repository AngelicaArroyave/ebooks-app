import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      PORT: "3000",
      FRONTEND_URL: "http://localhost:5173",
    },
    coverage: {
      enabled: true,
      provider: "v8",
      include: ["src/**/*.ts"],
      // server.ts solo abre el puerto: las pruebas usan `app` directamente
      exclude: ["src/**/*.test.ts", "src/server.ts"],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
