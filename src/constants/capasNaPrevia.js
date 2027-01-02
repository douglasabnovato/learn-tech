/* capasNaPrevia.js: as capas de artigo que vão para a prévia de um link (og:image), olhadas uma a uma em 02/01/2027.
   Cada uma é uma cópia em JPG de 1200 x 675, em public/previas, só para a prévia: nem toda rede aceita WebP. A página
   continua com a capa em WebP.
   Só entra capa do próprio site, sem pessoas e com o título inteiro na arte. Capa nova fica de fora até ser olhada, e o
   artigo usa a imagem geral do site. Se a arte de uma capa mudar, a cópia em JPG precisa ser refeita:
   `npm run conferir-capas` avisa (docs/COMO-EVOLUIR.md).
   Só o build lê este arquivo (src/pages/cascas.jsx). */
export const PASTA = "https://learntech-content.douglasabnovato.workers.dev/media/learn-tech/blog/";

export const CAPAS_NA_PREVIA = [
  "bastidores-de-um-hackathon-de-comunidade",
  "benchmarking-de-ux-como-analisar-um-app",
  "bolsas-universidade-como-ler-edital",
  "cashback-e-ltv-no-varejo-quando-o-desconto-paga-a-recompra",
  "como-ler-uma-vaga",
  "comunicacao-nao-verbal-entrevistas",
  "copy-e-ux-writing-para-devs",
  "criatividade-e-geracao-de-ideias-para-devs",
  "cultura-de-empresa-tech",
  "do-problema-ao-pitch-canvas-em-ideathon",
  "editais-de-fomento-a-inovacao-como-ler-e-onde-encontrar",
  "encarte-digital-e-tabloide-por-praca",
  "escolher-formacao-dev",
  "financas-primeiro-salario-tech",
  "levantamento-de-requisitos-site-institucional",
  "lgpd-seus-dados-ao-se-candidatar",
  "marketing-digital-para-arquitetura-e-design",
  "okrs-e-report-executivo-de-growth",
  "perfil-encontravel-linkedin",
  "personas-e-estudo-de-mercado-na-pratica",
  "pilulas-de-html-e-css",
  "processo-seletivo-como-se-preparar",
  "programa-de-relacionamento-com-especificadores-no-varejo",
  "proposta-freelancer-escopo-prazo-preco",
  "testes-tecnicos-online",
  "transicao-de-carreira-para-tecnologia",
];

/* A capa do artigo (img) vira o caminho da cópia em JPG; fora da lista, undefined. */
export const capaNaPrevia = (img) => {
  const nome = typeof img === "string" && img.startsWith(PASTA) ? img.slice(PASTA.length).replace(/\.webp$/, "") : "";
  return CAPAS_NA_PREVIA.includes(nome) ? `/previas/${nome}.jpg` : undefined;
};
