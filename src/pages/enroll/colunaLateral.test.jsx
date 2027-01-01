/* colunaLateral.test.jsx: a coluna presa da página do programa rola por dentro (learn-tech#233).
 *
 * Ela tem de 1.057 a 1.185 px, mais que a tela de um computador comum. Presa e sem rolagem própria, o quiz fica cortado
 * embaixo, e o Tab põe o foco fora da vista. A rolagem de verdade foi medida no navegador, no PR.
 */
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import programsData from "../../constants/programsData";

vi.mock("../../services/conteudo", async (original) => ({
  ...(await original()),
  usePrograma: () => ({ programa: programsData[0], carregando: false }),
}));
const { EnrollPrograms } = await import("./EnrollPrograms");

const html = renderToStaticMarkup(
  <MemoryRouter initialEntries={["/program/web/1/enroll"]}>
    <Routes>
      <Route path="/program/:category/:id/enroll" element={<EnrollPrograms />} />
    </Routes>
  </MemoryRouter>,
);

it("a coluna presa tem altura máxima e rolagem própria, e traz o quiz", () => {
  expect(html).toContain("Teste o seu aprendizado");
  const presas = [...html.matchAll(/class="([^"]*)"/g)].map(([, c]) => c.split(/\s+/)).filter((c) => c.some((x) => /(^|:)sticky$/.test(x)));
  expect(presas).toHaveLength(1);
  for (const c of presas) {
    expect(c).toContain("md:sticky");
    expect(c.some((x) => x.startsWith("md:max-h-[calc(100dvh-"))).toBe(true);
    expect(c).toContain("md:overflow-y-auto");
  }
});

it("o link Ir ao quiz vem antes da lista de módulos e leva a um título que recebe o foco", () => {
  const link = html.indexOf('<a href="#quiz"');
  expect(link).toBeGreaterThan(html.indexOf("Andamento"));
  expect(link).toBeLessThan(html.lastIndexOf("Módulo 0:"));
  const destinos = [...html.matchAll(/<(\w+) ([^>]*\bid="quiz"[^>]*)>([^<]*)/g)];
  expect(destinos).toHaveLength(1);
  expect(destinos[0][1]).toBe("h2");
  expect(destinos[0][2]).toContain('tabindex="-1"');
  expect(destinos[0][3]).toBe("Teste o seu aprendizado");
});

it("o botão Voltar ao topo cabe na margem da página e não cobre a coluna", () => {
  const botao = fs.readFileSync("src/components/common/ScrollToTop.jsx", "utf8");
  const passo = (re) => Number(re.exec(botao)[1]) * 4;
  const largura = passo(/md:right-(\d+)/) + 2 * passo(/md:p-(\d+)/) + passo(/md:w-(\d+)/) + 2;
  const margem = Number(/md:px-(\d+)/.exec(fs.readFileSync("src/pages/enroll/EnrollPrograms.jsx", "utf8"))[1]) * 4;
  expect(largura).toBeLessThanOrEqual(margem);
});
