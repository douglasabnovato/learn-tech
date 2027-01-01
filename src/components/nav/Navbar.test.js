/* Navbar.test.js: o menu do cabeçalho com sete itens (learn-tech#11). Até 62rem ele é um botão, como nas páginas prontas;
   dali até 1280 px (xl), o espaço entre os itens é menor, para todos caberem numa linha. As medidas no navegador estão no PR. */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const jsx = readFileSync("src/components/nav/Navbar.jsx", "utf8");

it("o menu vira linha no ponto próprio dele, e não no md", () => {
  expect(readFileSync("src/index.css", "utf8")).toContain("--breakpoint-menu: 62.0625rem;");
  expect(jsx).toContain("max-menu:invisible");
  /* O único md: que sobra é o respiro lateral da barra. */
  expect(jsx.match(/\bmd:[\w-]+/g)).toEqual(["md:px-16"]);
});

it("o espaço largo do cabeçalho só vale a partir de xl", () => {
  expect(jsx).toContain("xl:gap-7 gap-4");
  expect(jsx).toContain("xl:pr-16 menu:pr-6");
  expect(jsx).not.toMatch(/menu:(?:gap-7|pr-16)/);
});
