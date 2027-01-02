/* conferir-capas.test.mjs: o comando que acha as cópias velhas da prévia, com respostas de mentira (não usa a rede). */
import { expect, it } from "vitest";
import { CAPAS_NA_PREVIA, PASTA } from "../src/constants/capasNaPrevia";
import conferidas from "./capas-da-previa.json";
import { conferirCapas, sha256 } from "./conferir-capas.mjs";

it("toda capa da prévia tem o sha256 da arte de quando foi copiada", () => {
  expect(Object.keys(conferidas).toSorted()).toEqual(CAPAS_NA_PREVIA.toSorted());
  for (const sha of Object.values(conferidas)) expect(sha).toMatch(/^[0-9a-f]{64}$/);
});

it("aponta a arte trocada, a que saiu do ar e a que não pôde ser conferida", async () => {
  const respostas = {
    igual: () => new Response("arte"),
    trocada: () => new Response("arte nova"),
    sumiu: () => new Response("", { status: 404 }),
    erro: () => new Response("", { status: 503 }),
    fora: () => Promise.reject(new TypeError("fetch failed")),
  };
  const lista = Object.fromEntries(Object.keys(respostas).map((nome) => [nome, sha256("arte")]));
  const buscar = async (url) => respostas[url.slice(PASTA.length, -".webp".length)]();
  expect(await conferirCapas(lista, buscar)).toEqual([
    `cópia velha: trocada (sha256 da arte nova: ${sha256("arte nova")})`,
    "saiu do ar: sumiu",
    "não conferida: erro (erro 503 no servidor)",
    "não conferida: fora (sem resposta do servidor)",
  ]);
});
