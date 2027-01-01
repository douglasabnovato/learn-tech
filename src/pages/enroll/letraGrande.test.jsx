/* letraGrande.test.jsx: em Estudar, com a letra a 200% no celular, nada passa da largura da tela.
 * Renderiza no servidor e confere as classes. A medida foi feita no navegador, no PR: 49 programas, 402 módulos, a 320 px. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const PROGRAMA = {
  id: 1,
  title: "Programa de teste",
  description: "Resumo",
  categoryFilter: "web",
  enrollDetails: {},
  modules: [{ id: 0, title: "Módulo 0: Ambiente de Desenvolvimento" }],
  moduleContents: [{ id: 0, title: "Ambiente", ctaTitle: "Siga", ctaText: "Adiante", nextButtonText: "Ir para Módulo 1: Responsividade" }],
};
vi.mock("../../services/conteudo", async (original) => ({
  ...(await original()),
  usePrograma: () => ({ programa: PROGRAMA, carregando: false, indisponivel: false, emConstrucao: false, tentarDeNovo: () => {} }),
}));
const { EnrollPrograms } = await import("./EnrollPrograms");
const html = renderToStaticMarkup(
  <MemoryRouter initialEntries={["/program/web/1/enroll"]}>
    <Routes>
      <Route path="/program/:category/:id/enroll" element={<EnrollPrograms />} />
    </Routes>
  </MemoryRouter>,
);
const classes = (regex) => html.match(regex)[1].split(" ");

describe("Estudar com a letra a 200%", () => {
  it("toda a página pode quebrar e separar a palavra longa, só com a letra grande", () => {
    expect(classes(/^(?:<(?:title|meta|link)\b[^>]*>(?:[^<]*<\/title>)?)*<div class="([^"]*)"/)).toEqual(
      expect.arrayContaining(["max-[16em]:wrap-anywhere", "max-[16em]:hyphens-auto", "max-[16em]:[hyphenate-limit-chars:8]"]),
    );
  });

  it("o botão que leva ao próximo módulo não passa da caixa", () => {
    expect(classes(/<button class="([^"]*)">Ir para Módulo 1/)).toEqual(expect.arrayContaining(["max-w-full", "max-[16em]:px-2"]));
    expect(classes(/<div class="([^"]*)"><h3 [^>]*>Siga<\/h3>/)).toContain("max-[16em]:p-2"); // a folga de sempre deixava o texto numa coluna estreita
  });

  it("a porcentagem desce de linha só com a letra grande", () => {
    expect(classes(/<div class="([^"]*)"><p [^>]*>Andamento<\/p>/)).toContain("max-[16em]:flex-wrap");
  });
});

/* Fim de letraGrande.test.jsx */
