/* capaComTitulo.test.jsx: no cartão de artigo, o título aparece uma vez só, também quando a arte da capa já o traz. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import artigos from "../../constants/blogData";
import { BlogCard } from "./BlogCard";
import { capaComTitulo } from "./capaComTitulo";

/* As capas da pasta do blog, olhadas uma a uma em 02/01/2027. Capa nova: abra a imagem e ponha o nome na lista certa. Se ela
   não traz o título, o nome entra também em SEM_TITULO, no capaComTitulo.js. */
const TRAZEM_O_TITULO = [
  "atleticas-universitarias-esporte-e-universidade",
  "bastidores-de-um-hackathon-de-comunidade",
  "benchmarking-de-ux-como-analisar-um-app",
  "bolsas-universidade-como-ler-edital",
  "cashback-e-ltv-no-varejo-quando-o-desconto-paga-a-recompra",
  "como-ler-uma-vaga",
  "comunicacao-nao-verbal-entrevistas",
  "copy-e-ux-writing-para-devs",
  "criatividade-e-geracao-de-ideias-para-devs",
  "cultura-de-empresa-tech",
  "deep-tech-do-laboratorio-ao-produto",
  "do-problema-ao-pitch-canvas-em-ideathon",
  "editais-de-fomento-a-inovacao-como-ler-e-onde-encontrar",
  "encarte-digital-e-tabloide-por-praca",
  "escolher-formacao-dev",
  "financas-primeiro-salario-tech",
  "gestao-de-growth-em-ciclos-semanais",
  "hack-dev-rotina-e-trilha-para-a-primeira-vaga-capa", // arte nova, ainda não publicada: traz "Artigo", que bateria na etiqueta
  "levantamento-de-requisitos-site-institucional",
  "lgpd-nas-comunicacoes-de-crm",
  "lgpd-seus-dados-ao-se-candidatar",
  "marketing-com-clubes-de-futebol-no-varejo",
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
const NAO_TRAZEM = ["hack-dev-rotina-e-trilha-para-a-primeira-vaga"];

const daPasta = artigos.filter((a) => a.img.includes("/media/learn-tech/blog/"));
const nome = (a) => a.img.split("/").pop().replace(".webp", "");
const cartao = (artigo) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <BlogCard {...artigo} />
    </MemoryRouter>,
  );

describe("capa de artigo com o título na arte", () => {
  it("toda capa da pasta do blog já foi olhada e classificada", () => {
    expect(daPasta.length).toBeGreaterThan(30);
    const novas = daPasta.map(nome).filter((n) => !TRAZEM_O_TITULO.includes(n) && !NAO_TRAZEM.includes(n));
    expect(novas, "capas a olhar e classificar neste teste").toEqual([]);
  });

  it("a regra do site dá o mesmo resultado da lista, e foto de fora da pasta fica como está", () => {
    for (const artigo of artigos) expect(capaComTitulo(artigo.img), artigo.id).toBe(TRAZEM_O_TITULO.includes(nome(artigo)));
    expect(capaComTitulo(undefined)).toBe(false);
  });

  it("com o título na arte, o cartão mostra só o fundo azul; nos outros, a capa", () => {
    for (const artigo of artigos) {
      const html = cartao(artigo);
      const traz = TRAZEM_O_TITULO.includes(nome(artigo));
      expect(html.includes("<img"), artigo.id).toBe(!traz);
      expect(html.includes("from-[#0c1e36]"), artigo.id).toBe(traz);
    }
  });
});
