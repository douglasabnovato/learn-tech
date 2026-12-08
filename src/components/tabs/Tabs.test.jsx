/* Tabs.test.jsx: o padrão de abas do WAI-ARIA que o Tabs promete (learn-tech#128).
 *
 * Renderiza no servidor (react-dom/server, sem jsdom), como o Programs.test e o LimiteDeErro.test. Aqui fica guardado o
 * que sai no HTML: papéis, aria-selected, quem entra no Tab, painéis escondidos e o índice preso dentro da lista. As setas
 * (Home, End e o foco) pedem DOM e ficam para quando o jsdom entrar no projeto.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Tabs } from "./Tabs";

const ABAS = [
  { id: "m1", title: "Módulo 1", content: <p>aula 1</p> },
  { id: "m2", title: "Módulo 2", content: <p>aula 2</p> },
  { id: "m3", title: "Módulo 3", content: <p>aula 3</p> },
];

/* Cada aba e cada painel, na ordem do HTML, com os atributos que importam. */
function ler(html) {
  const abas = [...html.matchAll(/<button\b([^>]*)>([^<]*)<\/button>/g)].map(([, a, texto]) => ({
    texto,
    id: a.match(/\bid="([^"]*)"/)?.[1],
    selecionada: a.match(/aria-selected="([^"]*)"/)?.[1],
    controla: a.match(/aria-controls="([^"]*)"/)?.[1],
    tabindex: a.match(/tabindex="([^"]*)"/i)?.[1],
    papel: a.match(/role="([^"]*)"/)?.[1],
    classe: a.match(/class="([^"]*)"/)?.[1] ?? "",
  }));
  const paineis = [...html.matchAll(/<div\b([^>]*role="tabpanel"[^>]*)>/g)].map(([, a]) => ({
    id: a.match(/\bid="([^"]*)"/)?.[1],
    rotulo: a.match(/aria-labelledby="([^"]*)"/)?.[1],
    escondido: /\bhidden=""/.test(a),
  }));
  return { abas, paineis };
}

describe("Tabs", () => {
  it("sem abas, não renderiza nada", () => {
    expect(renderToStaticMarkup(<Tabs tabs={[]} />)).toBe("");
  });

  it("tem um tablist com rótulo e um tab por item, na ordem", () => {
    const html = renderToStaticMarkup(<Tabs tabs={ABAS} />);
    expect(html.match(/role="tablist"/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Módulos do programa"');
    const { abas } = ler(html);
    expect(abas.map((a) => a.texto)).toEqual(["Módulo 1", "Módulo 2", "Módulo 3"]);
    expect(abas.every((a) => a.papel === "tab")).toBe(true);
  });

  it("sozinho, começa na primeira aba: só ela fica selecionada e entra no Tab", () => {
    const { abas } = ler(renderToStaticMarkup(<Tabs tabs={ABAS} />));
    expect(abas.map((a) => a.selecionada)).toEqual(["true", "false", "false"]);
    expect(abas.map((a) => a.tabindex)).toEqual(["0", "-1", "-1"]);
  });

  it("controlado, segue o activeIndex", () => {
    const { abas, paineis } = ler(renderToStaticMarkup(<Tabs tabs={ABAS} activeIndex={1} onChange={() => {}} />));
    expect(abas.map((a) => a.selecionada)).toEqual(["false", "true", "false"]);
    expect(paineis.map((p) => p.escondido)).toEqual([true, false, true]);
  });

  it("prende o índice dentro da lista (ex.: avançar depois do último módulo, ou negativo)", () => {
    const depois = ler(renderToStaticMarkup(<Tabs tabs={ABAS} activeIndex={7} />));
    expect(depois.abas.map((a) => a.selecionada)).toEqual(["false", "false", "true"]);
    const antes = ler(renderToStaticMarkup(<Tabs tabs={ABAS} activeIndex={-2} />));
    expect(antes.abas.map((a) => a.selecionada)).toEqual(["true", "false", "false"]);
  });

  it("cada aba aponta para o seu painel, e cada painel volta para a sua aba", () => {
    const { abas, paineis } = ler(renderToStaticMarkup(<Tabs tabs={ABAS} activeIndex={0} />));
    expect(paineis).toHaveLength(ABAS.length);
    abas.forEach((aba, i) => {
      expect(aba.controla).toBe(paineis[i].id);
      expect(paineis[i].rotulo).toBe(aba.id);
    });
    expect(new Set([...abas.map((a) => a.id), ...paineis.map((p) => p.id)]).size).toBe(ABAS.length * 2);
  });

  it("os painéis escondidos continuam no HTML, e só o ativo aparece", () => {
    const html = renderToStaticMarkup(<Tabs tabs={ABAS} activeIndex={2} />);
    expect(html).toContain("aula 1");
    expect(ler(html).paineis.map((p) => p.escondido)).toEqual([true, true, false]);
  });

  it("toda aba tem alvo de 44 px (min-h-11) e anel de foco visível", () => {
    const { abas } = ler(renderToStaticMarkup(<Tabs tabs={ABAS} />));
    for (const aba of abas) {
      expect(aba.classe).toContain("min-h-11");
      expect(aba.classe).toContain("focus-visible:ring-2");
    }
  });
});
