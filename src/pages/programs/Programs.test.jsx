/* Programs.test.jsx — a região viva de /programs é só a contagem (learn-tech#175 e #177, C8).
 *
 * Renderiza a página no servidor (react-dom/server, sem jsdom), com a cópia local do catálogo, e lê o HTML como árvore.
 * Uma região viva em volta da grade, ou dentro de um card, faria o leitor de tela ler os cards a cada tecla da busca. O
 * teste com o leitor real (#177) continua com o autor; aqui fica guardado o que o código promete.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Programs } from "./Programs";
import { CATALOGO_LOCAL } from "../../services/conteudo";
import { contagemProgramas, filtrarProgramas, textoStatusProgramas } from "../../services/busca";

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

const total = (q) => filtrarProgramas(CATALOGO_LOCAL, q, "all").length;

describe("/programs: o leitor de tela ouve só a contagem (#175, #177)", () => {
  it("as buscas do teste cobrem muitos, poucos e nenhum programa", () => {
    /* Guarda de N: o teste não pode passar com a lista vazia. */
    expect(total("")).toBeGreaterThan(10);
    expect(total("react")).toBeGreaterThan(0);
    expect(total("react")).toBeLessThan(total(""));
    expect(total("zzzz-nada")).toBe(0);
  });

  it.each(["", "?q=react", "?q=zzzz-nada"])("%s: uma região viva só, polite e atômica, fora da grade e sem card dentro", (busca) => {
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
    /* Os cards existem, e nenhum está dentro da região viva. */
    const links = elementos.filter((e) => e.tag === "a" && /^\/programs?\//.test(e.atributos.get("href") ?? ""));
    const q = new URLSearchParams(busca).get("q") ?? "";
    expect(links.length > 0).toBe(total(q) > 0);
    expect(links.filter((l) => dentro(l, status))).toEqual([]);
  });

  it.each(["", "?q=react"])("%s: o status diz a contagem certa", (busca) => {
    const [status] = pagina(busca).vivas;
    const q = new URLSearchParams(busca).get("q") ?? "";
    expect(textoDe(status).trim()).toBe(textoStatusProgramas(total(q)));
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
