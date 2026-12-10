/* focarSeLivre.test.js: o foco da tela de erro (R19 de UX/UI do #207). Roda sem DOM, com um h1 e um document falsos. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { focarSeLivre } from "./focarSeLivre";

const titulo = () => {
  const t = { chamadas: [] };
  t.focus = (opcoes) => t.chamadas.push(opcoes);
  return t;
};
const body = { nome: "body" };

describe("focarSeLivre", () => {
  it("com o foco no body, põe o foco no h1 sem rolar a tela", () => {
    const t = titulo();
    expect(focarSeLivre(t, { activeElement: body, body })).toBe(true);
    expect(t.chamadas).toEqual([{ preventScroll: true }]);
  });

  it("sem elemento com o foco, também põe", () => {
    const t = titulo();
    expect(focarSeLivre(t, { activeElement: null, body })).toBe(true);
    expect(t.chamadas).toHaveLength(1);
  });

  it("com o foco da pessoa em outro lugar (o Tab no cabeçalho), não mexe", () => {
    const t = titulo();
    expect(focarSeLivre(t, { activeElement: { nome: "link" }, body })).toBe(false);
    expect(t.chamadas).toHaveLength(0);
  });

  it("sem h1 ou sem document, não faz nada", () => {
    expect(focarSeLivre(null, { activeElement: body, body })).toBe(false);
    expect(focarSeLivre(titulo(), null)).toBe(false);
  });
});

/* Sem o 2º argumento, vale o document da página (sev 2 da R19 do Esp QA do #208: o mutante com o padrão errado passava). */
describe("focarSeLivre, com o document da página", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sem o 2º argumento, lê o foco do globalThis.document", () => {
    vi.stubGlobal("document", { activeElement: body, body });
    const t = titulo();
    expect(focarSeLivre(t)).toBe(true);
    expect(t.chamadas).toHaveLength(1);
  });

  it("sem o 2º argumento e com o foco da pessoa num link, não mexe", () => {
    vi.stubGlobal("document", { activeElement: { nome: "link" }, body });
    const t = titulo();
    expect(focarSeLivre(t)).toBe(false);
    expect(t.chamadas).toHaveLength(0);
  });
});

/* Fim de focarSeLivre.test.js */
