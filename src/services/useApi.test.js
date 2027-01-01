/* useApi.test.js: a tela começa com a cópia local e troca pela resposta da API; se a API falha, a cópia fica (learn-tech#128).
   Sem jsdom: os três hooks do React que o useApi usa são simulados aqui, e o teste desenha de novo quando o estado muda. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const react = vi.hoisted(() => {
  const r = { casas: [], efeitos: [], limpezas: [], i: 0 };
  const iguais = (a, b) => a && b && a.length === b.length && a.every((v, k) => Object.is(v, b[k]));
  r.useState = (inicial) => {
    const k = r.i++;
    if (!(k in r.casas)) r.casas[k] = typeof inicial === "function" ? inicial() : inicial;
    const mudar = (v) => (r.casas[k] = typeof v === "function" ? v(r.casas[k]) : v);
    return [r.casas[k], mudar];
  };
  r.useCallback = (f) => f;
  r.useEffect = (f, deps) => {
    const k = r.i++;
    if (!iguais(r.casas[k], deps)) {
      r.casas[k] = deps;
      r.efeitos.push([k, f]);
    }
  };
  r.desenhar = (componente) => {
    r.i = 0;
    const saida = componente();
    for (const [k, f] of r.efeitos.splice(0)) {
      r.limpezas[k]?.();
      r.limpezas[k] = f();
    }
    return saida;
  };
  return r;
});
vi.mock("react", () => ({ useState: react.useState, useEffect: react.useEffect, useCallback: react.useCallback }));

const LOCAL = [{ id: "local" }];
const API = [{ id: "api", capa: "/media/a.webp" }];
const resposta = (corpo, status = 200) => ({ ok: status < 400, status, json: async () => corpo });
const assentar = () => vi.advanceTimersByTimeAsync(0);
let servico;
const tela = (caminho = "itens.json") => react.desenhar(() => servico.useApi(caminho, LOCAL));

beforeEach(async () => {
  Object.assign(react, { casas: [], efeitos: [], limpezas: [], i: 0 });
  vi.useFakeTimers();
  vi.stubEnv("VITE_API_URL", "https://api.example.com/");
  vi.stubGlobal("fetch", vi.fn());
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.resetModules(); // o cache da API vive no módulo: cada teste começa sem ele
  servico = await import("./api");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useApi", () => {
  it("sucesso: começa com a cópia local e troca pela resposta, com o endereço completo das imagens", async () => {
    fetch.mockResolvedValue(resposta(API));
    expect(tela()).toMatchObject({ dados: LOCAL, carregando: true, erro: null });
    await assentar();
    expect(tela()).toMatchObject({
      dados: [{ id: "api", capa: "https://api.example.com/media/a.webp" }],
      carregando: false,
      erro: null,
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toBe("https://api.example.com/v1/itens.json");
  });

  it("erro 500: mantém a cópia local e guarda o status", async () => {
    fetch.mockResolvedValue(resposta(null, 500));
    tela();
    await assentar();
    const depois = tela();
    expect(depois).toMatchObject({ dados: LOCAL, carregando: false });
    expect(depois.erro.status).toBe(500);
  });

  it("tempo limite: espera 5 segundos, desiste e mantém a cópia local", async () => {
    fetch.mockImplementation(
      (_, { signal }) => new Promise((_ok, falhar) => signal.addEventListener("abort", () => falhar(signal.reason))),
    );
    tela();
    await vi.advanceTimersByTimeAsync(4999);
    expect(tela()).toMatchObject({ carregando: true, erro: null });
    await vi.advanceTimersByTimeAsync(1);
    const depois = tela();
    expect(depois).toMatchObject({ dados: LOCAL, carregando: false });
    expect(depois.erro.name).toBe("AbortError");
  });

  it("tentar de novo: busca outra vez, porque a falha não fica guardada", async () => {
    fetch.mockResolvedValueOnce(resposta(null, 500)).mockResolvedValueOnce(resposta(API));
    tela();
    await assentar();
    tela().tentarDeNovo();
    expect(tela()).toMatchObject({ carregando: true, erro: null });
    await assentar();
    expect(tela()).toMatchObject({ carregando: false, erro: null, dados: [{ id: "api" }] });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("a resposta fica guardada: a segunda tela já abre com ela, sem nova busca", async () => {
    fetch.mockResolvedValue(resposta(API));
    tela();
    await assentar();
    Object.assign(react, { casas: [], efeitos: [], limpezas: [] });
    expect(tela()).toMatchObject({ carregando: false, dados: [{ id: "api" }] });
    await assentar();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("quem saiu da tela antes da resposta não recebe estado novo", async () => {
    fetch.mockResolvedValue(resposta(API));
    tela();
    react.limpezas.forEach((limpar) => limpar?.());
    await assentar();
    expect(react.casas.filter((c) => c?.caminho).map((c) => c.carregando)).toEqual([true]);
  });
});
