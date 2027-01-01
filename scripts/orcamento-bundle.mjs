/* orcamento-bundle.mjs: o chunk inicial (o <script type="module"> do dist/index.html) não passa do teto (learn-tech#152).
   - Teto: 262 kB. Acima dele, a CI falha. A entrada mede 257,9 kB (01/01/2027): o teto guarda os 12 kB que o roteador
     enxuto tirou, com 4 kB de folga. Era 272 kB até 31/12/2026 e 285 kB até 08/12/2026.
   - Meta: 260 kB. Acima dela, só um aviso: é a medida de hoje mais 2 kB, metade da folga. React, react-dom e o roteador
     já somam 246,3 kB, e o código próprio tem 11,2 kB.
   - Acima da meta ou do teto, a mensagem diz qual módulo cresceu em relação à base (scripts/orcamento-entrada-base.json),
     pela composição que o build grava em relatorios/orcamento/entrada.json (plugin composicao-da-entrada do vite.config.js).
   - Sem a composição do mesmo build do dist/, falha sempre (sev 1 da R19 do Esp QA do #209).
   - Teto por rota: o que algumas rotas baixam além da entrada, em kB gzip (scripts/orcamento-rotas.mjs, learn-tech#217).
     Acima do teto de uma rota, ou com uma rota do teto fora do build, a CI falha.
   - A meta que o usuário sente é o LCP ≤ 2,5 s no celular, medido na produção (npm run ux:lcp no learntech-content).
   Uso: npm run build && npm run orcamento (ORCAMENTO_JS_KB e ORCAMENTO_META_KB mudam os valores).
   Depois de um corte ou de um aumento aceito: npm run orcamento -- --gravar-base, e o commit da base. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { conferirComposicao, cresceram, descrever } from "./orcamento-modulos.mjs";
import { TETOS_POR_ROTA_KB, conferirTetos, medirRotas } from "./orcamento-rotas.mjs";

/* ORCAMENTO_RAIZ troca a pasta do projeto: só para o teste, que roda o script sobre um dist/ falso (orcamento-bundle.test.mjs). */
const RAIZ = process.env.ORCAMENTO_RAIZ ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIMITE_KB = Number(process.env.ORCAMENTO_JS_KB ?? 262);
const META_KB = Number(process.env.ORCAMENTO_META_KB ?? 260);
const COMPOSICAO = path.join(RAIZ, "relatorios", "orcamento", "entrada.json");
const BASE = path.join(RAIZ, "scripts", "orcamento-entrada-base.json");

const html = fs.readFileSync(path.join(RAIZ, "dist", "index.html"), "utf8");
const entrada = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1];
if (!entrada) {
  console.error("✖ orcamento: script de entrada não encontrado em dist/index.html (rode o build antes)");
  process.exit(1);
}

const lerJson = (arquivo) => (fs.existsSync(arquivo) ? JSON.parse(fs.readFileSync(arquivo, "utf8")) : null);
/* A composição tem de ser do mesmo build do dist/. Se não for, falha sempre, e não só acima da meta: sem ela, o
   "o que cresceu" sumiria calado (sev 1 da R19 do Esp QA do #209). */
const { modulos, erro } = conferirComposicao(lerJson(COMPOSICAO), entrada);
if (erro) {
  console.error(`✖ orcamento: ${erro}`);
  process.exit(1);
}

if (process.argv.includes("--gravar-base")) {
  fs.writeFileSync(BASE, `${JSON.stringify(modulos, null, 2)}\n`);
  console.log(`✔ base gravada em scripts/orcamento-entrada-base.json (${Object.keys(modulos).length} módulos)`);
  process.exit(0);
}

/* Quem cresceu, para a mensagem. */
const detalhe = () => ["  o que cresceu em relação à base (tamanho antes do terser):", ...descrever(cresceram(modulos, lerJson(BASE)))];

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

/* O teto por rota (learn-tech#217, item 48): o que cada rota baixa além da entrada, em kB gzip (scripts/orcamento-rotas.mjs). */
const { rotas, erro: erroDasRotas } = medirRotas(path.join(RAIZ, "dist"));
if (erroDasRotas) {
  console.error(`✖ orcamento por rota: ${erroDasRotas}`);
  process.exit(1);
}
const { acima, ausentes } = conferirTetos(rotas);
if (acima.length || ausentes.length) {
  console.error(
    [
      ...acima.map(
        ({ rota, kb: k, teto, pedacos }) =>
          `✖ rota ${rota}: ${k.toFixed(1)} kB gzip além da entrada (teto ${teto} kB): ${pedacos.join(", ")}`,
      ),
      ...ausentes.map((rota) => `✖ rota ${rota}: tem teto e não está no build (renomeada? atualize TETOS_POR_ROTA_KB)`),
    ].join("\n"),
  );
  process.exit(1);
}
const comTeto = Object.keys(TETOS_POR_ROTA_KB);
console.log(
  `✔ rotas com teto (${comTeto.length}): ${comTeto.map((r) => `${r} ${rotas[r].kb.toFixed(1)}/${TETOS_POR_ROTA_KB[r]}`).join(", ")} kB gzip`,
);
