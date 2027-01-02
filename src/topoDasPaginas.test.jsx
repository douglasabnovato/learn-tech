/* topoDasPaginas.test.jsx: em toda rota do App.jsx, no celular, o 1º texto ou link começa abaixo do cabeçalho fixo.
   Sem navegador: soma o padding de cima, na largura do celular, das caixas em volta do 1º texto do HTML da página. Uma rota
   nova entra sozinha no teste. */
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import blogLocal from "./constants/blogData";

/* Sem a API, a página já sai com o conteúdo local, e não com o "Carregando". Vale porque as páginas são importadas depois. */
vi.stubEnv("VITE_API_URL", "");

const ler = (arquivo) => fs.readFileSync(path.join(import.meta.dirname, arquivo), "utf8");
const app = ler("App.jsx");
/* A altura do cabeçalho com a letra normal: a 1ª do index.css. */
const CABECALHO = Number(ler("index.css").match(/--spacing-cabecalho: (?:min\()?([\d.]+)rem/)[1]);

const paginas = new Map(
  [...app.matchAll(/^const (\w+) = pagina\(\(\) => import\("([^"]+)"\), "(\w+)"\);/gm)].map(([, c, p, n]) => [c, [p, n]]),
);
const rotas = [...app.matchAll(/^ {2}\["([^"]+)", (\w+)\],$/gm)].map(([, rota, componente]) => [rota, componente]);
const EXEMPLOS = { "/blog/:id": blogLocal[0].blogURL, "*": "/nao-existe" };
const exemplo = (rota) => EXEMPLOS[rota] ?? rota.replace(":category", "frontend").replace(":id", "101");

/* O padding de cima de uma classe, em rem. As com prefixo (md:, max-[16em]:) não valem no celular com a letra normal. */
function topoDaClasse(classe) {
  const [, valor] = classe.match(/^p[ty]?-(.+)$/) ?? [];
  if (!valor) return 0;
  if (valor === "topo") return CABECALHO + 1;
  if (valor === "cabecalho") return CABECALHO;
  if (/^[\d.]+$/.test(valor)) return valor / 4;
  return Number(valor.match(/^\[([\d.]+)rem\]$/)?.[1] ?? 0);
}

/* As páginas são lidas aqui, e não dentro dos testes: a leitura é o que demora, e o limite de cada teste fica só para a conta. */
const lidas = new Map();
for (const [nome, [arquivo, exportado]] of paginas)
  lidas.set(nome, (await import(/* @vite-ignore */ path.join(import.meta.dirname, `${arquivo}.jsx`)))[exportado]);

const VAZIAS = new Set(["img", "br", "hr", "input", "source", "meta", "link"]);

/* As classes das caixas abertas em volta do 1º texto visível. */
function caixasDoPrimeiroTexto(html) {
  const abertas = [];
  for (const [, fecha, nome, atributos, texto] of html.matchAll(/<(\/?)([\w-]+)((?:"[^"]*"|[^>"])*)>([^<]*)/g)) {
    if (fecha) abertas.pop();
    else if (!VAZIAS.has(nome) && !atributos.endsWith("/"))
      abertas.push({ nome, classes: (atributos.match(/ class="([^"]*)"/)?.[1] ?? "").split(" ") });
    const fora = abertas.some((a) => /^(script|title|style|svg)$/.test(a.nome) || a.classes.includes("sr-only"));
    if (texto.trim() && !fora) return { texto: texto.trim(), classes: abertas.map((a) => a.classes) };
  }
  return null;
}

it("acha todas as rotas e as páginas delas", () => {
  expect(rotas.length).toBe(app.match(/^ {2}\["/gm).length);
  expect(rotas.length).toBeGreaterThan(18);
});

it.each(rotas)("%s começa abaixo do cabeçalho", (rota, componente) => {
  const Pagina = lidas.get(componente);
  expect(Pagina, `a página de ${rota}`).toBeTypeOf("function");
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[exemplo(rota)]}>
      <Routes>
        <Route path={rota} element={<Pagina />} />
      </Routes>
    </MemoryRouter>,
  );
  const primeiro = caixasDoPrimeiroTexto(html);
  const topo = primeiro.classes.flat().reduce((soma, classe) => soma + topoDaClasse(classe), 0);
  expect(topo, `"${primeiro.texto}" começa a ${topo}rem do topo, e o cabeçalho tem ${CABECALHO}rem`).toBeGreaterThanOrEqual(CABECALHO);
});
