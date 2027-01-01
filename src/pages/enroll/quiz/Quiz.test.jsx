/* Quiz.test.jsx: as opções do quiz são rádios de verdade, que o teclado e o leitor de tela alcançam (learn-tech#229).
 *
 * Renderiza no servidor (react-dom/server, sem jsdom), como o Tabs.test. Guarda o que sai no HTML:
 * - o rádio não usa `hidden` (display:none tira do Tab e da árvore de acessibilidade); usa `sr-only`, que só tira da vista;
 * - o label mostra o foco do rádio (`peer-focus-visible:ring-*`), porque o rádio em si não aparece;
 * - as opções ficam num `radiogroup` com nome, ligado à pergunta por `aria-labelledby`.
 * O Tab, o Espaço e a medida do anel (5,51:1 contra o fundo do quiz) foram conferidos no navegador, no PR.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Quiz } from "./Quiz";

const PERGUNTAS = [
  {
    question: "Qual é a cor do céu num dia limpo?",
    options: [
      { text: "Azul", isCorrect: true },
      { text: "Verde", isCorrect: false },
      { text: "Roxo", isCorrect: false },
    ],
  },
];

function ler(html) {
  const radios = [...html.matchAll(/<input\b([^>]*)>/g)]
    .map(([, a]) => a)
    .filter((a) => /type="radio"/.test(a))
    .map((a) => ({
      id: a.match(/\bid="([^"]*)"/)?.[1],
      classe: a.match(/class="([^"]*)"/)?.[1] ?? "",
      tabindex: a.match(/tabindex="([^"]*)"/i)?.[1],
    }));
  const labels = [...html.matchAll(/<label\b([^>]*)>/g)].map(([, a]) => ({
    para: a.match(/\bfor="([^"]*)"/)?.[1],
    classe: a.match(/class="([^"]*)"/)?.[1] ?? "",
  }));
  const grupo = html.match(/<div\b([^>]*role="radiogroup"[^>]*)>/)?.[1];
  const rotulo = grupo?.match(/aria-labelledby="([^"]*)"/)?.[1];
  const titulo = rotulo
    ? html.match(new RegExp(`<h3\\b[^>]*id="${rotulo.replace(/[:]/g, "\\$&")}"[^>]*>([\\s\\S]*?)</h3>`))?.[1]
    : undefined;
  return { radios, labels, grupo, rotulo, titulo };
}

describe("Quiz: as opções pelo teclado e pelo leitor de tela", () => {
  const html = renderToStaticMarkup(<Quiz questions={PERGUNTAS} storageKey="quiz:teste" />);
  const { radios, labels, grupo, rotulo, titulo } = ler(html);

  it("renderiza 1 rádio por opção (guarda contra uma leitura vazia)", () => {
    expect(radios).toHaveLength(PERGUNTAS[0].options.length);
  });

  it.each(PERGUNTAS[0].options.map((o, i) => [o.text, i]))("o rádio de %s não usa hidden e fica sr-only", (_, i) => {
    const classes = radios[i].classe.split(/\s+/);
    expect(classes, `o rádio ${radios[i].id} tem "${radios[i].classe}"`).not.toContain("hidden");
    expect(classes).toContain("sr-only");
    // R19 da QA no #230: o rádio tem de entrar no Tab e ser o "peer" que o anel do label segue.
    expect(radios[i].tabindex, `o rádio ${radios[i].id} saiu do Tab`).not.toBe("-1");
    expect(classes, "sem peer, o peer-focus-visible do label não acende").toContain("peer");
  });

  it("cada label mostra o foco do seu rádio", () => {
    for (const r of radios) {
      const label = labels.find((l) => l.para === r.id);
      expect(label, `sem <label for="${r.id}">`).toBeDefined();
      expect(label.classe).toMatch(/\bpeer-focus-visible:ring-\d/);
      expect(label.classe).toMatch(/\bpeer-focus-visible:ring-(sky|indigo|blue|slate|neutral)-\d{3}\b/);
    }
  });

  it("as opções ficam num radiogroup com o nome da pergunta", () => {
    expect(grupo, "sem role=radiogroup").toBeDefined();
    expect(rotulo, "o radiogroup sem aria-labelledby").toBeTruthy();
    expect(titulo ?? "", "o aria-labelledby não aponta para a pergunta").toContain(PERGUNTAS[0].question);
  });
});

/* learn-tech#231: escolher não responde; quem responde é o botão "Responder". Aqui fica o
   que o HTML mostra; o clique, a espera e o foco no resultado estão no Quiz.tela.test. */
describe("Quiz: o botão Responder", () => {
  const html = renderToStaticMarkup(<Quiz questions={PERGUNTAS} storageKey="quiz:teste" />);

  it("sem escolha, o Responder aparece, fica no Tab e diz que não age (aria-disabled, não disabled)", () => {
    const botao = html.match(/<button\b([^>]*)>Responder<\/button>/)?.[1];
    expect(botao, "sem o botão Responder").toBeDefined();
    expect(botao).toMatch(/aria-disabled="true"/);
    expect(botao).not.toMatch(/\bdisabled=""/);
  });

  it("antes de responder, não há resultado na tela", () => {
    expect(html).not.toMatch(/Resposta (certa|errada)\./);
  });
});
