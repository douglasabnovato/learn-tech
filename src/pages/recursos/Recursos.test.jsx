/* Recursos.test.jsx — o convite da Biblioteca: links comuns para páginas prontas que existem em public/. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Recursos } from "./Recursos";
import biblioteca from "../../constants/bibliotecaData";

const html = renderToStaticMarkup(
  <MemoryRouter initialEntries={["/resources"]}>
    <Recursos />
  </MemoryRouter>,
);

describe("Biblioteca na página /resources", () => {
  it("leva à lista e a cada tema, em títulos que existem na página pronta", () => {
    expect(html).toContain(`href="${biblioteca.caminho}"`);
    const lista = readFileSync(`public${biblioteca.caminho}/index.html`, "utf8");
    expect(biblioteca.temas).toHaveLength(6);
    for (const { nome, caminho } of biblioteca.temas) {
      expect(html).toMatch(new RegExp(`<a href="${caminho}"[^>]*>${nome}</a>`));
      expect(lista).toContain(`<h2 id="${caminho.split("#")[1]}">${nome}</h2>`);
    }
  });

  it("o total anunciado é o número de páginas, e o estilo e a busca estão no lugar", () => {
    const pastas = readdirSync(`public${biblioteca.caminho}`, { withFileTypes: true }).filter((e) => e.isDirectory());
    expect(pastas).toHaveLength(biblioteca.total);
    expect(html).toContain(`Ver os ${biblioteca.total} textos`);
    for (const f of ["biblioteca.css", "biblioteca.js"]) expect(existsSync(`public/trilha/${f}`), f).toBe(true);
  });
});
