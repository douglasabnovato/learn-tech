/* copias-geradas.test.mjs — toda cópia gerada pela API (cabeçalho "GERADO por learntech-content") fica fora do Prettier.
   O npm run copias grava JSON cru; com as cópias formatadas pelo Prettier, o copias:conferir do learntech-content dizia
   "desatualizado" em 52 arquivos, e só 4 tinham mudança de conteúdo (item 42 da fila, 09/12/2026). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";
import { describe, expect, it } from "vitest";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function gerados(pasta) {
  return fs.readdirSync(path.join(RAIZ, pasta), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(pasta, e.name);
    if (e.isDirectory()) return gerados(rel);
    if (!/\.(js|jsx)$/.test(e.name)) return [];
    return fs.readFileSync(path.join(RAIZ, rel), "utf8").startsWith("/* GERADO por learntech-content") ? [rel] : [];
  });
}

describe("cópias geradas pela API", () => {
  it("estão no .prettierignore", async () => {
    const lista = gerados("src");
    expect(lista.length, "poucas cópias geradas encontradas: o cabeçalho mudou?").toBeGreaterThanOrEqual(50);
    const fora = [];
    for (const rel of lista) {
      const info = await prettier.getFileInfo(path.join(RAIZ, rel), { ignorePath: path.join(RAIZ, ".prettierignore") });
      if (!info.ignored) fora.push(rel.split(path.sep).join("/"));
    }
    expect(fora, "cópias geradas que o Prettier formataria: ponha no .prettierignore").toEqual([]);
  });
});

/* Fim de copias-geradas.test.mjs */
