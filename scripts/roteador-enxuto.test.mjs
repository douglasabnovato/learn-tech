/* roteador-enxuto.test.mjs — o build tira do react-router só o que o site não usa, e acusa se isso mudar. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CORTES_DO_ROTEADOR, roteadorEnxuto } from "../vite.config.js";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PASTA = path.join(RAIZ, "node_modules/react-router/dist/production");
const pedacos = fs
  .readdirSync(PASTA)
  .filter((a) => /^chunk-\w+\.mjs$/.test(a))
  .map((a) => ({ id: path.join(PASTA, a), codigo: fs.readFileSync(path.join(PASTA, a), "utf8") }));
const doSite = fs
  .readdirSync(path.join(RAIZ, "src"), { recursive: true })
  .filter((a) => /\.jsx?$/.test(a) && !/\.test\./.test(a))
  .map((a) => [a, fs.readFileSync(path.join(RAIZ, "src", a), "utf8")]);

describe("roteador enxuto", () => {
  it("cada corte acha o seu trecho uma vez, num pedaço só do pacote", () => {
    const { transform } = roteadorEnxuto();
    const mudados = pedacos.filter(({ id, codigo }) => transform(codigo, id) !== null);
    expect(mudados).toHaveLength(1);
    for (const [achar] of CORTES_DO_ROTEADOR) {
      expect(mudados[0].codigo.match(new RegExp(achar.source, `${achar.flags}g`)), String(achar)).toHaveLength(1);
    }
    const { code } = transform(mudados[0].codigo, mudados[0].id);
    expect(code).toContain("var NavLink = /* @__PURE__ */ React");
    expect(code).toContain("return link;");
    // As conferências de endereço do pacote ficam como estão.
    for (const guarda of ["validateDocumentNavigationTarget(renderedHref);", "hasInvalidProtocol("]) expect(code).toContain(guarda);
  });

  it("se o pacote mudar um dos trechos, o build para", () => {
    const { id, codigo } = pedacos.find(({ codigo: c }) => c.includes("var NavLink = "));
    const mudado = codigo.replace('Form.displayName = "Form";', 'Form.displayName = "Formulario";');
    expect(() => roteadorEnxuto().transform(mudado, id)).toThrow(/o react-router mudou/);
  });

  it("se nenhum arquivo do roteador for trocado, o build do site para, e o da casca não", () => {
    const { id, codigo } = pedacos.find(({ codigo: c }) => c.includes("var NavLink = "));
    const rodar = (ssr, arquivos, erro) => {
      const p = roteadorEnxuto();
      p.configResolved({ build: { ssr } });
      p.buildStart();
      for (const a of arquivos) p.transform(codigo, a);
      p.buildEnd(erro);
    };
    const outroNome = path.join(PASTA, "roteador.mjs");
    expect(() => rodar(false, [id])).not.toThrow();
    expect(() => rodar(false, [])).toThrow(/foram 0/);
    expect(() => rodar(false, [outroNome])).toThrow(/foram 0/);
    expect(() => rodar(false, [id, id])).toThrow(/foram 2/);
    expect(() => rodar("scripts/casca.mjs", [])).not.toThrow();
    // Um erro anterior do build não é trocado por este.
    expect(() => rodar(false, [], new Error("outro"))).not.toThrow();
  });

  it("o site não usa nada do que foi cortado", () => {
    expect(doSite.length).toBeGreaterThan(50);
    for (const [arquivo, codigo] of doSite) {
      const nomes = [...codigo.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']react-router(?:-dom)?["']/g)].flatMap((m) =>
        m[1].split(",").map((n) => n.trim().split(/\s+as\s+/)[0]),
      );
      for (const cortado of ["NavLink", "Form", "PrefetchPageLinks"]) expect(nomes, arquivo).not.toContain(cortado);
      expect(codigo, arquivo).not.toMatch(/import\s*\*\s*as\s+\w+\s+from\s*["']react-router/);
      if (nomes.includes("Link")) expect(codigo, arquivo).not.toMatch(/<Link\b(?:(?!\/?>\s*\n)[\s\S])*?\sprefetch\b/);
    }
  });
});
