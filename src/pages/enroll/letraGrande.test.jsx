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
  quiz: [
    { question: "Uma?", options: [{ text: "Sim", isCorrect: true }] },
    { question: "Duas?", options: [{ text: "Não", isCorrect: true }] },
  ],
  modules: [{ id: 0, title: "Módulo 0: Ambiente de Desenvolvimento" }],
  moduleContents: [
    {
      id: 0,
      title: "Ambiente",
      ctaTitle: "Siga",
      sections: [{ title: "Passos", subsections: [{ number: 1, title: "Abrir", guidance: "Abra o editor" }] }],
      ctaText: "Adiante",
      nextButtonText: "Ir para Módulo 1: Responsividade",
    },
  ],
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

/* Nota da QA no #276: com o número ao lado, sobravam 70 px para o texto, e palavras curtas partiam letra a letra. */
describe("colunas de texto em Estudar com a letra a 200%", () => {
  it("o número do passo fica em cima do texto", () => {
    expect(classes(/<div class="([^"]*)"><button aria-label="Passo 1:/)).toEqual(
      expect.arrayContaining(["max-[16em]:flex-col", "max-[16em]:p-2"]),
    );
  });

  it("na lista de módulos, o ícone fica em cima do nome", () => {
    expect(html).toMatch(/<div class="[^"]*max-\[16em\]:flex-col[^"]*"><div class="w-8 h-8 /);
  });

  it("os botões do quiz ocupam a linha inteira", () => {
    expect(classes(/<button class="([^"]*)"[^>]*>Anterior</)).toContain("max-[16em]:w-full");
    expect(classes(/<button class="([^"]*)"[^>]*>Próxima</)).toContain("max-[16em]:w-full");
  });

  it("o título diminui até a palavra mais longa caber no banner, e com a letra normal a 360 px tem os 36 px de sempre", () => {
    const [, rem, vw, menos] = html.match(/text-\[min\(([\d.]+)rem,calc\(([\d.]+)vw-([\d.]+)rem\)\)\]/).map(Number);
    const titulo = (tela, letra) => Math.min(rem * letra, (vw * tela) / 100 - menos * letra);
    expect(titulo(360, 16)).toBe(36);
    const PALAVRA = 320 / 36; // largura de "Autoconhecimento" em 700, medida no Chromium, por px de letra
    for (const [tela, letra] of [
      [320, 16],
      [360, 20],
      [412, 24],
      [480, 28],
      [540, 32],
      [640, 32],
    ])
      expect(titulo(tela, letra) * PALAVRA).toBeLessThanOrEqual(tela - 2 * letra);
  });
});

/* Fim de letraGrande.test.jsx */
