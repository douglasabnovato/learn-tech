/* indiceDasAreas.test.jsx: o topo de /category tem um link para cada área, e cada link tem onde chegar. */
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
const indice = html.match(/<nav aria-label="Áreas desta página".*?<\/nav>/)?.[0] ?? "";

it("o índice vem antes da primeira área, com todas elas, na ordem da página", () => {
  const links = [...indice.matchAll(/<a href="#([^"]+)"[^>]*>(.*?)<\/a>/g)].map(([, id, texto]) => ({ id, texto }));
  expect(areas.length).toBeGreaterThan(1);
  expect(links).toEqual(areas.map(({ id, title }) => ({ id, texto: title })));
  expect(html.indexOf(indice)).toBeLessThan(html.indexOf(`id="${areas[0].id}"`));
});

it("cada link chega a uma seção só, com o título dela e um respiro abaixo do cabeçalho", () => {
  for (const { id, title } of areas) {
    const partes = html.split(` id="${id}"`);
    expect(partes).toHaveLength(2);
    expect(partes[1].slice(0, 200)).toMatch(/^ class="scroll-mt-4 /);
    expect(partes[1].match(/<h2[^>]*>(.*?)<\/h2>/)[1]).toBe(title);
  }
});

it("cada link tem 44 px de altura de toque", () => {
  const classes = [...indice.matchAll(/<a [^>]*class="([^"]*)"/g)].map(([, c]) => c.split(" "));
  expect(classes).toHaveLength(areas.length);
  for (const c of classes) expect(c).toContain("min-h-11");
});
