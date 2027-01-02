import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { Blogs } from "../../pages/home/blog/Blogs";
import { BlogCard } from "./BlogCard";

const desenhar = (tela) => renderToStaticMarkup(<MemoryRouter>{tela}</MemoryRouter>);

/* Em rem, para crescer com a letra: margem de dentro (1 + 1), etiqueta (1,875) e 3 linhas de título (5,25).
   A etiqueta em 2 linhas (3,125) com 2 linhas de título (3,5) precisa de menos. */
const CABE = 9.125;

it("o cartão tem altura para a etiqueta e 3 linhas de título, com qualquer tamanho de letra", () => {
  const cartao = desenhar(<BlogCard blogURL="/blog/a" img="/a.webp" title="A" tag="Carreira" />);
  const [, minimo] = cartao.match(/min-h-\[([\d.]+)rem\]/) ?? [];
  expect(Number(minimo)).toBeGreaterThan(CABE);
});

it("em Artigos, a 3ª coluna só entra a partir de 1024 px: a 768, o cartão ficava estreito demais", () => {
  const lista = desenhar(<Blogs />)
    .match(/class="([^"]*grid-cols-3[^"]*)"/)[1]
    .split(" ");
  expect(lista).toEqual(expect.arrayContaining(["grid-cols-1", "md:grid-cols-2", "lg:grid-cols-3"]));
});
