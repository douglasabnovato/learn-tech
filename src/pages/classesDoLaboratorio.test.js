/* As demonstrações do Laboratório trazem o próprio estilo, e o pagina.css entra depois dele.
   Uma classe com o mesmo nome nos dois lugares muda o desenho da demonstração sem aviso. */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const PUBLIC = path.resolve("public");
const classes = (css) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.([a-z][\w-]*)(?=[^{}]*\{)/g)].map((m) => m[1]));

describe("Laboratório", () => {
  it("nenhuma classe de uma demonstração tem o nome de uma classe do site", () => {
    const doSite = classes(fs.readFileSync(path.join(PUBLIC, "trilha/pagina.css"), "utf8"));
    expect(doSite).toContain("faixa");
    const pasta = path.join(PUBLIC, "laboratorio");
    const demonstracoes = fs.readdirSync(pasta).filter((d) => fs.statSync(path.join(pasta, d)).isDirectory());
    expect(demonstracoes.length).toBeGreaterThanOrEqual(18);
    for (const d of demonstracoes) {
      const estilo = /<style>([\s\S]*?)<\/style>/.exec(fs.readFileSync(path.join(pasta, d, "index.html"), "utf8"))[1];
      expect(
        [...classes(estilo)].filter((c) => doSite.has(c)),
        d,
      ).toEqual([]);
    }
  });
});
