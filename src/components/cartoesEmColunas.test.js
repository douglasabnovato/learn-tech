/* cartoesEmColunas.test.js: nenhum botão nem texto sai do cartão. O cartão esconde o que passa, e por isso a largura da página
   não acusa. Aqui ficam as regras que dão espaço; a borda do botão contra a do cartão é medida no navegador, no PR. */
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const ler = (arquivo) => fs.readFileSync(`src/${arquivo}`, "utf8");
const GRADES = [
  ["pages/programs/Programs.jsx", 2, 3],
  ["pages/home/programs/Programs.jsx", 2, 3],
  ["pages/home/blog/Blog.jsx", 2, 3],
  ["pages/home/category/Category.jsx", 2, 3],
  ["pages/home/stats/Stats.jsx", 2, 3],
];

describe("cartões no tablet", () => {
  it.each(GRADES)("%s: %i colunas a 768 px e %i a 1024 px", (arquivo, tablet, notebook) => {
    const grade = ler(arquivo)
      .match(/className="([^"]*\bgrid-cols-[^"]*)"/)[1]
      .split(" ");
    const colunas = (faixas) =>
      faixas
        .map((f) => grade.find((c) => c.startsWith(`${f}grid-cols-`)))
        .filter(Boolean)
        .at(-1);
    expect(Number(colunas(["", "sm:", "md:"]).match(/\d+$/)[0])).toBe(tablet);
    expect(Number(colunas(["", "sm:", "md:", "lg:"]).match(/\d+$/)[0])).toBe(notebook);
  });

  it("o preço e o botão do programa quebram em linhas, e o título não é cortado", () => {
    const cartao = ler("components/programs/ProgramsCard.jsx");
    expect(cartao.slice(cartao.indexOf("access badge"))).toMatch(/^[^<]*<?[\s\S]{0,260}?className="[^"]*\bflex-wrap\b/);
    expect(cartao).not.toMatch(/line-clamp|text-ellipsis|truncate/);
  });
});
