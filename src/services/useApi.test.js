// @vitest-environment jsdom
/* useApi.test.js: a tela começa com a cópia local e troca pela resposta da API; se a API falha, a cópia fica (learn-tech#128).
   Roda com o React de verdade e no StrictMode, como o site: o efeito monta, desmonta e monta de novo. */
import { StrictMode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const LOCAL = [{ id: "local" }];
const API = [{ id: "api", capa: "/media/a.webp" }];
const resposta = (corpo, status = 200) => ({ ok: status < 400, status, json: async () => corpo });
const passar = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
let servico;
const abrir = (caminho = "itens.json") =>
  renderHook(({ c }) => servico.useApi(c, LOCAL), { initialProps: { c: caminho }, wrapper: StrictMode });

beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubEnv("VITE_API_URL", "https://api.example.com/");
  vi.stubGlobal("fetch", vi.fn());
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.resetModules(); // o cache da API vive no módulo: cada teste começa sem ele
  servico = await import("./api");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useApi", () => {
  it("sucesso: começa com a cópia local e troca pela resposta, com o endereço completo das imagens e uma busca só", async () => {
    fetch.mockResolvedValue(resposta(API));
    const { result } = abrir();
    expect(result.current).toMatchObject({ dados: LOCAL, carregando: true, erro: null });
    await passar();
    expect(result.current).toMatchObject({
      dados: [{ id: "api", capa: "https://api.example.com/media/a.webp" }],
      carregando: false,
      erro: null,
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toBe("https://api.example.com/v1/itens.json");
  });

  it("erro 500: mantém a cópia local e guarda o status", async () => {
    fetch.mockResolvedValue(resposta(null, 500));
    const { result } = abrir();
    await passar();
    expect(result.current).toMatchObject({ dados: LOCAL, carregando: false });
    expect(result.current.erro.status).toBe(500);
  });

  it("tempo limite: espera 5 segundos, desiste e mantém a cópia local", async () => {
    fetch.mockImplementation(
      (_, { signal }) => new Promise((_ok, falhar) => signal.addEventListener("abort", () => falhar(signal.reason))),
    );
    const { result } = abrir();
    await passar(4999);
    expect(result.current).toMatchObject({ carregando: true, erro: null });
    await passar(1);
    expect(result.current).toMatchObject({ dados: LOCAL, carregando: false });
    expect(result.current.erro.name).toBe("AbortError");
  });

  it("uma resposta a tempo desliga o cronômetro", async () => {
    fetch.mockResolvedValue(resposta(API));
    abrir();
    await passar();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("tentar de novo: busca outra vez, porque a falha não fica guardada", async () => {
    fetch.mockResolvedValue(resposta(null, 500));
    const { result } = abrir();
    await passar();
    const antes = fetch.mock.calls.length;
    fetch.mockResolvedValue(resposta(API));
    act(() => result.current.tentarDeNovo());
    expect(result.current).toMatchObject({ carregando: true, erro: null });
    await passar();
    expect(result.current).toMatchObject({ carregando: false, erro: null, dados: [{ id: "api" }] });
    expect(fetch).toHaveBeenCalledTimes(antes + 1);
  });

  it("a resposta fica guardada: a segunda tela já abre com ela, sem nova busca", async () => {
    fetch.mockResolvedValue(resposta(API));
    abrir().unmount();
    await passar();
    const { result } = abrir();
    expect(result.current).toMatchObject({ carregando: false, dados: [{ id: "api" }] });
    await passar();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("a resposta atrasada da página anterior não troca nem pisca a tela atual", async () => {
    const entregas = {};
    fetch.mockImplementation((url) => new Promise((ok) => (entregas[url.split("/").pop()] = (d) => ok(resposta(d)))));
    const vistos = [];
    const { rerender } = renderHook(({ c }) => vistos.push(servico.useApi(c, LOCAL).dados[0].id), {
      initialProps: { c: "a.json" },
      wrapper: StrictMode,
    });
    rerender({ c: "b.json" });
    await passar();
    const antes = vistos.length;
    entregas["a.json"]([{ id: "a" }]);
    await passar();
    expect(vistos).toHaveLength(antes); // quem saiu não manda desenhar de novo
    entregas["b.json"]([{ id: "b" }]);
    await passar();
    expect(vistos.at(-1)).toBe("b");
    expect(vistos).not.toContain("a");
  });
});

/* Fim de useApi.test.js */
