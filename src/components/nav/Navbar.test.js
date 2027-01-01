/* Navbar.test.js: o cabeçalho tem espaço para sete itens no tablet em pé (learn-tech#11).
   Com o espaço largo desde os 768 px, o último item do menu saía 16 px da tela. A medida no navegador está no PR;
   aqui fica presa a regra: o espaço largo só começa em 1280 px (xl). */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("o espaço largo do cabeçalho só vale a partir de xl", () => {
  const jsx = readFileSync("src/components/nav/Navbar.jsx", "utf8");
  expect(jsx).toContain("xl:gap-7 gap-4");
  expect(jsx).toContain("xl:pr-16 md:pr-6");
  expect(jsx).not.toMatch(/(?:md|lg):(?:gap-7|pr-16)/);
});
