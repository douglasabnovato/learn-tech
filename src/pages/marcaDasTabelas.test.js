import fs from "node:fs";
import { describe, expect, it } from "vitest";

/* A barra \ sozinha no canto de uma tabela é uma marca do texto de origem. Se ela aparece aqui, a cópia veio de um gerador antigo. */
describe("Tabelas das páginas prontas", () => {
  /* Lê mais de mil páginas do disco: com a máquina cheia, isso passa dos 5 s do padrão. */
  it("a marca de título de linha não aparece em nenhuma página", { timeout: 20_000 }, () => {
    const paginas = fs.readdirSync("public", { recursive: true }).filter((f) => f.endsWith(".html"));
    const comTabela = paginas.map((f) => [f, fs.readFileSync(`public/${f}`, "utf8")]).filter(([, t]) => t.includes("guia-tabela"));
    expect(comTabela.length).toBeGreaterThan(100);
    expect(comTabela.filter(([, t]) => /<t[hd][^>]*>\s*\\\s*<\/t[hd]>/.test(t)).map(([f]) => f)).toEqual([]);
  });
});
