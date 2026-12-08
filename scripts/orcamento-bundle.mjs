/* orcamento-bundle.mjs: o chunk inicial (o <script type="module"> do dist/index.html) não passa do teto (learn-tech#152).
   - Teto: 272 kB. Acima dele, a CI falha. A entrada mede 270,4 kB (08/12/2026), e o teto barra o crescimento com
     menos de 2 kB de folga. Era 285 kB até 08/12.
   - Meta: 270 kB. Acima dela, só um aviso. React, react-dom e o roteador já somam cerca de 266 kB, e o código próprio é ~5%.
   - Acima da meta ou do teto, a mensagem diz qual módulo cresceu em relação à base (scripts/orcamento-entrada-base.json),
     pela composição que o build grava em relatorios/orcamento/entrada.json (plugin composicao-da-entrada do vite.config.js).
   - A meta que o usuário sente é o LCP ≤ 2,5 s no celular, medido na produção (npm run ux:lcp no learntech-content).
   Uso: npm run build && npm run orcamento (ORCAMENTO_JS_KB e ORCAMENTO_META_KB mudam os valores).
   Depois de um corte ou de um aumento aceito: npm run orcamento -- --gravar-base, e o commit da base. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cresceram, descrever } from "./orcamento-modulos.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIMITE_KB = Number(process.env.ORCAMENTO_JS_KB ?? 272);
const META_KB = Number(process.env.ORCAMENTO_META_KB ?? 270);
const COMPOSICAO = path.join(RAIZ, "relatorios", "orcamento", "entrada.json");
const BASE = path.join(RAIZ, "scripts", "orcamento-entrada-base.json");

const html = fs.readFileSync(path.join(RAIZ, "dist", "index.html"), "utf8");
const entrada = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1];
if (!entrada) {
  console.error("✖ orcamento: script de entrada não encontrado em dist/index.html (rode o build antes)");
  process.exit(1);
}

const lerJson = (arquivo) => (fs.existsSync(arquivo) ? JSON.parse(fs.readFileSync(arquivo, "utf8")) : null);
const composicao = lerJson(COMPOSICAO);
/* A composição só vale se for do mesmo build do dist/ (o mesmo arquivo de entrada). */
const modulos = composicao && `/${composicao.arquivo}` === entrada ? composicao.modulos : null;

if (process.argv.includes("--gravar-base")) {
  if (!modulos) {
    console.error("✖ orcamento: sem relatorios/orcamento/entrada.json deste build (rode npm run build antes)");
    process.exit(1);
  }
  fs.writeFileSync(BASE, `${JSON.stringify(modulos, null, 2)}\n`);
  console.log(`✔ base gravada em scripts/orcamento-entrada-base.json (${Object.keys(modulos).length} módulos)`);
  process.exit(0);
}

/* Quem cresceu, para a mensagem: sem a composição deste build, diz como obter. */
const detalhe = () =>
  modulos
    ? ["  o que cresceu em relação à base (tamanho antes do terser):", ...descrever(cresceram(modulos, lerJson(BASE)))]
    : ["  (sem relatorios/orcamento/entrada.json deste build: rode npm run build antes, para ver qual módulo cresceu)"];

const kb = fs.statSync(path.join(RAIZ, "dist", entrada.replace(/^\//, ""))).size / 1000;
const resumo = `chunk inicial ${entrada}: ${kb.toFixed(1)} kB (meta ${META_KB} kB, teto ${LIMITE_KB} kB)`;
if (kb > LIMITE_KB) {
  console.error([`✖ ${resumo}`, ...detalhe()].join("\n"));
  process.exit(1);
}
if (kb > META_KB) {
  console.log([`⚠ ${resumo}: acima da meta, abaixo do teto`, ...detalhe()].join("\n"));
} else {
  console.log(`✔ ${resumo}`);
}
