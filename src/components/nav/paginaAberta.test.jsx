/* paginaAberta.test.jsx: o leitor de tela sabe qual item do menu é a página aberta. Antes, só a cor e o negrito diziam. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import navLocal from "../../constants/navbarData";
import Navbar from "./Navbar";

const marcados = (rota) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[rota]}>
      <Navbar />
    </MemoryRouter>,
  );
  return [...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)].map(([a]) => a.match(/href="([^"]*)"/)[1]);
};

it("só o item da página aberta é marcado", () => {
  expect(navLocal.length).toBeGreaterThan(4);
  for (const { path } of navLocal) expect(marcados(path), path).toEqual([path]);
});

it("numa página fora do menu, nenhum item é marcado", () => {
  expect(marcados("/blog/como-ler-uma-vaga")).toEqual([]);
});
