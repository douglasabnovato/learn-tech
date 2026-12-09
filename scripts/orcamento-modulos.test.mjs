import { describe, expect, it } from "vitest";
import { conferirComposicao, cresceram, descrever } from "./orcamento-modulos.mjs";
import { composicaoDaEntrada } from "../vite.config.js";

describe("cresceram (learn-tech#152)", () => {
  const base = { "src/App.jsx": 7000, "src/components/nav/Navbar.jsx": 6000, "src/services/api.js": 3000 };

  it("aponta o módulo que cresceu e o que entrou, do maior aumento para o menor", () => {
    const atual = { "src/App.jsx": 7050, "src/components/nav/Navbar.jsx": 6900, "src/services/api.js": 3000, "src/novo.js": 400 };
    expect(cresceram(atual, base)).toEqual([
      { modulo: "src/components/nav/Navbar.jsx", antes: 6000, depois: 6900, novo: false },
      { modulo: "src/novo.js", antes: 0, depois: 400, novo: true },
    ]);
  });

  it("ignora o crescimento abaixo de 100 B e o módulo que diminuiu", () => {
    expect(cresceram({ "src/App.jsx": 7099, "src/services/api.js": 1000 }, base)).toEqual([]);
  });

  it("sem base, todo módulo conta como novo", () => {
    expect(cresceram({ "src/App.jsx": 500 }, null)).toEqual([{ modulo: "src/App.jsx", antes: 0, depois: 500, novo: true }]);
  });

  it("descreve cada módulo numa linha e avisa quando nenhum se destaca", () => {
    expect(descrever(cresceram({ "src/App.jsx": 7300, "src/x.js": 200 }, base))).toEqual([
      "  ↑ src/App.jsx: 7000 → 7300 B (+300)",
      "  + src/x.js: entrou na entrada (200 B)",
    ]);
    expect(descrever([])[0]).toMatch(/igual à base/);
  });
});

describe("composicao-da-entrada (o plugin que grava relatorios/orcamento/entrada.json)", () => {
  const { apply } = composicaoDaEntrada();

  it("vale no build do cliente", () => {
    expect(apply({}, { command: "build", mode: "production", isSsrBuild: false })).toBe(true);
    expect(apply({}, { command: "build", mode: "production" })).toBe(true);
  });

  it("não vale no build SSR da casca (#207), que gravava por cima a composição do casca.mjs", () => {
    expect(apply({}, { command: "build", mode: "production", isSsrBuild: true })).toBe(false);
  });

  it("não vale no servidor de desenvolvimento", () => {
    expect(apply({}, { command: "serve", mode: "development" })).toBe(false);
  });
});

describe("conferirComposicao (sev 1 da R19 do Esp QA do #209)", () => {
  const entrada = "/assets/index-abc.js";
  const modulos = { "src/App.jsx": 7000 };

  it("com a composição do mesmo build, devolve os módulos", () => {
    expect(conferirComposicao({ arquivo: "assets/index-abc.js", modulos }, entrada)).toEqual({ modulos });
  });

  it("sem a composição, dá erro", () => {
    expect(conferirComposicao(null, entrada).erro).toMatch(/sem relatorios\/orcamento\/entrada\.json/);
  });

  it("com a composição de outro build (o casca.mjs do SSR), dá erro e diz os 2 arquivos", () => {
    const { erro, modulos: m } = conferirComposicao({ arquivo: "casca.mjs", modulos }, entrada);
    expect(m).toBeUndefined();
    expect(erro).toMatch(/descreve casca\.mjs, e a entrada do dist\/ é assets\/index-abc\.js/);
  });

  it("com a composição vazia, dá erro", () => {
    expect(conferirComposicao({ arquivo: "assets/index-abc.js", modulos: {} }, entrada).erro).toMatch(/sem módulos/);
  });
});
