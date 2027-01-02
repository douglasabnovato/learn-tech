// @vitest-environment jsdom
/* imagemDoArtigo.test.jsx: a capa recusada pelo site de origem vira o fundo azul, e a ilustração recusada some. */
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { IlustracaoDoArtigo, ImagemDoArtigo } from "./ImagemDoArtigo";

const recusada = "https://exemplo.test/recusada.jpg";

afterEach(cleanup);

it("a imagem recusada vira o fundo azul, sem ícone quebrado, e mantém o texto alternativo e as classes", () => {
  const { type, props } = ImagemDoArtigo({ src: recusada, alt: "Título", className: "w-full" });
  expect(type).toBe("img");
  const img = { ...props, style: {} };
  props.onError({ currentTarget: img });
  expect(img.src).toMatch(/^data:image\/gif/);
  expect(img.style.background).toContain("linear-gradient");
  expect(img).toMatchObject({ alt: "Título", className: "w-full" });
});

it("a ilustração recusada some com o espaço dela, e a do artigo seguinte aparece", () => {
  const { container, rerender } = render(<IlustracaoDoArtigo src={recusada} titulo="A" />);
  fireEvent.error(screen.getByRole("img", { name: "Ilustração — A" }));
  expect(container.innerHTML).toBe("");
  rerender(<IlustracaoDoArtigo src="/boa.webp" titulo="B" />);
  expect(screen.getByRole("img", { name: "Ilustração — B" }).getAttribute("src")).toBe("/boa.webp");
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
