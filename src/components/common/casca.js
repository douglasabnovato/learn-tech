/* casca.js: tira do DOM a casca da home (#casca-home, scripts/casca-home.mjs, learn-tech#199).
   Quem chama: o Hero, ao montar, e o LimiteDeErro de página, no erro. Sem a 2ª chamada, se o pedaço da home não
   baixasse, a casca ficava para sempre por cima do "Recarregar", com o #root escondido (R19 do Esp QA do #207).
   Devolve true se havia casca. */
export function tirarCasca(doc = globalThis.document) {
  const casca = doc?.getElementById?.("casca-home");
  if (!casca) return false;
  casca.remove();
  return true;
}
