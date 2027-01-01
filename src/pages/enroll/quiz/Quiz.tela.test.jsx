// @vitest-environment jsdom
/* Quiz.tela.test.jsx: responder, guardar no navegador e abrir de novo, também com o dado guardado estragado (learn-tech#128). */
import { StrictMode } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Quiz } from "./Quiz";

const PERGUNTAS = [
  {
    question: "Qual é a cor do céu num dia limpo?",
    explanation: "O ar espalha mais a luz azul.",
    options: [
      { text: "Azul", isCorrect: true },
      { text: "Verde", isCorrect: false },
    ],
  },
  {
    question: "Quanto é 2 + 2?",
    options: [
      { text: "Três", isCorrect: false },
      { text: "Quatro", isCorrect: true },
    ],
  },
];
const RESPOSTAS = "quiz:7:respostas";
const HISTORICO = "quiz:7:historico";
const TUDO_CERTO = JSON.stringify({ 0: { index: 0, isCorrect: true }, 1: { index: 1, isCorrect: true } });
const guardado = (chave) => JSON.parse(localStorage.getItem(chave));
const abrir = () =>
  render(
    <StrictMode>
      <Quiz questions={PERGUNTAS} storageKey="quiz:7" />
    </StrictMode>,
  );
const opcao = (nome) => screen.getByRole("radio", { name: nome });
const clicar = (nome) => userEvent.click(screen.getByRole("button", { name: nome }));
const responder = async (nome) => {
  await userEvent.click(opcao(nome));
  await clicar("Responder");
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Quiz na tela: responder", () => {
  it("sem escolha, o Responder não faz nada; com ela, mostra o resultado, leva o foco até ele e trava as opções", async () => {
    abrir();
    await clicar("Responder");
    expect(screen.queryByText(/^Resposta (certa|errada)\.$/)).toBeNull();
    await responder("Azul");
    const resultado = screen.getByText("Resposta certa.");
    expect(document.activeElement).toBe(resultado.parentElement);
    expect(document.activeElement.textContent).toContain("O ar espalha mais a luz azul.");
    expect(opcao("Verde").disabled).toBe(true);
  });

  it("só marcar não responde, nem depois de um tempo", () => {
    vi.useFakeTimers();
    abrir();
    act(() => opcao("Verde").click());
    act(() => vi.advanceTimersByTime(10_000));
    expect(opcao("Verde").checked).toBe(true);
    expect(screen.queryByText(/^Resposta (certa|errada)\.$/)).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("a pergunta seguinte abre limpa, e a anterior volta com a resposta", async () => {
    abrir();
    await responder("Verde");
    await clicar("Próxima");
    expect(screen.getByRole("radiogroup", { name: /Quanto é 2 \+ 2/ })).toBeTruthy();
    expect(screen.getAllByRole("radio").map((r) => [r.checked, r.disabled])).toEqual([
      [false, false],
      [false, false],
    ]);
    await clicar("Anterior");
    expect(screen.getByText("Resposta errada.")).toBeTruthy();
    expect(opcao("Verde").checked).toBe(true);
  });
});

describe("Quiz na tela: o que fica guardado", () => {
  it("quem fecha e abre de novo encontra a resposta, sem perder o foco para ela", async () => {
    const { unmount } = abrir();
    await responder("Azul");
    expect(guardado(RESPOSTAS)).toEqual({ 0: { index: 0, isCorrect: true } });
    unmount();
    abrir();
    expect(screen.getByText("Resposta certa.")).toBeTruthy();
    expect(opcao("Azul").checked).toBe(true);
    expect(document.activeElement).toBe(document.body);
  });

  it("no fim mostra o placar; reiniciar guarda a tentativa e apaga as respostas", async () => {
    abrir();
    await responder("Azul");
    await clicar("Próxima");
    await responder("Três");
    expect(screen.getByText("Você acertou 1 de 2 questões")).toBeTruthy();
    await clicar(/Reiniciar Quiz/);
    expect(screen.getByText("Questão 1 de 2")).toBeTruthy();
    expect(opcao("Azul").checked).toBe(false);
    expect(localStorage.getItem(RESPOSTAS)).toBeNull();
    expect(guardado(HISTORICO)).toEqual([{ id: 1, timestamp: expect.any(String), score: 1, total: 2 }]);
  });

  it.each(["{quebrado", '"texto"', '[{"index":0,"isCorrect":true}]', "null", "42"])(
    "respostas estragadas (%s): o quiz abre do começo e funciona",
    async (bruto) => {
      localStorage.setItem(RESPOSTAS, bruto);
      abrir();
      expect(opcao("Azul").checked).toBe(false);
      await responder("Azul");
      expect(guardado(RESPOSTAS)).toEqual({ 0: { index: 0, isCorrect: true } });
    },
  );

  it("um histórico estragado não esconde o placar", async () => {
    localStorage.setItem(RESPOSTAS, TUDO_CERTO);
    localStorage.setItem(HISTORICO, '{"nao":"lista"}');
    abrir();
    await clicar("Próxima");
    expect(screen.getByText("Você acertou 2 de 2 questões")).toBeTruthy();
    expect(screen.getByText("Nenhuma tentativa registrada")).toBeTruthy();
  });

  it("sem acesso ao armazenamento, o quiz responde do mesmo jeito", async () => {
    const proibido = () => {
      throw new DOMException("bloqueado", "SecurityError");
    };
    for (const metodo of ["getItem", "setItem", "removeItem"]) vi.spyOn(Storage.prototype, metodo).mockImplementation(proibido);
    abrir();
    await responder("Azul");
    expect(screen.getByText("Resposta certa.")).toBeTruthy();
  });
});

/* Fim de Quiz.tela.test.jsx */
