import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { Stats } from "./stats/Stats";
import { QuickAccess } from "./quickaccess/QuickAccess";

const desenhar = (Parte) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <Parte />
    </MemoryRouter>,
  );

describe("títulos da página inicial", () => {
  it("os números do começo são texto: um h3 logo depois do h1 pularia um nível", () => {
    const html = desenhar(Stats);
    expect(html).toContain("text-2xl font-bold");
    expect(html).not.toMatch(/<h[1-6]/);
  });

  it("os cartões de acesso têm só o título, em h2, e a linha de cima é texto", () => {
    const html = desenhar(QuickAccess);
    expect(html.match(/<h[1-6]/g)).toEqual(["<h2", "<h2"]);
    expect(html).toContain(">Comportamentos</p>");
    expect(html).toContain(">Prêmios</p>");
  });
});

/* Fim de titulos.test.jsx */
