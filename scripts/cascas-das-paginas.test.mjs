/* cascas-das-paginas.test.mjs: a 1ª tela gravada no HTML de /trilhas, dos artigos e dos programas. */
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import blogLocal from "../src/constants/blogData";
import trilhasLocal from "../src/constants/trilhasData";
import { renderizarCascas } from "../src/pages/cascas";
import { Detail } from "../src/pages/detail/Detail";
import { BlogOne } from "../src/pages/home/blog/BlogOne";
import { Trilhas } from "../src/pages/trilhas/Trilhas";
import { CATALOGO_LOCAL } from "../src/services/conteudo";
import { arquivoDe, imagensLocais, montarPagina } from "./cascas-das-paginas.mjs";
import { inserirCasca, prepararCasca } from "./casca-home.mjs";

const INDEX = '<!DOCTYPE html>\n<html lang="pt-BR">\n  <head></head>\n  <body>\n    <div id="root"></div>\n  </body>\n</html>\n';
const escapar = (t) =>
  t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

describe("montarPagina", () => {
  const pagina = montarPagina(INDEX, '<link rel="preload" as="image" href="/a.webp"/><h1>Trilhas</h1>');

  it("põe a casca inerte antes do #root, com a classe que a mostra, e tira o preload do SSR", () => {
    expect(pagina).toContain('<html lang="pt-BR" class="rota-home">');
    expect(pagina).toContain('<div id="casca-home" inert aria-hidden="true"><h1>Trilhas</h1></div>\n    <div id="root"></div>');
    expect(pagina).not.toContain("<link");
  });

  it("troca a casca da home, se ela já estiver no index.html", () => {
    const comHome = inserirCasca(INDEX, prepararCasca('<h1>Comece</h1><img src="/a.webp" srcSet="/a.webp 1w"/>'));
    expect(montarPagina(comHome, "<h1>Trilhas</h1>")).toBe(montarPagina(INDEX, "<h1>Trilhas</h1>"));
  });

  it("recusa casca sem h1 e index.html fora do molde", () => {
    expect(() => montarPagina(INDEX, "<p>x</p>")).toThrow(/h1/);
    expect(() => montarPagina(INDEX.replace("root", "app"), "<h1>x</h1>")).toThrow(/root/);
    expect(() => montarPagina(INDEX.replace(' lang="pt-BR"', ""), "<h1>x</h1>")).toThrow(/html/);
  });

  it("um texto com $& entra como está", () => {
    expect(montarPagina(INDEX, "<h1>custa $& e $1</h1>")).toContain("<h1>custa $& e $1</h1>");
  });
});

describe("arquivoDe e imagensLocais", () => {
  it("o caminho vira pasta, e nada sai do dist/", () => {
    expect(arquivoDe("/program/frontend/101").split(path.sep).join("/")).toBe("program/frontend/101/index.html");
    for (const ruim of ["/../x", "/blog/a b", "/", "/blog/", "blog/x"]) expect(() => arquivoDe(ruim), ruim).toThrow(/inesperado/);
  });

  it("lista só as imagens do próprio site", () => {
    const html =
      '<img src="/assets/m.webp" srcSet="data:image/webp;base64,AA== 800w, /assets/m.webp 1600w"/><img src="https://x.y/z.jpg"/>';
    expect(imagensLocais(html)).toEqual(["/assets/m.webp"]);
  });
});

describe("renderizarCascas", () => {
  const cascas = new Map(renderizarCascas().map((c) => [c.caminho, c.html]));

  it("uma por página: trilhas, cada artigo com lide e cada programa, no endereço que o site usa", () => {
    const artigos = blogLocal.filter((p) => p.lead);
    expect(cascas.size).toBe(1 + artigos.length + CATALOGO_LOCAL.length);
    for (const p of artigos) expect(cascas.has(p.blogURL), p.id).toBe(true);
  });

  it("o texto é o da cópia local, a mesma que a página mostra até a API responder", () => {
    expect(cascas.get("/trilhas")).toContain(escapar(trilhasLocal.introducao));
    for (const p of blogLocal.filter((x) => x.lead)) {
      expect(cascas.get(p.blogURL), p.id).toContain(escapar(p.title));
      expect(cascas.get(p.blogURL), p.id).toContain(escapar(p.lead));
    }
    for (const p of CATALOGO_LOCAL) expect(cascas.get(`/program/${p.categoryFilter}/${p.id}`), String(p.id)).toContain(escapar(p.title));
  });

  /* A página inteira, no 1º desenho do React: sem efeitos, então sem API, só com a cópia local. É o que a pessoa vê na
     troca, e também com a API fora do ar. Saem do HTML só as marcas do <head>, que a casca não tem. */
  const semCabeca = (html) => html.replace(/<title>.*?<\/title>|<script\b[^>]*>.*?<\/script>|<(?:link|meta)\b[^>]*>/gs, "");
  const pagina = (caminho) =>
    semCabeca(
      renderToStaticMarkup(
        createElement(
          StaticRouter,
          { location: caminho },
          createElement(
            Routes,
            null,
            createElement(Route, { path: "/trilhas", element: createElement(Trilhas) }),
            createElement(Route, { path: "/blog/:id", element: createElement(BlogOne) }),
            createElement(Route, { path: "/program/:category/:id", element: createElement(Detail) }),
          ),
        ),
      ),
    );

  it("é igual, byte a byte, ao começo da tela que o React monta", () => {
    for (const [caminho, html] of cascas) {
      const casca = semCabeca(html).replace(/(<\/\w+>)+$/, "");
      expect(casca.length, caminho).toBeGreaterThan(1000);
      const inteira = pagina(caminho);
      const onde = inteira.indexOf(casca);
      expect(onde, `${caminho}: a casca e a página divergiram`).toBeGreaterThanOrEqual(0);
      /* Antes dela, só a caixa da página, sem espaço por dentro: nada pode empurrar o topo. */
      expect(["", '<div class="w-full min-h-screen">'], `${caminho}: algo entrou antes da casca`).toContain(inteira.slice(0, onde));
    }
  });

  it("cada página com casca a tira ao montar", () => {
    for (const f of ["trilhas/Trilhas.jsx", "home/blog/BlogOne.jsx", "detail/Detail.jsx"])
      expect(fs.readFileSync(path.join(import.meta.dirname, "../src/pages", f), "utf8"), f).toMatch(
        /useLayoutEffect\(\(\) => \{\s*tirarCasca\(\);\s*\}, \[\]\);/,
      );
  });
});
