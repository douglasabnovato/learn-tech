/* nomeDaCategoria.js: o nome da categoria na tela é o do card da Home. O catálogo guarda dois nomes diferentes, e mudar o
   dado mudaria o filtro e a API: aqui só muda o texto mostrado. O teste compara com a cópia das categorias. */
const NOME_NA_TELA = { "data-base": "Banco de Dados", ia: "Inteligência Artificial" };

export const nomeDaCategoria = ({ category, categoryFilter }) => NOME_NA_TELA[categoryFilter] ?? category;

/* Fim de nomeDaCategoria.js */
