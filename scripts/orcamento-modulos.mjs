/* orcamento-modulos.mjs: diz quais módulos da entrada cresceram em relação à base (learn-tech#152).
   Os tamanhos são o renderedLength do Rollup (depois do tree-shaking e antes do terser), gravados pelo plugin
   composicao-da-entrada do vite.config.js em relatorios/orcamento/entrada.json. A base fica em
   scripts/orcamento-entrada-base.json; npm run orcamento -- --gravar-base troca a base pela composição atual. */

const MINIMO_BYTES = 100;

/* Os módulos que cresceram pelo menos MINIMO_BYTES, ou que entraram na entrada, do maior aumento para o menor. */
export function cresceram(atual, base, minimo = MINIMO_BYTES) {
  return Object.entries(atual ?? {})
    .map(([modulo, tamanho]) => ({ modulo, antes: base?.[modulo] ?? 0, depois: tamanho, novo: !(modulo in (base ?? {})) }))
    .filter((m) => m.depois - m.antes >= minimo)
    .sort((a, b) => b.depois - b.antes - (a.depois - a.antes));
}

/* Uma linha por módulo, para o log da CI. */
export function descrever(lista) {
  if (lista.length === 0) return ["  igual à base: nenhum módulo cresceu 100 B ou mais"];
  return lista.map((m) =>
    m.novo ? `  + ${m.modulo}: entrou na entrada (${m.depois} B)` : `  ↑ ${m.modulo}: ${m.antes} → ${m.depois} B (+${m.depois - m.antes})`,
  );
}

/* A composição tem de ser do mesmo build do dist/: o "arquivo" dela é o chunk de entrada do dist/index.html.
   Sem isso, o "o que cresceu" some calado (sev 1 da R19 do Esp QA do #209): foi o que aconteceu quando o build SSR da
   casca gravou por cima o entrada.json (#207). Devolve os módulos, ou o erro que faz o orçamento falhar. */
export function conferirComposicao(composicao, entrada) {
  if (!composicao) return { erro: "sem relatorios/orcamento/entrada.json (rode npm run build antes)" };
  if (`/${composicao.arquivo}` !== entrada) {
    return {
      erro:
        `relatorios/orcamento/entrada.json descreve ${composicao.arquivo}, e a entrada do dist/ é ${entrada.replace(/^\//, "")}: ` +
        "outro build gravou por cima (um build SSR com o vite.config.js? veja o apply do plugin composicao-da-entrada)",
    };
  }
  if (!composicao.modulos || Object.keys(composicao.modulos).length === 0) {
    return { erro: "relatorios/orcamento/entrada.json sem módulos" };
  }
  return { modulos: composicao.modulos };
}

/* Fim de orcamento-modulos.mjs */
