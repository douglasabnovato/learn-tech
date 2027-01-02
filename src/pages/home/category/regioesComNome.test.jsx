/* regioesComNome.test.jsx: em /category, cada região tem um nome só dela, e o número da área se lê (WCAG 2.4.6 e 1.4.3). */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import areas from "../../../constants/areasData";
import { CategoriesAll } from "./CategoriesAll";

const html = renderToStaticMarkup(
  <MemoryRouter>
    <CategoriesAll />
  </MemoryRouter>,
);

it("nenhuma região repete o nome de outra, e cada nome termina com a área", () => {
  const nomes = [...html.matchAll(/<section aria-labelledby="([^"]+)"/g)].map(([, id]) =>
    html.match(new RegExp(`<h3 id="${id}"[^>]*>(.*?)</h3>`))[1].replace(/<[^>]*>/g, ""),
  );
  expect(nomes.length).toBeGreaterThan(areas.length);
  expect(new Set(nomes).size).toBe(nomes.length);
  for (const nome of nomes) expect(nome).toMatch(/^(Programas desta área|No dia a dia|Competências): ./);
});

it("o número da área não usa o cinza claro, de contraste 2,5", () => {
  expect(html.match(/<span class="text-sm font-semibold text-neutral-600">0\d<\/span>/g)).toHaveLength(areas.length);
});
