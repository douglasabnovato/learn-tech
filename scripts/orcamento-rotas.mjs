/* orcamento-rotas.mjs: quanto cada rota baixa além da entrada, em kB gzip, e o teto de algumas delas (learn-tech#217, item 48).
   Uma rota é um import() do pedaço de entrada (o React.lazy de cada página). Ela baixa o pedaço dela e tudo o que ele
   importa de forma estática, menos o que já veio com a entrada. Vale como mudança de quem abre o site direto nela.
   Os tetos guardam o ganho do learn-tech#218: com cada ícone do react-icons no pedaço de quem o usa, as rotas com
   poucos ícones baixam de 3 a 14 kB. Sem o plugin icones-por-modulo, ou com ele sem efeito, os pedaços das famílias
   fa e fa6 (cerca de 23 kB) voltam a essas rotas, e o orçamento falha.
   Medida em 09/12/2026 (build da developer-mvp-2026 em 219cbb5, kB de 1000 bytes, gzip nível 9), e o teto com folga:
   not-found 3,3 (teto 6), Termos 4,3 e Privacidade 4,4 (7), Softskills e Mentorias 5,1 (8), Conheca 6,2 (9),
   Recursos 6,5 (9), FalaAe 8,1 (11) e Blogs 14,1 (17). Sem o plugin, essas rotas baixavam de 13,3 (not-found) a 26,1 kB
   (Blogs), e cada teto fica pelo menos 2 kB abaixo do valor da sua rota (orcamento-rotas.test.mjs). */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

export const TETOS_POR_ROTA_KB = {
  "not-found": 6,
  Termos: 7,
  Privacidade: 7,
  Softskills: 8,
  Mentorias: 8,
  Conheca: 9,
  Recursos: 9,
  FalaAe: 11,
  Blogs: 17,
};

/* O nome da rota é o do pedaço, sem o hash do Vite: "Blogs-CaXVnEs1.js" → "Blogs". */
const nomeDoPedaco = (arquivo) => arquivo.replace(/-[\w-]{8}\.js$/, "");

/* Imports estáticos de um pedaço: `from"./x.js"` e `import"./x.js"`. O import() dinâmico, com parêntese, fica de fora. */
const IMPORT_ESTATICO = /(?:from|import)\s*["']\.\/([^"']+\.js)["']/g;
const IMPORT_DINAMICO = /import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g;

/** Mede as rotas do dist/: { rota: { kb, pedacos } }, com a entrada e a falta de um pedaço como erro. */
export function medirRotas(dist) {
  const pasta = path.join(dist, "assets");
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  const entrada = html.match(/<script[^>]+type="module"[^>]+src="\/assets\/([^"]+\.js)"/)?.[1];
  if (!entrada) return { erro: "script de entrada não encontrado em dist/index.html" };
  const fonte = new Map();
  const ler = (arquivo) => {
    if (!fonte.has(arquivo)) {
      const caminho = path.join(pasta, arquivo);
      fonte.set(arquivo, fs.existsSync(caminho) ? fs.readFileSync(caminho) : null);
    }
    return fonte.get(arquivo);
  };
  const faltam = [];
  const fecho = (arquivo, visto = new Set()) => {
    if (visto.has(arquivo)) return visto;
    visto.add(arquivo);
    const conteudo = ler(arquivo);
    if (!conteudo) {
      faltam.push(arquivo);
      return visto;
    }
    for (const m of conteudo.toString("utf8").matchAll(IMPORT_ESTATICO)) fecho(m[1], visto);
    return visto;
  };
  const daEntrada = fecho(entrada);
  const rotas = {};
  for (const m of ler(entrada).toString("utf8").matchAll(IMPORT_DINAMICO)) {
    const pedacos = [...fecho(m[1])].filter((p) => !daEntrada.has(p) && ler(p));
    const bytes = pedacos.reduce((soma, p) => soma + zlib.gzipSync(ler(p), { level: 9 }).length, 0);
    rotas[nomeDoPedaco(m[1])] = { kb: bytes / 1000, pedacos };
  }
  if (faltam.length) return { erro: `pedaço importado e ausente no dist/: ${[...new Set(faltam)].join(", ")}` };
  return { rotas };
}

/** As rotas acima do teto e as rotas do teto que sumiram do build (uma rota renomeada não pode tirar a guarda calada). */
export function conferirTetos(rotas, tetos = TETOS_POR_ROTA_KB) {
  const acima = [];
  const ausentes = [];
  for (const [rota, teto] of Object.entries(tetos)) {
    if (!rotas[rota]) ausentes.push(rota);
    else if (rotas[rota].kb > teto) acima.push({ rota, kb: rotas[rota].kb, teto, pedacos: rotas[rota].pedacos });
  }
  return { acima, ausentes };
}

/* Fim de orcamento-rotas.mjs */
