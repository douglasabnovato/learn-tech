/* letraGrandeNoCelular.test.js: com a letra a 200% no celular, a palavra comprida parte, e a página não passa da tela
   (learn-tech#317). A largura em si é medida no navegador: o jsdom não desenha. */
import fs from "node:fs";
import { expect, it } from "vitest";

const css = fs.readFileSync("src/index.css", "utf8").replace(/\/\*.*?\*\//gs, "");
const regra = css.match(/@media \(max-width: 19\.9rem\) \{\s*main \{[^}]*\}/)?.[0] ?? "";

it("no <main>, a palavra que não cabe parte, em vez de empurrar a página para o lado", () => {
  expect(regra).toContain("overflow-wrap: anywhere;");
});

it("a faixa é em rem e fica abaixo de 320 px com a letra normal, que não muda", () => {
  const rem = Number(css.match(/@media \(max-width: ([\d.]+)rem\) \{\s*main \{/)?.[1]);
  expect(rem * 16).toBeLessThan(320);
  expect(rem * 32).toBeGreaterThan(412);
});
