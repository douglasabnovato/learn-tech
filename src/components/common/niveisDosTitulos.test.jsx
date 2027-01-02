/* niveisDosTitulos.test.jsx: os títulos descem um nível por vez, para quem navega por eles com o leitor de tela não achar
   que pulou uma parte da página. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it } from "vitest";
import { Mentorias } from "../../pages/home/quickaccess/mentorias/Mentorias";
import { Softskills } from "../../pages/home/quickaccess/softskills/Softskills";

it.each([
  ["Mentorias", "/mentorias", "/mentorias", Mentorias],
  ["Soft Skills", "/softskills", "/softskills", Softskills],
])("%s não pula nível de título", (nome, rota, endereco, Pagina) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[endereco]}>
      <Routes>
        <Route path={rota} element={<Pagina />} />
      </Routes>
    </MemoryRouter>,
  );
  const niveis = [...html.matchAll(/<h([1-6])\b/g)].map(([, n]) => Number(n));
  expect(niveis.length, nome).toBeGreaterThanOrEqual(3);
  expect(niveis[0]).toBe(1);
  niveis.forEach((n, i) => i && expect(n - niveis[i - 1], `${nome}: ${niveis.join(" ")}, no ${i + 1}º título`).toBeLessThanOrEqual(1));
});
