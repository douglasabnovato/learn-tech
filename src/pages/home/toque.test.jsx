/* toque.test.jsx: na Home, todo link pequeno tem área de toque de 44 px, ou de 2rem nas listas do rodapé (WCAG 2.5.8). */
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Footer from "../../components/footer/Footer";
import Navbar from "../../components/nav/Navbar";
import { Home } from "./Home";

const html = renderToStaticMarkup(
  <MemoryRouter>
    <Navbar />
    <Home />
    <Footer />
  </MemoryRouter>,
);
const links = [...html.matchAll(/<(a)\b([^>]*)>(.*?)<\/a>/gs)].map(([, , atributos, dentro]) => ({
  classes: (atributos.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/),
  dentro,
  texto: dentro.replace(/<[^>]*>/g, "").trim(),
}));
const tem = (l, ...c) => c.every((x) => l.classes.includes(x));
/* O que dá a área: a classe toque, o cartão inteiro clicável, o espaço compensado, ou a altura do próprio botão. */
const temArea = (l) =>
  tem(l, "toque") ||
  tem(l, "after:absolute", "after:inset-0") ||
  tem(l, "py-2.5", "-my-2.5") ||
  l.classes.some((c) => /^(min-h-11|py-3)$/.test(c));

describe("área de toque na Home", () => {
  it("nenhum link de uma linha fica só com a altura do texto", () => {
    const pequenos = links.filter((l) => !/<(h3|img|p|div)\b/.test(l.dentro));
    expect(pequenos.length).toBeGreaterThan(30);
    expect(pequenos.filter((l) => !temArea(l)).map((l) => l.texto)).toEqual([]);
  });

  it("no rodapé, a área de um link não cobre a do vizinho", () => {
    const rodape = links.filter((l) => tem(l, "toque-lista"));
    expect(rodape).toHaveLength(13);
    expect(fs.readFileSync("src/index.css", "utf8")).toMatch(/\.toque-lista \{\s*--toque: 2rem;/);
  });

  it("o texto só para o leitor de tela não aparece num link com o texto em degradê", () => {
    expect(links.filter((l) => tem(l, "bg-clip-text") && l.dentro.includes("sr-only"))).not.toHaveLength(0);
    expect(links.filter((l) => tem(l, "toque", "bg-clip-text") && l.dentro.includes("sr-only"))).toEqual([]);
  });
});
