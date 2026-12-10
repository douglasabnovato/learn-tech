/* casca.test.js: quem tira a casca da home do DOM (learn-tech#199; R19 do Esp QA do #207, sev 3 e mutante K6).
   O vitest roda sem DOM: o document é um objeto de mentira, posto e tirado em cada teste. */
import fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tirarCasca } from "./casca";
import { LimiteDeErro } from "./LimiteDeErro";

const documentoCom = () => {
  const casca = { remove: vi.fn() };
  return { casca, doc: { getElementById: (id) => (id === "casca-home" ? casca : null) } };
};

describe("tirarCasca", () => {
  it("remove o #casca-home e devolve true", () => {
    const { casca, doc } = documentoCom();
    expect(tirarCasca(doc)).toBe(true);
    expect(casca.remove).toHaveBeenCalledTimes(1);
  });

  it("sem casca (outras rotas, ou já removida), não faz nada", () => {
    expect(tirarCasca({ getElementById: () => null })).toBe(false);
    expect(tirarCasca(undefined)).toBe(false);
  });
});

describe("LimiteDeErro e a casca", () => {
  const original = globalThis.document;
  afterEach(() => {
    globalThis.document = original;
    vi.restoreAllMocks();
  });

  it("no erro de uma página, tira a casca: senão o 'Recarregar' ficava escondido embaixo dela", () => {
    const { casca, doc } = documentoCom();
    globalThis.document = doc;
    vi.spyOn(console, "error").mockImplementation(() => {});
    new LimiteDeErro({ children: null }).componentDidCatch(new Error("Failed to fetch dynamically imported module"), {});
    expect(casca.remove).toHaveBeenCalledTimes(1);
  });

  it("o limite silencioso (rodapé, foco) não mexe na casca", () => {
    const { casca, doc } = documentoCom();
    globalThis.document = doc;
    vi.spyOn(console, "error").mockImplementation(() => {});
    new LimiteDeErro({ children: null, silencioso: true }).componentDidCatch(new Error("x"), {});
    expect(casca.remove).not.toHaveBeenCalled();
  });
});

describe("Hero", () => {
  /* Sem DOM, o useLayoutEffect não roda no teste. O que se guarda aqui é a ligação: o Hero chama tirarCasca ao montar.
     Sem ela, a casca ficaria por cima da home para sempre (mutante K6), e nenhum outro teste ficaria vermelho. */
  it("tira a casca num useLayoutEffect sem dependências", () => {
    const fonte = fs.readFileSync(new URL("../../pages/home/hero/Hero.jsx", import.meta.url), "utf8");
    expect(fonte).toMatch(/import \{ tirarCasca \} from "\.\.\/\.\.\/\.\.\/components\/common\/casca";/);
    expect(fonte).toMatch(/useLayoutEffect\(\(\) => \{\s*tirarCasca\(\);\s*\}, \[\]\);/);
  });
});
