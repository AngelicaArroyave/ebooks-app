import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { Providers } from "./providers";
import { router, routes } from "./router";

describe("router", () => {
  it("muestra la página provisional en /", () => {
    render(
      <Providers>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/"] })} />
      </Providers>,
    );

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ebooks-app" })).toBeInTheDocument();
  });

  it("registra las rutas en el router del navegador", () => {
    expect(router.routes.map((route) => route.path)).toEqual(["/"]);
  });
});
