/* cascas-das-paginas.test.mjs: a 1ª tela gravada no HTML de /trilhas, dos artigos e dos programas. */
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import blogLocal from "../src/constants/blogData";
import { CAPAS_NA_PREVIA } from "../src/constants/capasNaPrevia";
import trilhasLocal from "../src/constants/trilhasData";
import { renderizarCascas } from "../src/pages/cascas";
import { Detail } from "../src/pages/detail/Detail";
import { BlogOne } from "../src/pages/home/blog/BlogOne";
import { Trilhas } from "../src/pages/trilhas/Trilhas";
import { CATALOGO_LOCAL } from "../src/services/conteudo";
import { arquivoDe, imagensLocais, montarPagina, paginaPronta, porCabeca } from "./cascas-das-paginas.mjs";
import { inserirCasca, prepararCasca } from "./casca-home.mjs";

const INDEX = '<!DOCTYPE html>\n<html lang="pt-BR">\n  <head></head>\n  <body>\n    <div id="root"></div>\n  </body>\n</html>\n';
const escapar = (t) =>
  t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

/* As páginas são desenhadas uma vez, aqui: refazer todas em cada teste passava do limite de 5 s com a máquina ocupada. */
const CASCAS = renderizarCascas();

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

describe("porCabeca (learn-tech#131)", () => {
  const indice = fs.readFileSync(path.join(import.meta.dirname, "../index.html"), "utf8");
  const um = (html, padrao) => {
    const achados = [...html.matchAll(padrao)];
    expect(achados, String(padrao)).toHaveLength(1);
    return achados[0][1];
  };

  it("cada página sai do build com o título, a descrição, o canonical e o JSON-LD dela", () => {
    const titulos = new Set();
    for (const { caminho, cabeca } of CASCAS) {
      const html = porCabeca(indice, cabeca);
      const titulo = um(html, /<title data-casca[^>]*>([^<]*)<\/title>/g);
      titulos.add(titulo);
      expect(titulo, caminho).toMatch(/. \| learnTECH$/);
      expect(`${um(html, /property="og:title" content="([^"]*)"/g)} | learnTECH`, caminho).toBe(titulo);
      expect(um(html, /rel="canonical" href="([^"]*)"/g), caminho).toBe(`https://learn-tech-pied.vercel.app${caminho}`);
      expect(um(html, /property="og:url" content="([^"]*)"/g), caminho).toBe(`https://learn-tech-pied.vercel.app${caminho}`);
      const descricao = um(html, /name="description" content="([^"]*)"/g);
      expect(descricao.length, caminho).toBeGreaterThan(20);
      expect(um(html, /property="og:description" content="([^"]*)"/g), caminho).toBe(descricao);
      if (caminho === "/trilhas") continue;
      const dados = JSON.parse(um(html, /<script data-casca[^>]*type="application\/ld\+json">(.*?)<\/script>/gs));
      expect(dados["@type"], caminho).toBe(caminho.startsWith("/blog/") ? "Article" : "Course");
      expect(dados.url, caminho).toBe(`https://learn-tech-pied.vercel.app${caminho}`);
    }
    expect(titulos.size).toBe(CASCAS.length);
  });

  it("tudo o que é só desta página sai marcado, para não seguir para a tela seguinte (R19 da QA)", () => {
    for (const { caminho, cabeca } of CASCAS) {
      const html = porCabeca(indice, cabeca);
      for (const [marca] of html.matchAll(
        /<(?:title>|meta name="description"|meta property="og:(?:title|description|url)"|link rel="canonical"|script type="application)[^>]*>/g,
      ))
        expect.fail(`${caminho}: ${marca} sem data-casca`);
      expect(html.match(/ data-casca/g), caminho).toHaveLength(caminho === "/trilhas" ? 6 : 7);
    }
  });

  it("o Seo da página tira as marcadas ao montar", () => {
    const seo = fs.readFileSync(path.join(import.meta.dirname, "../src/components/common/Seo.jsx"), "utf8");
    expect(seo).toMatch(
      /useLayoutEffect\(\(\) => \{\s*document\.querySelectorAll\("head \[data-casca\]"\)\.forEach\(\(e\) => e\.remove\(\)\);\s*\}, \[\]\);/,
    );
  });

  it("recusa cabeça incompleta e index.html sem a marca esperada", () => {
    const { cabeca } = CASCAS[0];
    expect(() => porCabeca(indice, "<title>x</title>")).toThrow(/cabeça/);
    expect(() => porCabeca(indice.replace(/<meta property="og:url"[^>]*>/, ""), cabeca)).toThrow(/og:url/);
  });
});

describe("capa do artigo na prévia do link", () => {
  const indice = fs.readFileSync(path.join(import.meta.dirname, "../index.html"), "utf8");
  const PREVIAS = path.join(import.meta.dirname, "../public/previas");
  const SITE = "https://learn-tech-pied.vercel.app";
  const imagens = (html) => [...html.matchAll(/property="og:image" content="([^"]*)"/g)].map(([, u]) => u);

  it("artigo com capa conferida mostra a dele; os outros e os programas, a geral do site", () => {
    let comCapa = 0;
    for (const casca of CASCAS) {
      const { caminho, capa } = casca;
      const html = paginaPronta(indice, casca);
      expect(imagens(html), caminho).toEqual([SITE + (capa ?? "/og-image.png")]);
      if (!capa) continue;
      comCapa++;
      const artigo = blogLocal.find((p) => p.blogURL === caminho);
      expect(path.parse(capa).name, caminho).toBe(path.parse(artigo.img).name);
      const titulo = html.match(/property="og:title" content="([^"]*)"/)[1];
      expect(html, caminho).toContain(`<meta data-casca property="og:image:alt" content="Capa do artigo: ${titulo}" />`);
    }
    expect(comCapa).toBeGreaterThan(20);
  });

  it("foto de evento, com pessoas, e imagem de outro site ficam de fora", () => {
    const fora = blogLocal.filter((p) => /\/media\/bootcamps\/|pixabay/.test(p.img)).map((p) => p.blogURL);
    expect(fora.length).toBeGreaterThan(10);
    for (const { caminho, capa } of CASCAS) if (fora.includes(caminho)) expect(capa, caminho).toBeUndefined();
  });

  it("cada capa da lista tem o arquivo, em JPG de 1200 x 675, e nenhum arquivo sobra", () => {
    expect(fs.readdirSync(PREVIAS).toSorted()).toEqual(CAPAS_NA_PREVIA.map((n) => `${n}.jpg`).toSorted());
    for (const nome of CAPAS_NA_PREVIA) {
      const b = fs.readFileSync(path.join(PREVIAS, `${nome}.jpg`));
      expect(b.readUInt16BE(0), nome).toBe(0xffd8);
      let i = 2; // pula os blocos até o que guarda a altura e a largura (SOF0 a SOF2)
      while (b[i + 1] < 0xc0 || b[i + 1] > 0xc2) i += 2 + b.readUInt16BE(i + 2);
      expect([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], nome).toEqual([1200, 675]);
    }
  });

  it("recusa endereço de capa fora do molde", () => {
    const { cabeca } = CASCAS[0];
    for (const ruim of ["https://x.y/a.jpg", '/previas/"a.jpg', "/previas/a.webp"])
      expect(() => porCabeca(indice, cabeca, ruim)).toThrow(/capa/);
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
  const cascas = new Map(CASCAS.map((c) => [c.caminho, c.html]));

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

  const inteiras = new Map(CASCAS.map(({ caminho }) => [caminho, pagina(caminho)]));

  it("é igual, byte a byte, ao começo da tela que o React monta", () => {
    for (const [caminho, html] of cascas) {
      const casca = semCabeca(html).replace(/(<\/\w+>)+$/, "");
      expect(casca.length, caminho).toBeGreaterThan(1000);
      const inteira = inteiras.get(caminho);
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
