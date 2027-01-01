/* titulosDoPrograma.test.jsx: os títulos da página do programa seguem a ordem (WCAG 1.3.1).
 *
 * As partes da página têm o mesmo nível: quem navega por títulos no leitor de tela acha cada uma. Antes, "Vamos
 * aprender", "Currículo" e "Materiais" eram h3, e ficavam como filhas da parte anterior. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it } from "vitest";
import { Detail } from "./Detail";

it("a página do programa tem um h1, as partes em h2 e nenhum nível pulado", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={["/program/web/1"]}>
      <Routes>
        <Route path="/program/:category/:id" element={<Detail />} />
      </Routes>
    </MemoryRouter>,
  );
  const titulos = [...html.matchAll(/<h([1-6])[^>]*>(.*?)<\/h\1>/g)].map(([, n, texto]) => [Number(n), texto]);
  expect(titulos.filter(([n]) => n === 1)).toHaveLength(1);
  const partes = titulos.filter(([n]) => n === 2).map(([, texto]) => texto);
  expect(partes).toEqual(expect.arrayContaining(["Vamos aprender", "Currículo", "Materiais", "Este programa é aberto"]));
  expect(titulos.map(([, texto]) => texto)).toContain("Descrição");
  titulos.reduce((antes, [n, texto]) => {
    expect(n, `"${texto}" pula um nível`).toBeLessThanOrEqual(antes + 1);
    return n;
  }, 0);
});

/* Fim de titulosDoPrograma.test.jsx */
