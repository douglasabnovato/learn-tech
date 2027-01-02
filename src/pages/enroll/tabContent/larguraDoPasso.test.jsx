/* larguraDoPasso.test.jsx: código, caminho de arquivo e endereço longo cabem na tela do celular (learn-tech#260).
 *
 * Renderiza no servidor (sem jsdom), como o Quiz.test, e por isso não mede largura: confere a cadeia que faz o texto
 * quebrar. O break-words só age se nenhuma caixa em volta tiver a largura mínima da maior palavra. Um item de flex sem
 * min-w-0 e um grid sem grid-cols-1 têm essa largura mínima, e um só deles traz a rolagem lateral de volta.
 * O texto solto dentro de um flex também não encolhe, e nele o min-w-0 não resolve: a caixa do texto não pode ser flex.
 * Não cobre: whitespace-nowrap, largura fixa (w-[480px]), min-w-max e inline-flex. Esses só aparecem no navegador.
 * A medida foi feita no navegador, no PR: 49 programas, a 320, 360 e 375 px. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CategoriesAll } from "../../home/category/CategoriesAll";
import { MemoryRouter } from "react-router-dom";
import { ModuleRenderer } from "./ModuleRenderer";

const LONGO = "src/modulos/{catalogo,pedidos,notificacoes}/" + "a".repeat(60);
const MODULO = {
  title: "TITULO" + LONGO,
  shortDescription: "RESUMO" + LONGO,
  introductionText: "INTRO" + LONGO,
  sections: [
    {
      title: "SECAO" + LONGO,
      subsections: [{ number: 1, title: "PASSO" + LONGO, guidance: "ORIENTACAO" + LONGO, code: "CODIGO" + LONGO, tips: ["DICA" + LONGO] }],
    },
  ],
  highlightsTitle: "Destaques",
  highlights: [{ icon: "bolt", title: "DESTAQUE" + LONGO, text: "TEXTO" + LONGO }],
  closingText: "FECHO" + LONGO,
  ctaTitle: "CHAMADA" + LONGO,
  ctaText: "CONVITE" + LONGO,
  nextButtonText: "Seguir",
};

/* As classes das caixas em volta de um texto, de fora para dentro. */
function caixas(html, texto) {
  const pilha = [];
  for (const [tag, fecha, nome, resto] of html.slice(0, html.indexOf(texto)).matchAll(/<(\/?)(\w+)((?:"[^"]*"|[^>"])*)>/g)) {
    if (fecha) pilha.pop();
    else if (!tag.endsWith("/>") && !["img", "input", "br"].includes(nome))
      pilha.push((resto.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/));
  }
  return pilha;
}

/* O que impede o texto de quebrar: nenhuma caixa com break-words, ou uma caixa que não encolhe. */
function travas(html, texto) {
  const cadeia = caixas(html, texto);
  const achadas = cadeia.some((c) => c.includes("break-words")) ? [] : ["sem break-words"];
  if (cadeia.at(-1)?.includes("flex")) achadas.push(`texto solto em flex: ${cadeia.at(-1).join(" ")}`);
  cadeia.forEach((c, i) => {
    const filho = cadeia[i + 1];
    if (c.includes("grid") && !c.includes("grid-cols-1")) achadas.push(`grid sem grid-cols-1: ${c.join(" ")}`);
    if (c.includes("flex") && filho && !filho.includes("min-w-0") && !filho.includes("w-full")) {
      achadas.push(`item de flex sem min-w-0: ${filho.join(" ")}`);
    }
    if (c.includes("flex-col") && c.includes("items-center") && filho && !filho.includes("max-w-full") && !filho.includes("w-full")) {
      achadas.push(`item centralizado sem max-w-full: ${filho.join(" ")}`);
    }
  });
  return achadas;
}

describe("texto longo no celular (learn-tech#260)", () => {
  const html = renderToStaticMarkup(<ModuleRenderer modulo={MODULO} ordem={1} onComplete={() => {}} />);

  it.each([
    "TITULO",
    "RESUMO",
    "INTRO",
    "SECAO",
    "PASSO",
    "ORIENTACAO",
    "CODIGO",
    "DICA",
    "DESTAQUE",
    "TEXTO",
    "FECHO",
    "CHAMADA",
    "CONVITE",
  ])("%s quebra na largura da tela, em qualquer programa", (campo) => {
    expect(html).toContain(campo + LONGO.slice(0, 10));
    expect(travas(html, campo + LONGO.slice(0, 10))).toEqual([]);
  });

  it("a contagem de passos desce de linha quando não cabe ao lado da barra (letra a 200%)", () => {
    expect(html).toContain("0 de 1 passos");
    const linha = caixas(html, "0 de 1 passos").at(-2);
    expect(linha).toEqual(expect.arrayContaining(["max-w-full", "flex-wrap"]));
  });

  it("o título de uma área, em /category, quebra ao lado do ícone", () => {
    const pagina = renderToStaticMarkup(
      <MemoryRouter>
        <CategoriesAll />
      </MemoryRouter>,
    );
    /* O nome aparece no índice do topo e no título da área: os dois têm de quebrar. */
    const semIndice = pagina.replace(/<nav.*?<\/nav>/s, "");
    for (const trecho of [pagina, semIndice]) {
      expect(trecho).toContain("Comportamentais e Método");
      expect(travas(trecho, "Comportamentais e Método")).toEqual([]);
    }
  });
});

/* Fim de larguraDoPasso.test.jsx */
