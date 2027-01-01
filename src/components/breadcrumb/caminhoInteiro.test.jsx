/* caminhoInteiro.test.jsx: o caminho de navegação aparece inteiro no celular (learn-tech#264).
 *
 * Renderiza no servidor (sem jsdom), e por isso não mede largura: confere que o caminho pode quebrar em linhas e que
 * cada barra fica na mesma caixa que o seu link. A medida foi feita no navegador, no PR: 49 cursos, a 320, 360 e 375 px. */
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CATALOGO_LOCAL } from "../../services/conteudo";
import { Breadcrumb } from "./Breadcrumb";

const PROGRAMA = CATALOGO_LOCAL.find((p) => p.id === 1105);
const render = (rota, program = rota.startsWith("/program/") ? PROGRAMA : undefined) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[rota]}>
      <Breadcrumb program={program} />
    </MemoryRouter>,
  );
const classesDe = (pagina) => pagina.match(/^<div class="([^"]*)"/)[1].split(" ");
const html = render("/program/marketing-crm/1105/enroll");

describe("caminho de navegação no celular (learn-tech#264)", () => {
  it("quebra em linhas quando não cabe, sem cortar nem esconder", () => {
    expect(classesDe(html)).toContain("break-words");
    expect(html).not.toMatch(/\bflex\b|truncate|text-ellipsis|overflow-hidden|whitespace-nowrap|line-clamp|\bhidden\b/);
  });

  it("mostra todas as partes, na ordem, e a barra fica junto do link", () => {
    const pares = [...html.matchAll(/<a [^>]*>([^<]+)<\/a><span class="mx-2">\/<\/span><wbr\/>/g)].map((m) => m[1]);
    expect(pares).toEqual(["Início", "Programas", "Marketing e CRM", PROGRAMA.title]);
    expect(html.match(/>\/</g)).toHaveLength(pares.length);
    expect(html).toMatch(/<span [^>]*>Estudar<\/span><\/div>$/);
  });

  it("o programa reserva duas linhas no celular, para a troca de fonte não empurrar a página; a lista, não", () => {
    for (const rota of ["/program/marketing-crm/1105", "/program/marketing-crm/1105/enroll"]) {
      expect(classesDe(render(rota))).toContain("max-sm:min-h-12");
    }
    expect(classesDe(render("/programs"))).not.toContain("max-sm:min-h-12");
  });

  it("enquanto a Inter não chega, o texto sai na fonte de reserva com a largura dela, em todos os pesos", () => {
    const css = fs.readFileSync("src/index.css", "utf8");
    expect(css).toMatch(/font-family: "Inter Variable", "Inter", "Inter reserva", system-ui/);
    const faces = css
      .split("@font-face")
      .slice(1)
      .filter((f) => f.includes('"Inter reserva"'));
    expect(faces.map((f) => f.match(/font-weight: ([\d ]+);/)[1])).toEqual(["100 500", "600", "700 900"]);
    for (const f of faces) {
      expect(f).toMatch(/src: local\([\s\S]*size-adjust: [\d.]+%/);
      // Sem o unicode-range, a seta das aulas (U+2192), que a Inter do site não tem, mudaria de fonte e de largura.
      expect(f).toMatch(/unicode-range: U\+0000-00FF/);
      expect(f).not.toMatch(/U\+21/);
    }
  });
});

/* Fim de caminhoInteiro.test.jsx */
