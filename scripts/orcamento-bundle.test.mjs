/* orcamento-bundle.test.mjs: o código de saída do npm run orcamento, rodando o script de verdade sobre um dist/ falso
   (sev 1 da R19 do Esp QA do #210). O conferirComposicao tem teste próprio; aqui se guarda que o erro dele faz o
   processo sair com 1, e não com 0 dizendo "nenhum módulo cresceu". */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const SCRIPT = fileURLToPath(new URL("./orcamento-bundle.mjs", import.meta.url));
const pastas = [];

/* Um projeto falso: dist/index.html com a entrada, a entrada com `kb` kB e, se houver, a composição. */
function projeto({ kb = 1, composicao } = {}) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "orcamento-"));
  pastas.push(raiz);
  fs.mkdirSync(path.join(raiz, "dist", "assets"), { recursive: true });
  fs.writeFileSync(path.join(raiz, "dist", "index.html"), '<script type="module" crossorigin src="/assets/index-abc.js"></script>');
  fs.writeFileSync(path.join(raiz, "dist", "assets", "index-abc.js"), "x".repeat(kb * 1000));
  if (composicao) {
    fs.mkdirSync(path.join(raiz, "relatorios", "orcamento"), { recursive: true });
    fs.writeFileSync(path.join(raiz, "relatorios", "orcamento", "entrada.json"), JSON.stringify(composicao));
  }
  return raiz;
}

/* O teto e a meta ficam fixos aqui (sev 1 da R19 do #211): um ORCAMENTO_JS_KB no ambiente mudaria o caso "acima do teto". */
const rodar = (raiz) => {
  const env = { ...process.env, ORCAMENTO_RAIZ: raiz, ORCAMENTO_JS_KB: "272", ORCAMENTO_META_KB: "270" };
  const r = spawnSync(process.execPath, [SCRIPT], { env, encoding: "utf8" });
  return { status: r.status, saida: r.stdout + r.stderr };
};

afterEach(() => {
  for (const p of pastas.splice(0)) fs.rmSync(p, { recursive: true, force: true });
});

describe("npm run orcamento, o código de saída", () => {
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
});

/* Fim de orcamento-bundle.test.mjs */
