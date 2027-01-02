/* niveisDosTitulos.test.jsx: em Artigos, cada cartão é um h2, logo abaixo do h1; na home, um h3, abaixo do h2 da seção.
   Quem navega por títulos com o leitor de tela não acha que pulou uma parte da página. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { Blog } from "./Blog";
import { Blogs } from "./Blogs";

it.each([
  ["Artigos", Blogs, 1],
  ["Artigos em destaque, na home", Blog, 2],
])("%s: os cartões ficam um nível abaixo do título", (_, Pagina, titulo) => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <Pagina />
    </MemoryRouter>,
  );
  const [primeiro, ...cartoes] = [...html.matchAll(/<h([1-6])\b/g)].map(([, n]) => Number(n));
  expect(primeiro).toBe(titulo);
  expect(cartoes.length).toBeGreaterThan(2);
  expect(new Set(cartoes)).toEqual(new Set([titulo + 1]));
});
