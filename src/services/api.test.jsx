/* api.test.jsx: a rede do learn-tech com a API no ar, com erro e lenta (learn-tech#128).
 *
 * Sem jsdom: buscarRecurso é testado direto, com o fetch simulado, e o useApi pelo HTML do servidor, que mostra o 1º render
 * (carregando com a reserva, ou o dado do cache). A troca do dado depois da resposta roda num efeito: pede DOM e fica para
 * quando o jsdom entrar no projeto.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const API = "https://api.teste";
const resposta = (corpo, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => corpo });

/* Cada teste importa o api.js de novo: o endereço é lido na carga, e o cache é do módulo. */
let api;
let busca;
beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv("VITE_API_URL", `${API}/`);
  busca = vi.fn();
  vi.stubGlobal("fetch", busca);
  api = await import("./api");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("buscarRecurso", () => {
  it("com sucesso, devolve o dado e a 2ª chamada vem do cache", async () => {
    busca.mockResolvedValue(resposta({ a: 1 }));
    await expect(api.buscarRecurso("x.json")).resolves.toEqual({ a: 1 });
    await expect(api.buscarRecurso("x.json")).resolves.toEqual({ a: 1 });
    expect(busca).toHaveBeenCalledTimes(1);
    expect(busca.mock.calls[0][0]).toBe(`${API}/v1/x.json`);
  });

  it("2 chamadas ao mesmo tempo usam 1 requisição só", async () => {
    busca.mockResolvedValue(resposta([1]));
    const [a, b] = await Promise.all([api.buscarRecurso("x.json"), api.buscarRecurso("x.json")]);
    expect(a).toEqual([1]);
    expect(b).toEqual([1]);
    expect(busca).toHaveBeenCalledTimes(1);
  });

  it.each([500, 503, 404])("com erro %i, rejeita com o status, e a falha não fica no cache", async (status) => {
    busca.mockResolvedValueOnce(resposta(null, status)).mockResolvedValueOnce(resposta({ voltou: true }));
    await expect(api.buscarRecurso("x.json")).rejects.toMatchObject({ status });
    await expect(api.buscarRecurso("x.json")).resolves.toEqual({ voltou: true });
  });

  it("sem resposta em 5 s, aborta; antes disso, espera", async () => {
    vi.useFakeTimers();
    let sinal;
    busca.mockImplementation((_, { signal }) => {
      sinal = signal;
      return new Promise((_, rejeitar) => signal.addEventListener("abort", () => rejeitar(new DOMException("lenta", "AbortError"))));
    });
    const p = api.buscarRecurso("x.json");
    const conferido = expect(p).rejects.toMatchObject({ name: "AbortError" });
    await vi.advanceTimersByTimeAsync(4999);
    expect(sinal.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(sinal.aborted).toBe(true);
    await conferido;
  });

  it("uma resposta a tempo desliga o cronômetro", async () => {
    vi.useFakeTimers();
    busca.mockResolvedValue(resposta({}));
    await api.buscarRecurso("x.json");
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("useApi: o 1º render", () => {
  const ver = () => {
    let visto;
    const Leitor = () => {
      visto = api.useApi("x.json", { origem: "local" });
      return null;
    };
    renderToStaticMarkup(<Leitor />);
    return visto;
  };

  it("sem nada no cache, mostra a reserva local e diz que está carregando", () => {
    expect(ver()).toMatchObject({ dados: { origem: "local" }, carregando: true, erro: null });
  });

  it("com o recurso já buscado, nasce com o dado da API, sem passar pela reserva, e com a mídia resolvida", async () => {
    busca.mockResolvedValue(resposta({ origem: "api", capa: "/media/a.webp" }));
    await api.buscarRecurso("x.json");
    expect(ver()).toMatchObject({ dados: { origem: "api", capa: `${API}/media/a.webp` }, carregando: false, erro: null });
  });

  it("depois de um erro 500, continua com a reserva", async () => {
    busca.mockResolvedValue(resposta(null, 500));
    await api.buscarRecurso("x.json").catch(() => {});
    expect(ver().dados).toEqual({ origem: "local" });
  });
});
