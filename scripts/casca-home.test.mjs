/* casca-home.test.mjs: as funções puras da casca da home (learn-tech#199). */
import { describe, expect, it } from "vitest";
import { SCRIPT_DA_CASCA, imagensDaCasca, inserirCasca, prepararCasca } from "./casca-home.mjs";

const HERO =
  '<link rel="preload" as="image" imageSrcSet="/assets/a-480.webp 480w"/><div class="x"><h1 class="t">Comece a aprender</h1>' +
  '<img fetchPriority="high" decoding="async" src="/assets/a-800.webp" srcSet="/assets/a-480.webp 480w, /assets/a-800.webp 800w" alt="Pessoa"/></div>';
const INDEX = '<html><head></head><body>\n    <div id="root"></div>\n    <script type="module" src="/x.js"></script></body></html>';

/* Roda o script da casca com um DOM de mentira: a casca, a imagem e o caminho da página. */
function rodarScript(caminho) {
  const img = {
    attrs: { "data-src": "/a.webp", "data-srcset": "/a.webp 1w" },
    getAttribute(n) {
      return this.attrs[n];
    },
  };
  const casca = {
    removida: false,
    remove() {
      this.removida = true;
    },
    querySelector: () => img,
  };
  const corpo = SCRIPT_DA_CASCA.replace(/^<script>/, "").replace(/<\/script>$/, "");
  new Function("document", "location", corpo)({ getElementById: () => casca }, { pathname: caminho });
  return { casca, img };
}

describe("prepararCasca", () => {
  const casca = prepararCasca(HERO);

  it("embrulha num #casca-home inerte e escondido do leitor de tela, seguido do script", () => {
    expect(casca).toMatch(/^<div id="casca-home" inert aria-hidden="true">/);
    expect(casca.endsWith(SCRIPT_DA_CASCA)).toBe(true);
  });

  it("tira o preload do SSR e o fetchpriority, e a imagem vai sem src (data-src e data-srcset)", () => {
    expect(casca).not.toMatch(/<link/i);
    expect(casca).not.toMatch(/fetchpriority/i);
    expect(casca).not.toMatch(/\ssrc(set)?="/i);
    expect(casca).toContain(' data-src="/assets/a-800.webp"');
    expect(casca).toContain(' data-srcset="/assets/a-480.webp 480w, /assets/a-800.webp 800w"');
  });

  it("recusa um HTML sem h1 ou sem img", () => {
    expect(() => prepararCasca("<div><img src='/a.webp'/></div>")).toThrow(/h1 ou img/);
    expect(() => prepararCasca("<div><h1>t</h1></div>")).toThrow(/h1 ou img/);
  });
});

describe("SCRIPT_DA_CASCA", () => {
  it('em "/", liga a imagem e deixa a casca', () => {
    const { casca, img } = rodarScript("/");
    expect(casca.removida).toBe(false);
    expect(img.src).toBe("/a.webp");
    expect(img.srcset).toBe("/a.webp 1w");
  });

  it("nas outras rotas, tira a casca sem ligar a imagem", () => {
    for (const caminho of ["/programs", "/blog/x", "/conheca"]) {
      const { casca, img } = rodarScript(caminho);
      expect(casca.removida, caminho).toBe(true);
      expect(img.src, caminho).toBeUndefined();
    }
  });
});

describe("inserirCasca", () => {
  const casca = prepararCasca(HERO);

  it("põe a casca logo antes do #root, uma vez só", () => {
    const html = inserirCasca(INDEX, casca);
    expect(html.indexOf('id="casca-home"')).toBeLessThan(html.indexOf('id="root"'));
    expect(html.match(/id="casca-home"/g)).toHaveLength(1);
  });

  it("numa 2ª rodada, troca a casca em vez de duplicar", () => {
    const duas = inserirCasca(inserirCasca(INDEX, casca), casca);
    expect(duas.match(/id="casca-home"/g)).toHaveLength(1);
    expect(duas.match(/var c=document/g)).toHaveLength(1);
  });

  it("falha sem o #root vazio", () => {
    expect(() => inserirCasca("<body></body>", casca)).toThrow(/root/);
  });
});

describe("imagensDaCasca", () => {
  it("lista o data-src e cada item do data-srcset, sem repetir", () => {
    expect(imagensDaCasca(prepararCasca(HERO)).sort()).toEqual(["/assets/a-480.webp", "/assets/a-800.webp"]);
  });
});
