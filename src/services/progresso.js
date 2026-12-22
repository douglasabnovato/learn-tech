/* progresso.js: o progresso do estudo neste navegador, sem conta (learn-tech#129).
   - `progresso:<id>`: { concluido, ativo, passos } de um programa. `concluido` é o índice do último módulo concluído
     (-1 = nenhum), `ativo` é o módulo aberto, e `passos` guarda os passos marcados por id de módulo;
   - `progresso:ultimo`: { id } do último programa aberto, para o "Continue estudando" da home.
   Nada disso sai do navegador. */
import { gravar, ler, remover } from "./armazenamento";

const CHAVE_ULTIMO = "progresso:ultimo";
const chaveDo = (id) => `progresso:${id}`;

export const PROGRESSO_VAZIO = Object.freeze({ concluido: -1, ativo: 0, passos: Object.freeze({}) });

const inteiroDesde = (valor, minimo, padrao) => (Number.isInteger(valor) && valor >= minimo ? valor : padrao);

/* Campo por campo: um campo estragado volta ao padrão sem levar os outros. */
export function lerProgresso(id) {
  const bruto = ler(chaveDo(id), {});
  const passos = bruto.passos && typeof bruto.passos === "object" && !Array.isArray(bruto.passos) ? bruto.passos : {};
  return {
    concluido: inteiroDesde(bruto.concluido, -1, -1),
    ativo: inteiroDesde(bruto.ativo, 0, 0),
    passos: Object.fromEntries(Object.entries(passos).filter(([, feitos]) => Array.isArray(feitos))),
  };
}

export const gravarProgresso = (id, progresso) => gravar(chaveDo(id), progresso);
/* Avisa quando outra aba muda o progresso deste programa (o evento storage não dispara na aba que gravou). Sem isso, a
   última aba a gravar apagava o que a outra marcou (R19 da QA no #237). key null = a outra aba limpou tudo. */
export function aoMudarEmOutraAba(id, avisar) {
  const ouvir = ({ key }) => {
    if (key === null || key === chaveDo(id)) avisar(lerProgresso(id));
  };
  window.addEventListener("storage", ouvir);
  return () => window.removeEventListener("storage", ouvir);
}

export const limparProgresso = (id) => remover(chaveDo(id));

/* O programa pode ter perdido módulos desde a última visita: os índices ficam dentro da lista de hoje. */
export function ajustarAosModulos(progresso, total) {
  const ultimo = Math.max(total - 1, 0);
  return { ...progresso, concluido: Math.min(progresso.concluido, total - 1), ativo: Math.min(progresso.ativo, ultimo) };
}

/* Concluir um módulo nunca diminui o progresso, e abre o próximo (o último continua aberto). */
export function concluirModulo(progresso, indice, total) {
  return ajustarAosModulos({ ...progresso, concluido: Math.max(progresso.concluido, indice), ativo: indice + 1 }, total);
}

export function alternarPasso(progresso, modulo, numero) {
  const antes = progresso.passos[modulo] ?? [];
  const depois = antes.includes(numero) ? antes.filter((n) => n !== numero) : [...antes, numero];
  return { ...progresso, passos: { ...progresso.passos, [modulo]: depois } };
}

export const temProgresso = ({ concluido, ativo, passos }) =>
  concluido >= 0 || ativo > 0 || Object.values(passos).some((feitos) => feitos.length > 0);

export const porcentagem = (concluido, total) => (total > 0 ? Math.round(((Math.min(concluido, total - 1) + 1) / total) * 100) : 0);

export const gravarUltimoPrograma = (id) => gravar(CHAVE_ULTIMO, { id });
export const lerUltimoPrograma = () => ler(CHAVE_ULTIMO, {}).id ?? null;

/* Fim de progresso.js */
