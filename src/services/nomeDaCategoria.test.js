/* nomeDaCategoria.test.js: um nome só por categoria na tela, e a busca acha pelos dois. */
import { expect, it } from "vitest";
import categorias from "../constants/categoriesData";
import { filtrarProgramas } from "./busca";
import { CATALOGO_LOCAL } from "./conteudo";
import { nomeDaCategoria } from "./nomeDaCategoria";

it("todo programa mostra a categoria com o nome do card da Home", () => {
  const titulos = new Set(categorias.map((c) => c.title));
  expect(CATALOGO_LOCAL.length).toBeGreaterThan(40);
  expect(CATALOGO_LOCAL.map(nomeDaCategoria).filter((nome) => !titulos.has(nome))).toEqual([]);
});

it("a busca acha pelo nome da tela e pelo do catálogo", () => {
  const filtro = filtrarProgramas(CATALOGO_LOCAL, "", "data-base");
  expect(filtro.length).toBeGreaterThan(1);
  for (const termo of ["banco de dados", "data base"]) {
    const achados = filtrarProgramas(CATALOGO_LOCAL, termo, "all");
    for (const p of filtro) expect(achados, `${termo}: ${p.title}`).toContain(p);
  }
});
