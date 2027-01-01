/* caminhoInteiro.test.jsx: o caminho aparece inteiro a partir de 640 px e, no celular, vira um link de voltar (learn-tech#264).
 *
 * Renderiza no servidor (sem jsdom), e por isso não mede largura: confere as classes, os links e os nomes.
 * A medida foi feita no navegador, no PR. */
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
const classes = (trecho) => trecho.match(/class="([^"]*)"/)[1].split(" ");
/* Separa o que aparece abaixo de 640 px (o link de voltar) do que aparece a partir daí (o caminho). */
const partes = (pagina) => {
  const [, nav, voltar, caminho] = pagina.match(/^(<nav [^>]*>)(<a [\s\S]*?<\/a>)(<div [\s\S]*<\/div>)<\/nav>$/);
  return { nav, voltar, caminho };
};
const ESTUDAR = "/program/marketing-crm/1105/enroll";

describe("caminho de navegação em cada largura (learn-tech#264)", () => {
  it("é uma navegação com nome, e só uma das duas formas aparece por vez", () => {
    const { nav, voltar, caminho } = partes(render(ESTUDAR));
    expect(nav).toContain('aria-label="Caminho"');
    expect(classes(voltar)).toContain("sm:hidden");
    expect(classes(voltar)).not.toContain("hidden");
    expect(classes(caminho)).toEqual(["hidden", "sm:block"]);
  });

  it.each([
    ["/programs", "/", "Início"],
    ["/program/marketing-crm/1105", "/programs?categoria=marketing-crm", "Marketing e CRM"],
    [ESTUDAR, "/program/marketing-crm/1105", "Voltar ao programa"],
  ])("no celular, %s tem um link só, para %s, com área de toque de 44 px", (rota, destino, nome) => {
    const { voltar } = partes(render(rota));
    expect(voltar).toContain(`href="${destino}"`);
    expect(voltar.replace(/<[^>]+>/g, "")).toBe(nome);
    expect(voltar).toMatch(/<svg [^>]*aria-hidden="true"/);
    expect(classes(voltar)).toContain("min-h-11");
  });

  it("a partir de 640 px, quebra em linhas quando não cabe, sem cortar", () => {
    const { nav, caminho } = partes(render(ESTUDAR));
    expect(classes(nav)).toContain("break-words");
    expect(nav + caminho).not.toMatch(/\bflex\b|truncate|text-ellipsis|overflow-hidden|whitespace-nowrap|line-clamp/);
  });

  it("mostra todas as partes, na ordem, com a barra junto do link e a página atual marcada", () => {
    const { caminho } = partes(render(ESTUDAR));
    const pares = [...caminho.matchAll(/<a [^>]*>([^<]+)<\/a><span aria-hidden="true" class="mx-2">\/<\/span><wbr\/>/g)].map((m) => m[1]);
    expect(pares).toEqual(["Início", "Programas", "Marketing e CRM", PROGRAMA.title]);
    expect(caminho.match(/>\/</g)).toHaveLength(pares.length);
    expect(caminho).toMatch(/<span aria-current="page"[^>]*>Estudar<\/span><\/div>$/);
    expect(caminho.match(/aria-current/g)).toHaveLength(1);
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
