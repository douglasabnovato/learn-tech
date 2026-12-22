/* ContinueEstudando.test.jsx: o atalho da home para o último programa aberto (learn-tech#129). Sem jsdom, como o Tabs.test. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContinueEstudando } from "./ContinueEstudando";
import { CATALOGO_LOCAL } from "../../../services/conteudo";

const PROGRAMA = CATALOGO_LOCAL.find((p) => p.modulesCount > 2);

const render = (guardado) => {
  vi.stubGlobal("localStorage", { getItem: (k) => (k in guardado ? JSON.stringify(guardado[k]) : null) });
  return renderToStaticMarkup(
    <MemoryRouter>
      <ContinueEstudando />
    </MemoryRouter>,
  );
};
afterEach(() => vi.unstubAllGlobals());

describe("Continue estudando", () => {
  it("não aparece para quem nunca abriu um programa, nem para um programa que saiu do catálogo", () => {
    expect(render({})).toBe("");
    expect(render({ "progresso:ultimo": { id: 999999 } })).toBe("");
    expect(render({ "progresso:ultimo": ["x"] })).toBe("");
  });

  it("leva ao último programa e mostra onde a pessoa parou", () => {
    const html = render({ "progresso:ultimo": { id: PROGRAMA.id }, [`progresso:${PROGRAMA.id}`]: { concluido: 0, ativo: 1, passos: {} } });
    expect(html).toContain(`href="/program/${PROGRAMA.categoryFilter}/${PROGRAMA.id}/enroll"`);
    expect(html).toContain(`1 de ${PROGRAMA.modulesCount} módulos concluídos · ${Math.round(100 / PROGRAMA.modulesCount)}%`);
    expect(html).toContain("Continuar");
  });

  it("conta os módulos concluídos, e não o módulo aberto; sem progresso, o convite é começar", () => {
    const comProgresso = (p) => render({ "progresso:ultimo": { id: PROGRAMA.id }, [`progresso:${PROGRAMA.id}`]: p });
    const aberto = comProgresso({ concluido: -1, ativo: 2, passos: {} });
    expect(aberto).toContain(`0 de ${PROGRAMA.modulesCount} módulos concluídos · 0%`);
    expect(aberto).toContain("Continuar");
    const novo = comProgresso({});
    expect(novo).toContain("Começar");
    expect(novo).not.toContain("Continuar");
  });

  it("com tudo concluído, convida a rever", () => {
    const fim = PROGRAMA.modulesCount - 1;
    const html = render({ "progresso:ultimo": { id: PROGRAMA.id }, [`progresso:${PROGRAMA.id}`]: { concluido: fim, ativo: fim } });
    expect(html).toContain("Todos os módulos concluídos");
    expect(html).toContain("Rever programa");
  });
});
