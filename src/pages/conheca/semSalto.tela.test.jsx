// @vitest-environment jsdom
/* semSalto.tela.test.jsx: em /conheca, os números ocupam o lugar antes de chegar, e a falha da API não tira o bloco. */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import conheca from "../../constants/conhecaData";

const { titulo, nota, itens } = conheca.numeros;
const INDICE = { recursos: itens.map(({ chave }, i) => ({ caminho: `/v1/${chave}.json`, itens: 101 + i })) };
/* O desenho que dá a altura: quantos números e quantos "N programas", "N vagas" nos cartões dos sites. */
const desenho = () => ({
  numeros: document.querySelectorAll("#conheca-numeros ~ dl > div").length,
  cartoes: [...document.querySelectorAll("article .tabular-nums")].length,
});
const valores = () => [...document.querySelectorAll("#conheca-numeros ~ dl dd")].map((dd) => dd.textContent);
let responder;

beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv("VITE_API_URL", "https://api.example.com");
  vi.stubGlobal("scrollTo", vi.fn());
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", (url) => new Promise((ok) => url.endsWith("/index.json") && (responder = ok)));
  const { Conheca } = await import("./Conheca");
  render(
    <MemoryRouter>
      <Conheca />
    </MemoryRouter>,
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const CHEIO = { numeros: itens.length, cartoes: conheca.projetos.itens.length };

it("enquanto a API não responde, o bloco já está lá, sem número para o leitor de tela", () => {
  expect(screen.getByRole("heading", { name: titulo })).toBeTruthy();
  expect(desenho()).toEqual(CHEIO);
  for (const dd of document.querySelectorAll("#conheca-numeros ~ dl dd")) {
    expect(dd.firstElementChild.getAttribute("aria-hidden")).toBe("true");
  }
  for (const n of document.querySelectorAll("article .tabular-nums")) expect(n.className).toContain("invisible");
});

it("os números entram no mesmo lugar", async () => {
  responder({ ok: true, json: async () => INDICE });
  await waitFor(() => expect(valores()).toEqual(itens.map((_, i) => String(101 + i))));
  expect(desenho()).toEqual(CHEIO);
  expect(document.querySelector("article .invisible")).toBeNull();
  expect(screen.getByText(nota)).toBeTruthy();
});

it("sem a API, o bloco continua, com um traço em cada número e o aviso", async () => {
  responder({ ok: false, status: 503 });
  await waitFor(() => expect(screen.getByText("Os números não carregaram agora. Tente recarregar a página.")).toBeTruthy());
  expect(desenho()).toEqual(CHEIO);
  expect(valores()).toEqual(itens.map(() => "–não carregou"));
  expect(screen.queryByText(nota)).toBeNull();
});

/* Fim de semSalto.tela.test.jsx */
