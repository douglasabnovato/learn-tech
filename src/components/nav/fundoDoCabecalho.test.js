/* fundoDoCabecalho.test.js: o menu se lê sobre qualquer capa ou banner. Com o cabeçalho transparente, os itens cinza-escuros
   sumiam sobre as capas escuras. Confere as classes; o contraste, medido no navegador, está no PR. */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const jsx = readFileSync("src/components/nav/Navbar.jsx", "utf8");

it("o cabeçalho tem o mesmo fundo claro no topo da página e ao rolar", () => {
  expect(jsx).toContain("h-cabecalho bg-sky-50/85 backdrop-blur-sm");
  expect(jsx).toMatch(/isScrolled \? "border-b border-neutral-200" : ""/);
});

it("o item da página aberta usa cores escuras, com contraste acima de 4,5 sobre esse fundo", () => {
  expect(jsx).toContain("from-indigo-700 via-sky-800 to-purple-700 font-semibold");
});
