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
    expect(html).toContain(`2º de ${PROGRAMA.modulesCount} módulos`);
    expect(html).toContain(`${Math.round(100 / PROGRAMA.modulesCount)}% concluído`);
  });

  it("com tudo concluído, convida a rever", () => {
    const fim = PROGRAMA.modulesCount - 1;
    const html = render({ "progresso:ultimo": { id: PROGRAMA.id }, [`progresso:${PROGRAMA.id}`]: { concluido: fim, ativo: fim } });
    expect(html).toContain("Todos os módulos concluídos");
    expect(html).toContain("Rever programa");
  });
});
