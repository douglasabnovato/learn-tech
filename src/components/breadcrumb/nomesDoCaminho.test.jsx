/* nomesDoCaminho.test.jsx: o caminho mostra os nomes das páginas, e não pedaços do endereço (learn-tech#266). */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import categorias from "../../constants/categoriesData";
import { CATALOGO_LOCAL } from "../../services/conteudo";
import { Breadcrumb } from "./Breadcrumb";

const caminhoDe = (rota, program) => {
  const pagina = renderToStaticMarkup(
    <MemoryRouter initialEntries={[rota]}>
      <Breadcrumb program={program} />
    </MemoryRouter>,
  );
  const html = pagina.slice(pagina.indexOf("<div ")); // o caminho de 640 px em diante; o link do celular está no caminhoInteiro.test
  const nomes = [...html.matchAll(/<(a|span) [^>]*>([^<]+)<\/\1>/g)]
    .filter((m) => m[2] !== "/")
    .map((m) => m[2].replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'"));
  return { nomes, links: [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]), html };
};

describe("caminho de navegação com nomes (learn-tech#266)", () => {
  it("todo programa mostra Início, Programas, a categoria com o nome do card da Home, o título e Estudar", () => {
    expect(CATALOGO_LOCAL.length).toBeGreaterThan(40);
    const titulos = categorias.map((c) => c.title);
    for (const p of CATALOGO_LOCAL) {
      const rota = `/program/${p.categoryFilter}/${p.id}`;
      const { nomes, links } = caminhoDe(`${rota}/enroll`, p);
      expect(nomes).toEqual(["Início", "Programas", expect.any(String), p.title, "Estudar"]);
      expect(titulos, rota).toContain(nomes[2]);
      expect(links).toEqual(["/", "/programs", `/programs?categoria=${p.categoryFilter}`, rota]);
      expect(caminhoDe(rota, p).nomes).toEqual(nomes.slice(0, 4));
      for (const nome of nomes) expect(nome).not.toMatch(/^(home|programs?|enroll|\d+)$/i);
    }
  });

  it("a lista, ou um programa que não foi encontrado, mostra só Início e Programas", () => {
    for (const rota of ["/programs", "/program/web/99999/enroll"]) expect(caminhoDe(rota).nomes).toEqual(["Início", "Programas"]);
  });

  it("a barra tem o mesmo espaço dos dois lados", () => {
    expect(caminhoDe("/programs").html).toContain('</a><span aria-hidden="true" class="mx-2">/</span><wbr/>');
  });
});

/* Fim de nomesDoCaminho.test.jsx */
