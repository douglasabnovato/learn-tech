/* Aprender.test.jsx — o convite do Laboratório: link comum para uma página pronta que existe em public/. */
import { existsSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Aprender } from "./Aprender";
import laboratorio from "../../constants/laboratorioData";

describe("Laboratório na página /aprender", () => {
  it("leva à lista, que existe com todas as demonstrações", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/aprender"]}>
        <Aprender />
      </MemoryRouter>,
    );
    expect(html).toContain(`<a href="${laboratorio.caminho}"`);
    expect(existsSync(`public${laboratorio.caminho}/index.html`)).toBe(true);
    const pastas = readdirSync(`public${laboratorio.caminho}`, { withFileTypes: true }).filter((e) => e.isDirectory());
    expect(pastas).toHaveLength(laboratorio.total);
  });
});
