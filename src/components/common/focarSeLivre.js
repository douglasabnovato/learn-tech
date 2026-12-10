/* focarSeLivre.js: uma tela que aparece sozinha (a "Algo não carregou" do LimiteDeErro) põe o foco no próprio h1, como o
   NotFound, para o leitor de tela ler o título e a pessoa seguir pelo Tab até o "Recarregar" (R19 de UX/UI do #207).
   Na 1ª carga, o FocoNaTroca não move o foco; numa troca de rota, ele cuida do resto.
   - O foco só vai para o h1 se estiver livre (no body ou em lugar nenhum): o Tab da pessoa vale mais. É a mesma regra
     do focoDaPessoa (tituloDaRota.js), repetida aqui de propósito: aquele módulo vai no pedaço do FocoNaTroca, e
     importá-lo daqui o puxaria inteiro para a entrada (+0,6 kB).
   - Sem DOM próprio, para o teste rodar no node. */
export function focarSeLivre(titulo, doc = globalThis.document) {
  if (!titulo || !doc) return false;
  const atual = doc.activeElement;
  if (atual && atual !== doc.body) return false;
  titulo.focus({ preventScroll: true });
  return true;
}

/* Fim de focarSeLivre.js */
