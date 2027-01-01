/* busca.js — busca do catálogo de /programs: sem acento e sem diferença de maiúsculas. */

import { nomeDaCategoria } from "./nomeDaCategoria";

/** Tira acentos e caixa: "Lógica" e "LOGICA" viram "logica". */
export const normalizar = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Filtra pelo termo (título ou categoria) e pela categoria ("all" ou vazio = todas). */
export const filtrarProgramas = (programas, termo, categoria) => {
  const busca = normalizar(termo);
  return programas.filter((programa) => {
    const casaTexto =
      !busca ||
      normalizar(programa.title).includes(busca) ||
      [programa.category, nomeDaCategoria(programa)].some((nome) => normalizar(nome).includes(busca));
    const casaCategoria = !categoria || categoria === "all" || programa.categoryFilter === categoria;
    return casaTexto && casaCategoria;
  });
};

/** Monta a query string do recorte (`?categoria=&q=`), sem parâmetros vazios. */
export const recorteParaQuery = (categoria, termo) => {
  const params = new URLSearchParams();
  if (categoria && categoria !== "all") params.set("categoria", categoria);
  if (termo) params.set("q", termo);
  const query = params.toString();
  return query ? `?${query}` : "";
};

/* Texto do status da lista de programas (a região viva, learn-tech#175): a palavra é a da página ("programas"); com 0,
   diz também a saída, porque o botão "Limpar busca e filtro" aparece na lista, que não é anunciada. */
export const LIMPAR_BUSCA = "Limpar busca e filtro";
/* A contagem curta, a que aparece na pílula ("0 programas" também, para a pílula não virar um bloco de 3 linhas a 360 px). */
export function contagemProgramas(total) {
  return `${total} ${total === 1 ? "programa" : "programas"}`;
}
/* Com busca ou filtro, diz quantos de quantos ("Mostrando 6 de 49 programas", learn-tech#11); sem recorte, só o total. */
export function textoStatusProgramas(total, deTodos = total) {
  if (total === 0) return `Nenhum programa com esta busca e filtro. Use ${LIMPAR_BUSCA}`;
  if (total < deTodos) return `Mostrando ${total} de ${contagemProgramas(deTodos)}`;
  return contagemProgramas(total);
}

/* A lista abre com 4 cards, um de cada nível, e cada "Ver mais" traz outros 6 (regra da learn-tech#11). */
export const ABERTURA = 4;
export const POR_CLIQUE = 6;

/* Os quatro níveis da escola, como o catálogo os escreve: básico, fundamental, intermediário e avançado (learn-tech#11). */
export const NIVEIS_DA_ABERTURA = ["Iniciante", "Iniciante/Intermediário", "Intermediário", "Avançado"];

/** A lista completa abre com o primeiro programa de cada nível; os outros seguem na ordem de sempre. */
export function abrirPelosNiveis(programas) {
  const abertura = NIVEIS_DA_ABERTURA.map((nivel) => programas.find((p) => p.level === nivel)).filter(Boolean);
  return [...abertura, ...programas.filter((p) => !abertura.includes(p))];
}
