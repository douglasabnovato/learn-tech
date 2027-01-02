/* titulosInteiros.test.jsx: um título só parte a palavra que não cabe na linha; o hífen automático fica para o texto. */
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import areas from "../constants/areasData";
import { CategoriesAll } from "./home/category/CategoriesAll";

const css = fs.readFileSync("src/index.css", "utf8").replace(/\/\*.*?\*\//gs, "");
const telas = fs
  .readdirSync("src", { recursive: true })
  .filter((f) => f.endsWith(".jsx") && !f.includes(".test."))
  .map((f) => [f, fs.readFileSync(path.join("src", f), "utf8")]);

it("h1, h2 e h3 não herdam o hífen da página, e ele só volta com a letra a 200% no celular", () => {
  expect(css).toMatch(/@layer base \{\s*h1,\s*h2,\s*h3 \{\s*hyphens: manual;/);
  expect(css).toMatch(/@media \(max-width: 13em\) \{\s*h1,\s*h2,\s*h3 \{\s*hyphens: auto;\s*hyphenate-limit-chars: 12 5 5;/);
});

it("nenhum título liga o hífen por conta própria", () => {
  const titulos = telas.flatMap(([f, codigo]) => [...codigo.matchAll(/<h[1-3]\b[^>]*>/g)].map(([t]) => [f, t]));
  expect(titulos.length).toBeGreaterThan(50);
  expect(titulos.filter(([, t]) => t.includes("hyphens-auto"))).toEqual([]);
});

it("em /category, com a letra grande no celular, o ícone fica acima do título", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <CategoriesAll />
    </MemoryRouter>,
  );
  const cabecalhos = html.match(/<div class="md:w-1\/4 [^"]*max-\[19\.9rem\]:flex-col max-\[19\.9rem\]:items-start"/g) ?? [];
  expect(cabecalhos).toHaveLength(areas.length);
  expect(html.match(/w-20 h-20 max-\[19\.9rem\]:size-\[80px\]/g)).toHaveLength(areas.length);
  /* Em coluna, o bloco do título cresceria até a palavra mais longa, e a página passaria da tela. */
  expect(html.match(/<div class="min-w-0 max-w-full break-words md:space-y-1"/g)).toHaveLength(areas.length);
});
