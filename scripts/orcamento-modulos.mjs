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
  if (lista.length === 0) return ["  nenhum módulo cresceu 100 B ou mais em relação à base (a diferença está espalhada)"];
  return lista.map((m) =>
    m.novo ? `  + ${m.modulo}: entrou na entrada (${m.depois} B)` : `  ↑ ${m.modulo}: ${m.antes} → ${m.depois} B (+${m.depois - m.antes})`,
  );
}

/* Fim de orcamento-modulos.mjs */
