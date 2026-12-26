import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("muestra el nombre de la app y el aviso del catálogo en español", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { level: 1, name: "ebooks-app" })).toBeInTheDocument();
    expect(screen.getByText("Estamos preparando el catálogo de libros.")).toBeInTheDocument();
  });
});
