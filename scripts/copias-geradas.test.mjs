/* copias-geradas.test.mjs — as cópias geradas pela API (cabeçalho "GERADO por learntech-content") ficam como o gerador grava.
   O npm run copias grava JSON cru; com as cópias formatadas pelo Prettier, o copias:conferir do learntech-content dizia
   "desatualizado" em 52 arquivos, e só 4 tinham mudança de conteúdo (item 42 da fila, 09/12/2026).
   E o corpo de cada uma tem de ser o JSON cru do gerador: uma cópia formatada à mão, mesmo no .prettierignore, cai (item 45). */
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

/* O corpo da cópia depois do cabeçalho: a declaração com o JSON.stringify(valor, null, 2) do gerador. A busca
   preguiçosa para no primeiro ";" + quebra de linha seguido do fim: dentro do JSON, toda quebra de linha num texto
   vem escapada. */
const FORMA = /^\/\* GERADO[\s\S]*?\*\/\n\n(?:export )?const \w+ = ([\s\S]*?);\n(?:\nexport default \w+;\n)?$/;

function foraDoCru(lista) {
  return lista.filter((rel) => {
    const m = fs.readFileSync(path.join(RAIZ, rel), "utf8").replace(/\r\n/g, "\n").match(FORMA);
    if (!m) return true;
    try {
      return JSON.stringify(JSON.parse(m[1]), null, 2) !== m[1];
    } catch {
      return true;
    }
  });
}

const comBarra = (rel) => rel.split(path.sep).join("/");

describe("cópias geradas pela API", () => {
  it("estão no .prettierignore", async () => {
    const lista = gerados("src");
    expect(lista.length, "poucas cópias geradas encontradas: o cabeçalho mudou?").toBeGreaterThanOrEqual(50);
    const fora = [];
    for (const rel of lista) {
      const info = await prettier.getFileInfo(path.join(RAIZ, rel), { ignorePath: path.join(RAIZ, ".prettierignore") });
      if (!info.ignored) fora.push(comBarra(rel));
    }
    expect(fora, "cópias geradas que o Prettier formataria: ponha no .prettierignore").toEqual([]);
  });

  it("o corpo de cada cópia é o JSON cru do gerador, não uma versão formatada à mão", () => {
    const fora = foraDoCru(gerados("src")).map(comBarra);
    expect(fora, "cópias que não são a saída crua do gerador: rode npm run copias no learntech-content").toEqual([]);
  });
});

/* Fim de copias-geradas.test.mjs */
