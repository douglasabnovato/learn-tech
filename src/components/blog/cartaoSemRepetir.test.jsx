// @vitest-environment jsdom
/* cartaoSemRepetir.test.jsx: o leitor de tela diz o título do cartão uma vez, e a imagem recusada dá lugar ao mesmo fundo azul. */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import artigos from "../../constants/blogData";
import { BlogCard } from "./BlogCard";

const abrir = (artigo) =>
  render(
    <MemoryRouter>
      <BlogCard {...artigo} />
    </MemoryRouter>,
  );
afterEach(cleanup);

it("em todos os artigos, o nome do link é o título e a etiqueta, sem repetir", () => {
  expect(artigos.length).toBeGreaterThan(40);
  for (const artigo of artigos) {
    abrir(artigo);
    expect(screen.getByRole("link", { name: `${artigo.title} ${artigo.tag}` }), artigo.id).toBeTruthy();
    cleanup();
  }
});

it("a imagem recusada sai, e o cartão fica igual ao das artes com título", () => {
  const { container } = abrir({ blogURL: "/blog/a", img: "https://exemplo.test/recusada.jpg", title: "A", tag: "Carreira" });
  fireEvent.error(container.querySelector("img"));
  const recusado = container.innerHTML;
  cleanup();
  expect(recusado).toBe(
    abrir({ blogURL: "/blog/a", img: "/media/learn-tech/blog/a.webp", title: "A", tag: "Carreira" }).container.innerHTML,
  );
});
