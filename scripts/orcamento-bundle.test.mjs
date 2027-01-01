/* orcamento-bundle.test.mjs: o código de saída do npm run orcamento, rodando o script de verdade sobre um dist/ falso
   (sev 1 da R19 do Esp QA do #210). O conferirComposicao tem teste próprio; aqui se guarda que o erro dele faz o
   processo sair com 1, e não com 0 dizendo "nenhum módulo cresceu". */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { TETOS_POR_ROTA_KB } from "./orcamento-rotas.mjs";

const SCRIPT = fileURLToPath(new URL("./orcamento-bundle.mjs", import.meta.url));
const pastas = [];

/* Um projeto falso: dist/index.html com a entrada, a entrada com `kb` kB e, se houver, a composição. A entrada importa
   as rotas do teto (item 48), cada uma com 1 kB; `rotas` muda o tamanho (bytes aleatórios, que o gzip não encolhe) ou,
   com null, tira a rota. */
function projeto({ kb = 1, composicao, rotas = {} } = {}) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "orcamento-"));
  pastas.push(raiz);
  fs.mkdirSync(path.join(raiz, "dist", "assets"), { recursive: true });
  fs.writeFileSync(path.join(raiz, "dist", "index.html"), '<script type="module" crossorigin src="/assets/index-abc.js"></script>');
  const nomes = Object.keys(TETOS_POR_ROTA_KB).filter((r) => rotas[r] !== null);
  const imports = nomes.map((r) => `import("./${r}-abcdefgh.js");`).join("");
  fs.writeFileSync(path.join(raiz, "dist", "assets", "index-abc.js"), imports + "x".repeat(kb * 1000 - imports.length));
  for (const r of nomes) fs.writeFileSync(path.join(raiz, "dist", "assets", `${r}-abcdefgh.js`), randomBytes((rotas[r] ?? 1) * 1000));
  if (composicao) {
    fs.mkdirSync(path.join(raiz, "relatorios", "orcamento"), { recursive: true });
    fs.writeFileSync(path.join(raiz, "relatorios", "orcamento", "entrada.json"), JSON.stringify(composicao));
  }
  return raiz;
}

/* O teto e a meta ficam fixos aqui (sev 1 da R19 do #211): um ORCAMENTO_JS_KB no ambiente mudaria o caso "acima do teto". */
const rodar = (raiz, limites = { ORCAMENTO_JS_KB: "272", ORCAMENTO_META_KB: "270" }) => {
  const env = { ...process.env, ORCAMENTO_RAIZ: raiz, ...limites };
  const r = spawnSync(process.execPath, [SCRIPT], { env, encoding: "utf8" });
  return { status: r.status, saida: r.stdout + r.stderr };
};

afterEach(() => {
  for (const p of pastas.splice(0)) fs.rmSync(p, { recursive: true, force: true });
});

/* Cada caso abre outro processo do Node: com a máquina cheia, isso passa dos 5 s do padrão. O limite não muda o que se confere. */
describe("npm run orcamento, o código de saída", { timeout: 20_000 }, () => {
  it("com a composição do mesmo build e abaixo da meta, sai com 0", () => {
    const { status, saida } = rodar(projeto({ composicao: { arquivo: "assets/index-abc.js", modulos: { "src/App.jsx": 900 } } }));
    expect(status).toBe(0);
    expect(saida).toMatch(/✔ chunk inicial \/assets\/index-abc\.js/);
  });

  it("com a composição de outro build (o casca.mjs do SSR), sai com 1 e diz os 2 arquivos", () => {
    const { status, saida } = rodar(projeto({ composicao: { arquivo: "casca.mjs", modulos: { "src/x.jsx": 80 } } }));
    expect(status).toBe(1);
    expect(saida).toMatch(/descreve casca\.mjs, e a entrada do dist\/ é assets\/index-abc\.js/);
  });

  it("sem a composição, sai com 1", () => {
    const { status, saida } = rodar(projeto());
    expect(status).toBe(1);
    expect(saida).toMatch(/sem relatorios\/orcamento\/entrada\.json/);
  });

  it("acima do teto, sai com 1 e diz o que cresceu", () => {
    const { status, saida } = rodar(projeto({ kb: 273, composicao: { arquivo: "assets/index-abc.js", modulos: { "src/App.jsx": 900 } } }));
    expect(status).toBe(1);
    expect(saida).toMatch(/✖ chunk inicial .*273\.0 kB/);
    expect(saida).toMatch(/\+ src\/App\.jsx: entrou na entrada/);
  });

  const COMPOSICAO = { arquivo: "assets/index-abc.js", modulos: { "src/App.jsx": 900 } };

  /* Sem os valores do ambiente, valem os do script: o undefined tira a variável do processo filho. */
  it.each([
    [260, 0, "✔"],
    [261, 0, "⚠"],
    [262, 0, "⚠"],
    [263, 1, "✖"],
  ])("sem nada no ambiente, a entrada de %i kB sai com %i e %s: meta de 260 e teto de 262 kB (learn-tech#152)", (kb, codigo, sinal) => {
    const limites = { ORCAMENTO_JS_KB: undefined, ORCAMENTO_META_KB: undefined };
    const { status, saida } = rodar(projeto({ kb, composicao: COMPOSICAO }), limites);
    expect(status).toBe(codigo);
    expect(saida).toContain(`${sinal} chunk inicial /assets/index-abc.js: ${kb}.0 kB (meta 260 kB, teto 262 kB)`);
  });

  it("com as rotas abaixo do teto, sai com 0 e lista as rotas medidas (item 48)", () => {
    const { status, saida } = rodar(projeto({ composicao: COMPOSICAO }));
    expect(status).toBe(0);
    expect(saida).toMatch(/✔ rotas com teto \(9\): not-found 1\.0\/6/);
  });

  it("com uma rota acima do teto (o Blogs com os ícones de volta), sai com 1 e diz a rota, o teto e os pedaços", () => {
    const { status, saida } = rodar(projeto({ composicao: COMPOSICAO, rotas: { Blogs: 18 } }));
    expect(status).toBe(1);
    expect(saida).toMatch(/✖ rota Blogs: 18\.\d kB gzip além da entrada \(teto 17 kB\): Blogs-abcdefgh\.js/);
  });

  it("com uma rota do teto fora do build, sai com 1 (renomear a página não tira a guarda calada)", () => {
    const { status, saida } = rodar(projeto({ composicao: COMPOSICAO, rotas: { FalaAe: null } }));
    expect(status).toBe(1);
    expect(saida).toMatch(/✖ rota FalaAe: tem teto e não está no build/);
  });
});

/* Fim de orcamento-bundle.test.mjs */
