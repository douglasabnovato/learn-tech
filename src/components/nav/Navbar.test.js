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

it("no celular com a letra a 200%, o logotipo cabe numa linha e o cabeçalho fica baixo", () => {
  const css = readFileSync("src/index.css", "utf8");
  expect(css).toMatch(/@media \(max-width: 16em\) \{\s*:root \{\s*--spacing-cabecalho: 2\.75rem;/);
  const [, rem, vw] = jsx.match(/max-\[16em\]:text-\[min\(([\d.]+)rem,([\d.]+)vw\)\]/);
  const letra = (px) => Math.min(rem * 32, (vw * px) / 100);
  expect(letra(320)).toBeGreaterThanOrEqual(30); // 30 px é o tamanho com a letra normal
  expect(jsx).toContain('matchMedia("(max-width: 16em)")');
});
