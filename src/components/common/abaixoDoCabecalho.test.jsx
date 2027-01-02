/* abaixoDoCabecalho.test.jsx: o que recebe o foco do teclado aparece inteiro, abaixo do cabeçalho fixo (W-2.4.11). As
   medidas no navegador estão no PR; aqui ficam as classes que reservam o espaço. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { BlogCard } from "../blog/BlogCard";
import { PageTopBanner } from "../pageTop/PageTopBanner";
import { Blogs } from "../../pages/home/blog/Blogs";
import { CategoriesAll } from "../../pages/home/category/CategoriesAll";
import { Mentorias } from "../../pages/home/quickaccess/mentorias/Mentorias";
import { Softskills } from "../../pages/home/quickaccess/softskills/Softskills";

const desenhar = (elemento) => renderToStaticMarkup(<MemoryRouter>{elemento}</MemoryRouter>);

it.each([
  ["Artigos", Blogs],
  ["Categorias", CategoriesAll],
  ["Mentorias", Mentorias],
  ["Soft Skills", Softskills],
])("%s: o Voltar para a Home começa abaixo do cabeçalho", (_, Pagina) => {
  const html = desenhar(<Pagina />);
  const antes = html.slice(0, html.indexOf("Voltar para a Home"));
  const topos = antes.match(/(?<=[" ])(?:\w+:)?p[ty]-[^\s"]+/g);
  expect(topos).toEqual(["pt-topo"]);
});

it("o cartão de artigo e a miniatura do vídeo não passam da altura livre da tela", () => {
  const cartao = desenhar(<BlogCard blogURL="/blog/a" img="/a.webp" title="A" tag="Carreira" />);
  expect(cartao).toContain("max-h-[calc(100svh-var(--spacing-cabecalho)-1rem)]");
  const videos = desenhar(<Mentorias />);
  expect(videos.split("aspect-video").length).toBeGreaterThan(2);
  expect(videos.split("aspect-video max-h-[calc(100svh-var(--spacing-cabecalho)-8rem)]").length).toBe(videos.split("aspect-video").length);
});

it("no tablet, o título do banner começa abaixo do cabeçalho, e o banner cresce com ele", () => {
  const caixa = desenhar(<PageTopBanner pageTitle="Título" />)
    .match(/class="([^"]*)"/)[1]
    .split(" ");
  expect(caixa).toEqual(expect.arrayContaining(["md:pt-cabecalho", "md:min-h-[25vw]"]));
  expect(caixa.join(" ")).not.toContain("aspect-");
});
