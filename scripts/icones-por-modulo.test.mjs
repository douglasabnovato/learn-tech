/* icones-por-modulo.test.mjs — o plugin que serve cada ícone do react-icons como um módulo próprio (learn-tech#217).
   Sem ele, todos os ícones fa6 do site iam num pedaço só, e todos os fa noutro, e quase toda rota baixava os 2.
   Os testes conferem que o plugin reescreve os imports, que o módulo de cada ícone é a mesma função do pacote (a tela
   não muda) e que todo import de react-icons do site tem a forma que o plugin reconhece: outra forma (import * as,
   default ou export ... from) passaria sem aviso e traria a família inteira de volta. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import configDoSite, { IMPORT_DE_ICONES, icones } from "../vite.config.js";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const plugin = icones();
const carregar = (familia, nome) => plugin.load(plugin.resolveId(`virtual:icone-react/${familia}/${nome}`));

function fontes(pasta) {
  return fs.readdirSync(path.join(RAIZ, pasta), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(pasta, e.name);
    if (e.isDirectory()) return fontes(rel);
    return /\.(js|jsx|ts|tsx)$/.test(e.name) ? [rel] : [];
  });
}

describe("icones-por-modulo (learn-tech#217)", () => {
  it("troca o import de uma família por 1 import por ícone, com o apelido", () => {
    const codigo = 'import { FaX, FaY as Seta } from "react-icons/fa6";\nimport { useState } from "react";';
    const { code } = plugin.transform(codigo, "/proj/src/A.jsx");
    expect(code).toBe(
      'import { FaX } from "virtual:icone-react/fa6/FaX";\nimport { FaY as Seta } from "virtual:icone-react/fa6/FaY";\nimport { useState } from "react";',
    );
  });

  it("aceita a vírgula final e a quebra de linha dentro das chaves", () => {
    const { code } = plugin.transform('import {\n  FaX,\n  FaY,\n} from "react-icons/fa";', "/proj/src/A.jsx");
    expect(code).toBe('import { FaX } from "virtual:icone-react/fa/FaX";\nimport { FaY } from "virtual:icone-react/fa/FaY";');
  });

  it("o plugin está na config do build e roda antes do react (R19 da QA do #218, M8)", () => {
    const nomes = configDoSite({ command: "build", mode: "production" })
      .plugins.flat(Infinity)
      .map((p) => p?.name);
    expect(nomes).toContain("icones-por-modulo");
    expect(icones().enforce).toBe("pre");
  });

  it("não mexe em arquivo sem react-icons, fora de src/ nem no react-icons/lib", () => {
    expect(plugin.transform('import { a } from "b";', "/proj/src/A.jsx")).toBeNull();
    expect(plugin.transform('import { FaX } from "react-icons/fa6";', "/proj/node_modules/x/src/i.js")).toBeNull();
    expect(plugin.transform('import { FaX } from "react-icons/fa6";', "/proj/vite.config.js")).toBeNull();
    expect(plugin.transform('import { IconContext } from "react-icons/lib";', "/proj/src/A.jsx")).toBeNull();
    expect(plugin.transform('import { FaX } from "react-icons/fa6";', "C:\\proj\\src\\A.jsx?v=1")).not.toBeNull();
  });

  it("o módulo do ícone é a mesma função do pacote, com o mesmo GenIcon", () => {
    const pacote = fs.readFileSync(path.join(RAIZ, "node_modules/react-icons/fa/index.mjs"), "utf8");
    const modulo = carregar("fa", "FaCarCrash");
    expect(modulo.startsWith('import { GenIcon } from "react-icons/lib";\n')).toBe(true);
    const funcao = modulo.slice(modulo.indexOf("export function"));
    expect(funcao.trim().endsWith("};")).toBe(true);
    expect(pacote.includes(funcao.trim())).toBe(true);
    expect(funcao.match(/export function/g)).toHaveLength(1);
  });

  it("falha no build se o ícone não existir na família (o formato do pacote mudou)", () => {
    expect(() => carregar("fa6", "FaNaoExiste")).toThrow(/FaNaoExiste não está em react-icons\/fa6/);
  });

  it("todo import de react-icons do site tem a forma que o plugin reconhece", () => {
    const arquivos = fontes("src");
    // Qualquer import, export ou import() que cite um módulo do react-icons, fora o lib (comentários não contam).
    const QUALQUER = /(?:from|import|import\s*\()\s*["']react-icons\/(?!lib["'])[^"']*["']/;
    const comIcones = arquivos.filter((f) => QUALQUER.test(fs.readFileSync(path.join(RAIZ, f), "utf8")));
    expect(comIcones.length).toBeGreaterThanOrEqual(20);
    for (const f of comIcones) {
      const resto = fs.readFileSync(path.join(RAIZ, f), "utf8").replace(IMPORT_DE_ICONES, "");
      expect(QUALQUER.test(resto), `${f}: import de react-icons fora da forma { A, B as C } from "react-icons/x"`).toBe(false);
    }
    // A guarda pega as outras formas.
    for (const outra of [
      'import * as Fa from "react-icons/fa";',
      'export { FaX } from "react-icons/fa";',
      'const m = import("react-icons/fa");',
    ])
      expect(QUALQUER.test(outra.replace(IMPORT_DE_ICONES, "")), outra).toBe(true);
  });
});
