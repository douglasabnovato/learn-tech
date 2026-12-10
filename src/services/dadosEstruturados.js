/* dadosEstruturados.js — JSON-LD de artigos (Article) e programas (Course) para os buscadores (#131).
   Funções puras: recebem o item da API ou da cópia local e devolvem o objeto schema.org. */
import { SITE_URL } from "../components/common/Seo";
import { minutosDoPrograma } from "./trilhas";

const ORGANIZACAO = { "@type": "Organization", name: "learnTECH", url: SITE_URL };

/* Só endereço absoluto https entra como imagem; imagem empacotada pelo Vite vira absoluta com o SITE_URL. */
function imagemAbsoluta(src) {
  if (typeof src !== "string" || !src) return undefined;
  if (/^https:\/\//.test(src)) return src;
  if (src.startsWith("/")) return `${SITE_URL}${src}`;
  return undefined;
}

/* "10hr e 30min" -> "PT10H30M" (duração ISO 8601). Sem duração legível, fica de fora. */
export function duracaoIso(duracao) {
  const minutos = minutosDoPrograma(duracao);
  if (!minutos) return undefined;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

/* Tira os campos vazios, para o JSON-LD não levar "undefined". */
function semVazios(objeto) {
  return Object.fromEntries(Object.entries(objeto).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

/* "2026-02-30" tem formato de data, mas o dia não existe: o new Date o levaria para 2 de março (R19 do #205). */
function diaExiste(dia) {
  const partes = dia.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!partes) return false;
  const [, a, m, d] = partes.map(Number);
  const data = new Date(Date.UTC(a, m - 1, d));
  return data.getUTCFullYear() === a && data.getUTCMonth() === m - 1 && data.getUTCDate() === d;
}

/* Data só com o dia ("2026-10-28") vira data e hora com o fuso de Brasília, como o Rich Results Test pede (#131).
   Data e hora com fuso fica como veio; com hora e sem fuso, ganha o de Brasília; o resto fica de fora (R19 do #205). */
export function dataHoraIso(data) {
  if (typeof data !== "string" || !diaExiste(data.slice(0, 10))) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(data)) return `${data}T00:00:00-03:00`;
  const comHora = data.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?$/);
  if (!comHora) return undefined;
  return comHora[2] ? data : `${comHora[1]}-03:00`;
}

/* "2026-10-28" -> "28 de outubro de 2026", no fuso de Brasília. Sem fuso, o new Date lia meia-noite UTC e a tela
   mostrava 27 de outubro (R19 do #205). Data inválida fica de fora (null). */
export function dataPorExtenso(data) {
  const iso = dataHoraIso(data);
  if (!iso) return null;
  const instante = new Date(iso);
  if (Number.isNaN(instante.getTime())) return null;
  return instante.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

/* Artigo do blog: título até 110 caracteres, como pede o Google. Autor "Equipe ..." é organização. */
export function artigoJsonLd(post) {
  const url = `${SITE_URL}/blog/${post.id}`;
  const autor = post.author || "learnTECH";
  return semVazios({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: String(post.title ?? "").slice(0, 110),
    description: post.lead || post.excerpt,
    image: imagemAbsoluta(post.img),
    datePublished: dataHoraIso(post.publishedAt),
    dateModified: dataHoraIso(post.updatedAt || post.publishedAt),
    /* Autor organização ("Equipe ...") aponta para o site; pessoa fica sem url, porque a API não traz perfil. */
    author:
      /^equipe\b/i.test(autor) || autor === "learnTECH"
        ? { "@type": "Organization", name: autor, url: SITE_URL }
        : { "@type": "Person", name: autor },
    publisher: ORGANIZACAO,
    inLanguage: "pt-BR",
    mainEntityOfPage: url,
    url,
  });
}

/* Programa: Course com quem oferece, nível, tempo estimado e acesso livre. */
export function programaJsonLd(programa) {
  const url = `${SITE_URL}/program/${programa.categoryFilter}/${programa.id}`;
  return semVazios({
    "@context": "https://schema.org",
    "@type": "Course",
    name: programa.title,
    description: programa.description,
    url,
    image: imagemAbsoluta(programa.image),
    provider: ORGANIZACAO,
    inLanguage: "pt-BR",
    educationalLevel: programa.level,
    timeRequired: duracaoIso(programa.duration),
    isAccessibleForFree: programa.accessType ? programa.accessType === "livre" : undefined,
    about: programa.category,
  });
}

/* Fim de dadosEstruturados.js */
