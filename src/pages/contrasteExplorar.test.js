/* contrasteExplorar.test.js: os 3 botões "Explorar" das páginas de projeto ficam com contraste ≥ 4,5:1 (WCAG 1.4.3),
   em repouso e no hover (learn-tech#224 e #225; R19 do Esp QA do #225, sev 1: o hover do About tinha só 0,22 de folga
   e nada na CI o segurava).
   - O vitest roda sem DOM: o teste lê o className de cada botão no código-fonte e resolve as cores pelo tema do
     Tailwind 4 (node_modules/tailwindcss/theme.css, em oklch) ou pelo valor arbitrário (bg-[#0ad2ff]).
   - A conta é a da WCAG, com a cor convertida de oklch para sRGB e cortada no gamut, como o navegador faz. Ela bate
     com o getComputedStyle do Chromium, do Firefox e do WebKit até a 2ª casa (R19 do #225). */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const RAIZ = path.resolve(import.meta.dirname, "..", "..");
const TEMA = fs.readFileSync(path.join(RAIZ, "node_modules", "tailwindcss", "theme.css"), "utf8");

const BOTOES = [
  { arquivo: "src/pages/about/About.jsx", nome: "Explorar os Bootcamps" },
  { arquivo: "src/pages/recursos/Recursos.jsx", nome: "Explorar o Tools" },
  { arquivo: "src/pages/career/Career.jsx", nome: "Explorar o Career" },
];
const MINIMO = 4.5;

/* oklch(L% C H) → sRGB linear em [0, 1] (Björn Ottosson, a mesma conversão do CSS Color 4). */
function oklchParaLinear(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h),
    b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const corta = (v) => Math.min(1, Math.max(0, v));
  return [
    corta(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    corta(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    corta(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}
const hexParaLinear = (hex) => {
  const v = hex.replace("#", "");
  const n = v.length === 3 ? [...v].map((c) => c + c).join("") : v;
  return [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
};

/* "white", "slate-900" ou "[#0ad2ff]" → sRGB linear. */
export function resolverCor(token) {
  if (token === "white") return [1, 1, 1];
  if (token === "black") return [0, 0, 0];
  const arbitraria = token.match(/^\[(#[0-9a-f]{3,6})\]$/i);
  if (arbitraria) return hexParaLinear(arbitraria[1]);
  const linha = TEMA.match(new RegExp(`--color-${token}:\\s*oklch\\(([\\d.]+)%\\s+([\\d.]+)\\s+([\\d.]+)\\)`));
  if (!linha) throw new Error(`cor ${token} não está no tema do Tailwind`);
  return oklchParaLinear(Number(linha[1]) / 100, Number(linha[2]), Number(linha[3]));
}

const luminancia = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export function contraste(cor1, cor2) {
  const [a, b] = [luminancia(cor1), luminancia(cor2)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/* O className do <a> cujo texto é o nome do botão. */
/* O className do <a> cujo texto é o nome do botão. Os comentários saem antes da busca, para um nome citado num
   comentário não apontar o lugar errado; e o nome tem de vir logo depois de um ">" (é o texto do link). */
const semComentarios = (fonte) => fonte.replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
function classesDoBotao({ arquivo, nome }) {
  const fonte = semComentarios(fs.readFileSync(path.join(RAIZ, arquivo), "utf8"));
  const achado = fonte.match(new RegExp(`>\\s*${nome}`));
  if (!achado) return null;
  const inicio = fonte.lastIndexOf("<a", achado.index);
  const classe = fonte.slice(inicio, achado.index).match(/className="([^"]+)"/);
  return classe ? classe[1].split(/\s+/) : null;
}

/* Só as classes de cor contam: text-balance, text-wrap, text-lg ou text-[15px] não são cor e ficam de fora.
   Uma cor com opacidade (text-green-700/80) é cor, mas a conta não a trata: ela volta marcada para o teste falhar. */
const ehCor = (valor) =>
  valor === "white" || valor === "black" || /^\[#[0-9a-f]{3,6}\]$/i.test(valor) || TEMA.includes(`--color-${valor}:`);
const cor = (classes, prefixo) => {
  for (const c of classes) {
    if (!c.startsWith(prefixo)) continue;
    const valor = c.slice(prefixo.length);
    const [base, alfa] = valor.split("/");
    if (!ehCor(base)) continue;
    return alfa === undefined ? base : { comOpacidade: c };
  }
  return undefined;
};

describe("contraste dos botões Explorar", () => {
  it("a conta reproduz as medidas do navegador (as cores de antes do #225 e o branco)", () => {
    expect(contraste(resolverCor("[#00C853]"), resolverCor("white"))).toBeCloseTo(2.24, 1);
    expect(contraste(resolverCor("[#0ad2ff]"), resolverCor("white"))).toBeCloseTo(1.8, 1);
    expect(contraste(resolverCor("orange-600"), resolverCor("white"))).toBeCloseTo(3.58, 1);
    expect(contraste(resolverCor("green-700"), resolverCor("green-50"))).toBeCloseTo(4.72, 1);
  });

  it.each(BOTOES)("$nome: o texto tem ≥ 4,5:1 sobre o fundo, em repouso e no hover", (botao) => {
    const classes = classesDoBotao(botao);
    expect(classes, `${botao.arquivo}: o <a> "${botao.nome}" não foi achado`).not.toBeNull();
    const texto = cor(classes, "text-"),
      fundo = cor(classes, "bg-"),
      fundoHover = cor(classes, "hover:bg-") ?? fundo,
      textoHover = cor(classes, "hover:text-") ?? texto;
    expect(texto && fundo, `${botao.nome}: sem text-* ou bg-* de cor no className`).toBeTruthy();
    for (const c of [texto, fundo, fundoHover, textoHover])
      expect(c?.comOpacidade, `${botao.nome}: ${c?.comOpacidade} tem opacidade, e a conta não a trata`).toBeUndefined();

    const repouso = contraste(resolverCor(texto), resolverCor(fundo));
    const hover = contraste(resolverCor(textoHover), resolverCor(fundoHover));
    expect(repouso, `${botao.nome} em repouso: ${texto} sobre ${fundo} dá ${repouso.toFixed(2)}:1`).toBeGreaterThanOrEqual(MINIMO);
    expect(hover, `${botao.nome} no hover: ${textoHover} sobre ${fundoHover} dá ${hover.toFixed(2)}:1`).toBeGreaterThanOrEqual(MINIMO);
  });
});
