/* Category.test.jsx: na Home, o card de categoria leva à lista filtrada, com o número dela (learn-tech#11). */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import categorias from "../../../constants/categoriesData";
import { CATALOGO_LOCAL } from "../../../services/conteudo";
import { Category } from "./Category";

it("todo filtro com programas tem um card com link e total certos; os outros cards não têm link", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <Category />
    </MemoryRouter>,
  );
  const links = [...html.matchAll(/href="\/programs\?categoria=([^"]+)"[^>]*>([^<]+)/g)].map(([, filtro, rotulo]) => [filtro, rotulo]);
  const filtros = [...new Set(CATALOGO_LOCAL.map((p) => p.categoryFilter))];
  expect(links.map(([f]) => f).sort()).toEqual(filtros.sort());
  for (const [filtro, rotulo] of links) {
    expect(Number(/\d+/.exec(rotulo)?.[0] ?? 1), filtro).toBe(CATALOGO_LOCAL.filter((p) => p.categoryFilter === filtro).length);
  }
  expect(html.match(/<h3/g)).toHaveLength(categorias.length);
  /* O cartão sem programas diz por quê, e não fica parecendo um link quebrado. */
  expect(html.match(/>Ainda sem programas</g)).toHaveLength(categorias.length - links.length);
  expect(categorias.length).toBeGreaterThan(links.length);
  /* O link usa o nome do próprio cartão. */
  for (const cartao of html.split("<h3").slice(1)) {
    const titulo = /^[^>]*>([^<]+)</.exec(cartao)[1];
    const rotulo = /<a [^>]*>([^<]+)/.exec(cartao)?.[1];
    if (rotulo) expect(rotulo.trim().endsWith(` de ${titulo}`), `${titulo}: ${rotulo}`).toBe(true);
  }
});
