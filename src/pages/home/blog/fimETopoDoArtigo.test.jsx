// @vitest-environment jsdom
/* fimETopoDoArtigo.test.jsx: em "Continue lendo" cada título aparece uma vez */
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { capaComTitulo } from "../../../components/blog/capaComTitulo";
import artigos from "../../../constants/blogData";
import { BlogOne } from "./BlogOne";

vi.stubGlobal("scrollTo", () => {});
vi.stubGlobal("fetch", () => new Promise(() => {}));
afterEach(cleanup);

it("em Continue lendo, cada título aparece uma vez, e o cartão com foto continua com a foto", () => {
  let comFoto = 0;
  for (const artigo of artigos) {
    const { unmount } = render(
      <MemoryRouter initialEntries={[artigo.blogURL]}>
        <Routes>
          <Route path="/blog/:id" element={<BlogOne />} />
        </Routes>
      </MemoryRouter>,
    );
    const cartoes = [...screen.getByText("Continue lendo").nextElementSibling.querySelectorAll("a")];
    expect(cartoes.length, artigo.id).toBe(3);
    for (const cartao of cartoes) {
      const outro = artigos.find((a) => a.blogURL === cartao.getAttribute("href"));
      expect(cartao.textContent.split(outro.title).length, outro.id).toBe(2);
      const img = cartao.querySelector("img");
      expect(Boolean(img), outro.id).toBe(!capaComTitulo(outro.img));
      if (!img) continue;
      comFoto++;
      expect(img.alt, outro.id).toBe("");
    }
    unmount();
  }
  expect(comFoto).toBeGreaterThan(0);
});
