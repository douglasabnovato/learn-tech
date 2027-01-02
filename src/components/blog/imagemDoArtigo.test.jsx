/* imagemDoArtigo.test.jsx: a imagem recusada pelo site de origem vira o fundo azul, no cartão e em toda a página do artigo. */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ImagemDoArtigo } from "./ImagemDoArtigo";

const recusada = "https://exemplo.test/recusada.jpg";

it("a imagem recusada vira o fundo azul, sem ícone quebrado, e mantém o texto alternativo e as classes", () => {
  const { type, props } = ImagemDoArtigo({ src: recusada, alt: "Título", className: "w-full" });
  expect(type).toBe("img");
  const img = { ...props, style: {} };
  props.onError({ currentTarget: img });
  expect(img.src).toMatch(/^data:image\/gif/);
  expect(img.style.background).toContain("linear-gradient");
  expect(img).toMatchObject({ alt: "Título", className: "w-full" });
});

it("a ilustração recusada fica com a proporção reservada para ela, e não quadrada como o pixel", () => {
  const img = { src: recusada, style: {} };
  ImagemDoArtigo({ src: recusada, alt: "" }).props.onError({ currentTarget: img });
  expect(img.style.aspectRatio).toBe("3 / 2");
  expect(readFileSync("src/pages/home/blog/BlogOne.jsx", "utf8")).toContain("aspect-[auto_3/2]");
});

it("no artigo seguinte, a imagem é outra: não herda o estilo da que falhou", () => {
  const chave = (src) => ImagemDoArtigo({ src, alt: "" }).key;
  expect(chave("/b.webp")).toBeTruthy();
  expect(chave("/b.webp")).not.toBe(chave(recusada));
});

it("o cartão e a página do artigo não usam <img> direto: toda imagem passa pela proteção", () => {
  for (const arquivo of ["src/components/blog/BlogCard.jsx", "src/pages/home/blog/BlogOne.jsx"]) {
    const fonte = readFileSync(arquivo, "utf8");
    expect(fonte, arquivo).toContain("<ImagemDoArtigo");
    expect(fonte, arquivo).not.toMatch(/<img\b/);
  }
});
