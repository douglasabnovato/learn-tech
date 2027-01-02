/* topoDoArtigo.test.jsx: o título do artigo inteiro no celular. O topo tinha altura fixa (16:7), e o título saía por cima
   da tela em todos os artigos a 320 px. Confere as classes; a medida nas larguras, no navegador, está no PR. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { TopoDoArtigo } from "./BlogOne";

const post = { img: "/x.webp", title: "Título", tag: "Carreira", author: "Equipe", publishedAt: "2026-10-30", readingTime: "7 min" };
const html = renderToStaticMarkup(
  <MemoryRouter>
    <TopoDoArtigo post={post} />
  </MemoryRouter>,
);

it("o topo cresce com o texto: a proporção é só o mínimo, e nada é cortado", () => {
  const topo = html.match(/<div class="([^"]*)"/)[1].split(" ");
  expect(topo.sort()).toEqual(["aspect-[16/7]", "flex", "items-end", "relative", "w-full"]);
});

it("o texto conta na altura do topo e começa abaixo do cabeçalho fixo", () => {
  const caixas = [...html.slice(0, html.indexOf("Voltar para a Home")).matchAll(/<div class="([^"]*)"/g)].map(([, c]) => c.split(" "));
  const texto = caixas.find((c) => c.includes("pt-cabecalho"));
  expect(texto).toContain("relative");
  expect(texto).not.toContain("absolute");
});

it("o fundo atrás do texto é escuro em toda a altura, também em tela larga, e o texto alternativo não aparece por baixo", () => {
  expect(html).toContain("via-neutral-950/70 via-[calc(100%-var(--spacing-cabecalho))] to-neutral-950/10 lg:via-65%");
  expect(html).toMatch(/<img[^>]*class="[^"]*text-transparent/);
});

it("no celular, autor, data e tempo de leitura ficam um por linha: assim a troca da fonte não muda o número de linhas", () => {
  expect(html).toMatch(/<div class="flex max-sm:flex-col [^"]*"><span[^>]*><svg/);
});
