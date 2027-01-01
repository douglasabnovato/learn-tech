/* Programs.test.jsx — a região viva de /programs é só a contagem (learn-tech#175 e #177, C8).
 *
 * Renderiza a página no servidor (react-dom/server, sem jsdom), com a cópia local do catálogo, e lê o HTML como árvore.
 * Uma região viva em volta da grade, ou dentro de um card, faria o leitor de tela ler os cards a cada tecla da busca. O
 * teste com o leitor real (#177) continua com o autor; aqui fica guardado o que o código promete.
 */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Programs } from "./Programs";
import { CATALOGO_LOCAL } from "../../services/conteudo";
import {
  ABERTURA,
  POR_CLIQUE,
  NIVEIS_DA_ABERTURA,
  abrirPelosNiveis,
  contagemProgramas,
  filtrarProgramas,
  textoStatusProgramas,
} from "../../services/busca";

/* Só os elementos vazios do HTML: o React fecha os do SVG (R19 do Esp QA no bootcamps#97). */
const VAZIOS = ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"];
const PAPEIS_VIVOS = /^(status|alert|log|marquee|timer)$/;

function arvore(html) {
  const raiz = { tag: "#raiz", atributos: new Map(), filhos: [], texto: "" };
  const abertos = [raiz];
  for (const [, fecha, tag, atributos, texto] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b([^>]*)>([^<]*)/g)) {
    if (fecha) {
      if (abertos.length > 1) abertos.pop();
      abertos.at(-1).texto += texto;
      continue;
    }
    const no = { tag, atributos: new Map(), filhos: [], texto, pai: abertos.at(-1) };
    /* Só aspas duplas: o HTML vem do React, que sempre as usa (R19 do #201, item 3). */
    for (const [, n, v] of atributos.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) no.atributos.set(n, v ?? "");
    abertos.at(-1).filhos.push(no);
    if (!VAZIOS.includes(tag) && !atributos.trim().endsWith("/")) abertos.push(no);
  }
  return raiz;
}

const todos = (no) => [no, ...no.filhos.flatMap(todos)];
const ehViva = (no) => {
  const live = no.atributos.get("aria-live");
  return (live !== undefined && live !== "off") || PAPEIS_VIVOS.test(no.atributos.get("role") ?? "");
};
const textoDe = (no) => no.texto + no.filhos.map(textoDe).join("");
const dentro = (no, alvo) => {
  for (let p = no.pai; p; p = p.pai) if (p === alvo) return true;
  return false;
};

function pagina(busca) {
  const raiz = arvore(
    renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/programs${busca}`]}>
        <Programs />
      </MemoryRouter>,
    ),
  );
  const elementos = todos(raiz);
  return { elementos, vivas: elementos.filter(ehViva) };
}

/** Os programas que a URL mostra: a busca (q) e a categoria (categoria), como o Programs lê. */
const filtrados = (busca) => {
  const p = new URLSearchParams(busca);
  return filtrarProgramas(CATALOGO_LOCAL, p.get("q") ?? "", p.get("categoria") || "all");
};
const total = (busca) => filtrados(busca).length;
/* A página abre com 4 cards (ABERTURA). */
const titulos = (busca) => (busca === "" ? abrirPelosNiveis(filtrados(busca)) : filtrados(busca)).slice(0, 4).map((p) => p.title);
/* A categoria na URL (R19 do Esp QA no #201, item b): sozinha e junto da busca. */
const CATEGORIA = "?categoria=frontend";
const CATEGORIA_E_BUSCA = "?categoria=frontend&q=api";

describe("/programs: o leitor de tela ouve só a contagem (#175, #177)", () => {
  it("as buscas do teste cobrem muitos, poucos e nenhum programa", () => {
    /* Guarda de N: o teste não pode passar com a lista vazia. */
    expect(total("")).toBeGreaterThan(10);
    expect(total("?q=react")).toBeGreaterThan(0);
    expect(total("?q=react")).toBeLessThan(total(""));
    expect(total("?q=zzzz-nada")).toBe(0);
    /* A categoria filtra de verdade, e a busca dentro dela filtra mais. */
    expect(total(CATEGORIA)).toBeGreaterThan(1);
    expect(total(CATEGORIA)).toBeLessThan(total(""));
    expect(total(CATEGORIA_E_BUSCA)).toBeGreaterThan(0);
    expect(total(CATEGORIA_E_BUSCA)).toBeLessThan(total(CATEGORIA));
    /* Sem a categoria, a busca acharia mais: um status que ignore a categoria fica vermelho. */
    expect(total(CATEGORIA_E_BUSCA)).toBeLessThan(total("?q=api"));
  });

  it.each(["", "?q=react", "?q=zzzz-nada", CATEGORIA, CATEGORIA_E_BUSCA])(
    "%s: uma região viva só, polite e atômica, fora da grade e sem card dentro",
    (busca) => {
      const { elementos, vivas } = pagina(busca);
      expect(vivas).toHaveLength(1);
      const [status] = vivas;
      expect([status.tag, status.atributos.get("role"), status.atributos.get("aria-live"), status.atributos.get("aria-atomic")]).toEqual([
        "span",
        "status",
        "polite",
        "true",
      ]);
      /* Nada de link, imagem, título ou lista dentro da região viva: só a contagem. */
      const dentroDoStatus = elementos.filter((e) => dentro(e, status));
      expect(dentroDoStatus.filter((e) => e.tag !== "span")).toEqual([]);
      /* Os cards são os 4 primeiros da lista filtrada (o título no <h3>; o "Em breve" não tem link), e nenhum está dentro
         da região viva. */
      const cards = elementos.filter((e) => e.tag === "h3" && titulos(busca).includes(textoDe(e).trim()));
      expect(cards.map((c) => textoDe(c).trim())).toEqual(titulos(busca));
      expect(cards.filter((c) => dentro(c, status))).toEqual([]);
    },
  );

  it.each(["", "?q=react", CATEGORIA, CATEGORIA_E_BUSCA])("%s: o status diz a contagem certa", (busca) => {
    const [status] = pagina(busca).vivas;
    expect(textoDe(status).trim()).toBe(textoStatusProgramas(total(busca), total("")));
  });

  it("sem recorte, os 4 primeiros cards são um de cada nível, e com filtro a ordem é a da lista (learn-tech#11)", () => {
    const cards = (busca) =>
      pagina(busca)
        .elementos.filter((e) => e.tag === "h3")
        .map((e) => CATALOGO_LOCAL.find((p) => p.title === textoDe(e).trim()));
    expect(cards("").map((p) => p.level)).toEqual(NIVEIS_DA_ABERTURA);
    expect(cards(CATEGORIA).map((p) => p.id)).toEqual([101, 102, 103, 104]);
  });

  it('a lista abre com 4 cards e cada "Ver mais" traz outros 6 (#11)', () => {
    expect([ABERTURA, POR_CLIQUE]).toEqual([4, 6]);
    /* Sem navegador nos testes, o clique é conferido no código: o botão soma POR_CLIQUE ao que já aparece. */
    const fonte = readFileSync(new URL("./Programs.jsx", import.meta.url), "utf8");
    expect(fonte.match(/onClick=\{\(\) => setVisibleCount\((.*)\)\}/)[1]).toBe("(prev) => prev + POR_CLIQUE");
  });

  it("com 0, o leitor ouve a saída e a pílula curta fica escondida dele", () => {
    const { elementos, vivas } = pagina("?q=zzzz-nada");
    const [status] = vivas;
    const filhos = elementos.filter((e) => e.pai === status);
    const escondidos = filhos.filter((e) => e.atributos.get("aria-hidden") === "true");
    const lidos = filhos.filter((e) => e.atributos.get("aria-hidden") !== "true");
    expect(escondidos.map(textoDe)).toEqual([contagemProgramas(0)]);
    expect(lidos.map(textoDe)).toEqual([textoStatusProgramas(0)]);
    expect(lidos[0].atributos.get("class")).toMatch(/(^|\s)sr-only(\s|$)/);
  });
});
