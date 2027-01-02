/* topoDoArtigo.test.jsx: o título do artigo inteiro no celular. O topo tinha altura fixa (16:7), e o título saía por cima
   da tela em todos os artigos a 320 px. Confere as classes; a medida nas larguras, no navegador, está no PR. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it } from "vitest";
import { capaComTitulo } from "../../../components/blog/capaComTitulo";
import artigos from "../../../constants/blogData";
import { BlogOne, TopoDoArtigo } from "./BlogOne";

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

it("com a capa que já traz o título, o topo é só o fundo azul, com a altura do texto; com foto, fica como antes", () => {
  let semArte = 0;
  for (const artigo of artigos) {
    const topo = renderToStaticMarkup(
      <MemoryRouter>
        <TopoDoArtigo post={artigo} />
      </MemoryRouter>,
    );
    const traz = capaComTitulo(artigo.img);
    semArte += traz;
    expect(topo.includes(artigo.img), artigo.id).toBe(!traz);
    expect(topo.includes("aspect-[16/7]"), artigo.id).toBe(!traz);
    expect(topo.includes("from-[#0c1e36]"), artigo.id).toBe(traz);
    expect(topo.includes(traz ? "pt-topo" : "pt-cabecalho"), artigo.id).toBe(true);
  }
  expect(semArte).toBeGreaterThan(30);
});

it("com a letra grande no celular, a etiqueta tem linha própria e as palavras longas quebram", () => {
  const artigo = artigos[0];
  const pagina = renderToStaticMarkup(
    <MemoryRouter initialEntries={[artigo.blogURL]}>
      <Routes>
        <Route path="/blog/:id" element={<BlogOne />} />
      </Routes>
    </MemoryRouter>,
  );
  const etiqueta = pagina.match(new RegExp(`<span class="([^"]*)">${artigo.tag}</span>`))[1].split(" ");
  expect(etiqueta).toContain("max-[21em]:block");
  const raiz = pagina.match(/<div class="(w-full min-h-screen[^"]*)"/)[1].split(" ");
  expect(raiz).toEqual(expect.arrayContaining(["max-[16em]:wrap-anywhere", "max-[16em]:hyphens-auto"]));
});
