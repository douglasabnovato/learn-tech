/* CategoriesAll.test.jsx — a página de áreas mostra "No dia a dia" e "Competências" (#135).
   Renderiza no servidor (react-dom/server), sem dependência nova: o efeito que busca a API não roda,
   então a página usa a cópia local areasData.js, a mesma que o site mostra sem API. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CategoriesAll, ListasDaArea, ProgramasDaArea } from "./CategoriesAll";
import { Programs } from "../../programs/Programs";
import areas from "../../../constants/areasData";

const html = renderToStaticMarkup(
  <MemoryRouter>
    <CategoriesAll />
  </MemoryRouter>,
);

/* Texto do HTML sem as entidades que o React escapa. */
const texto = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

describe("página de áreas", () => {
  it("as 6 áreas da cópia local têm dia a dia e competências", () => {
    expect(areas).toHaveLength(6);
    for (const a of areas) {
      expect(a.diaADia?.length, a.id).toBeGreaterThan(0);
      expect(a.competencias?.length, a.id).toBeGreaterThan(0);
    }
  });

  it("cada área mostra as duas seções com título e lista rotulada", () => {
    for (const a of areas) {
      for (const campo of ["diaADia", "competencias"]) {
        const id = `${a.id}-${campo}`;
        expect(html, id).toContain(`<section aria-labelledby="${id}"`);
        expect(html, id).toContain(`<h3 id="${id}"`);
        expect(html, id).toContain(`<ul aria-labelledby="${id}"`);
      }
    }
    expect(html.match(/>No dia a dia</g)).toHaveLength(6);
    expect(html.match(/>Competências</g)).toHaveLength(6);
  });

  it("todo item de dia a dia e de competências aparece na página", () => {
    const pagina = texto(html);
    const faltando = areas.flatMap((a) => [...a.diaADia, ...a.competencias].filter((item) => !pagina.includes(item)));
    expect(faltando).toEqual([]);
  });

  it("cada área leva aos seus programas já filtrados, e a área sem programas não ganha link (learn-tech#11)", () => {
    expect(html.match(/>\s*Programas desta área/g)).toHaveLength(areas.length);
    for (const a of areas) {
      const bloco = html.split(`<ul aria-labelledby="${a.id}-programas"`)[1].split("</ul>")[0];
      const destinos = [...bloco.matchAll(/href="\/programs\?categoria=([^"]+)"/g)].map((m) => m[1]);
      expect(destinos, a.id).toEqual(a.categorias);
    }
    const vazia = <ProgramasDaArea area={{ id: "x", categorias: ["web"] }} programas={[]} />;
    expect(renderToStaticMarkup(<MemoryRouter>{vazia}</MemoryRouter>)).toBe("");
  });

  it("o número de cada link é o que /programs mostra ao abrir esse link (learn-tech#11)", () => {
    /* As duas páginas desenhadas, e não as funções: uma conta diferente em qualquer uma delas reprova. */
    const links = [...html.matchAll(/<a[^>]*href="(\/programs\?[^"]+)"[^>]*>([^<]+)/g)].map(([, href, rotulo]) => [
      href,
      texto(rotulo).trim(),
    ]);
    expect(links).toHaveLength(areas.flatMap((a) => a.categorias).length);
    for (const [href, rotulo] of links) {
      const lista = renderToStaticMarkup(
        <MemoryRouter initialEntries={[texto(href)]}>
          <Programs />
        </MemoryRouter>,
      );
      const naLista = Number(/role="status"[^>]*>\D*(\d+)/.exec(lista)[1]);
      const noLink = /^Ver o programa de /.test(rotulo) ? 1 : Number(/^Ver os (\d+) programas de /.exec(rotulo)[1]);
      expect(noLink, rotulo).toBe(naLista);
    }
  });

  it("área sem as listas não desenha o bloco", () => {
    expect(renderToStaticMarkup(<ListasDaArea area={{ id: "x" }} />)).toBe("");
    expect(renderToStaticMarkup(<ListasDaArea area={{ id: "x", diaADia: [], competencias: ["A"] }} />)).not.toContain("No dia a dia");
  });
});

/* Fim de CategoriesAll.test.jsx */
