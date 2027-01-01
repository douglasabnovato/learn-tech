/* ConteudoIndisponivel.test.jsx: o aviso da reserva honesta (learn-tech#128).
 *
 * Renderiza no servidor (react-dom/server, sem jsdom). Guarda as duas formas do aviso: a página inteira, com h1 e noindex,
 * e a caixa compacta do Detail, com h2 e sem mexer no <head>. O clique em "Tentar de novo" pede DOM e fica para o jsdom.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ConteudoIndisponivel } from "./ConteudoIndisponivel";

const render = (props) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={["/program/web/999"]}>
      <ConteudoIndisponivel {...props} />
    </MemoryRouter>,
  );

describe("ConteudoIndisponivel", () => {
  it("na página inteira, tem um h1 só, role=status e pede para não indexar", () => {
    const html = render({});
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).not.toContain("<h2");
    expect(html).toContain('role="status"');
    expect(html).toMatch(/<meta name="robots" content="noindex[^"]*"/);
    expect(html).not.toContain('rel="canonical"');
  });

  it("com a letra grande, a palavra cabe na tela e o título não fica embaixo do cabeçalho fixo", () => {
    const html = render({});
    const caixa = html.match(/<div class="([^"]*)" role="status"/)[1].split(" ");
    expect(caixa).toEqual(expect.arrayContaining(["py-cabecalho", "max-[16em]:px-2", "max-[16em]:wrap-anywhere"]));
    expect(html).toMatch(/<h1 class="[^"]*max-\[16em\]:text-2xl/);
  });

  it("compacto, usa h2 e não mexe no título nem no robots da página", () => {
    const html = render({ compacto: true });
    expect(html).not.toContain("<h1");
    expect(html.match(/<h2/g)).toHaveLength(1);
    expect(html).not.toContain("<title");
    expect(html).not.toContain('name="robots"');
  });

  it("sem onTentarDeNovo, não mostra o botão; o link para os programas fica sempre", () => {
    const html = render({});
    expect(html).not.toContain("Tentar de novo");
    expect(html).toContain('href="/programs"');
    expect(html).toContain("Ver todos os programas");
  });

  it("com onTentarDeNovo, mostra o botão do tipo button, antes do link", () => {
    const html = render({ onTentarDeNovo: () => {} });
    expect(html).toMatch(/<button type="button"[^>]*>Tentar de novo<\/button>/);
    expect(html.indexOf("Tentar de novo")).toBeLessThan(html.indexOf("Ver todos os programas"));
  });

  it("botão e link têm alvo de 44 px (h-11) e anel de foco visível", () => {
    const html = render({ onTentarDeNovo: () => {}, compacto: true });
    const alvos = [...html.matchAll(/<(?:button|a)\b[^>]*class="([^"]*)"/g)].map(([, c]) => c);
    expect(alvos).toHaveLength(2);
    for (const c of alvos) {
      expect(c).toContain("h-11");
      expect(c).toContain("focus-visible:ring-2");
    }
  });
});
