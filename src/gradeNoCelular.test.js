/* gradeNoCelular.test.js: no celular, nenhum bloco ocupa mais colunas do que a grade tem.
 *
 * Um col-span-5 dentro de um grid-cols-1 cria 4 colunas vazias, e sobram os 4 espaços entre elas. Com a letra a 200%, esses
 * espaços somam 320 px e empurram a página para o lado. O col-span de 2 ou mais só entra a partir de uma largura (md:). */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const telas = fs.readdirSync("src", { recursive: true }).filter((f) => /\.jsx$/.test(f) && !/\.test\./.test(f));

describe("grade no celular", () => {
  it("lê as telas do site", () => {
    expect(telas.length).toBeGreaterThan(50);
  });

  it("col-span de 2 ou mais só existe com largura mínima (sm:, md:, lg:)", () => {
    const soltos = telas.flatMap((f) =>
      [...fs.readFileSync(path.join("src", f), "utf8").matchAll(/(?<![\w:-])col-span-(?:[2-9]|1\d)\b/g)].map((m) => `${f}: ${m[0]}`),
    );
    expect(soltos).toEqual([]);
  });
});

/* Fim de gradeNoCelular.test.js */
