/* textoDoCartao.test.jsx: o título e a etiqueta do cartão de artigo têm fundo escuro, e não dependem da capa para serem lidos.
   Confere as classes; o contraste nos 46 cartões, medido no navegador, está no PR. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { BlogCard } from "./BlogCard";

const html = renderToStaticMarkup(
  <MemoryRouter>
    <BlogCard blogURL="/blog/a" img="/clara.webp" title="Título" tag="Carreira" />
  </MemoryRouter>,
);
const classes = (trecho) => html.match(trecho)[1].split(" ");

it("atrás do título, o fundo é quase opaco até a metade do cartão", () => {
  expect(classes(/<div class="([^"]*)"><div[^>]*><h3/)).toEqual(
    expect.arrayContaining(["from-neutral-950", "via-neutral-950/85", "via-45%"]),
  );
});

it("a etiqueta tem fundo opaco e letra clara", () => {
  expect(classes(/<p class="([^"]*)">Carreira/)).toEqual(expect.arrayContaining(["bg-neutral-950", "text-sky-300"]));
});
