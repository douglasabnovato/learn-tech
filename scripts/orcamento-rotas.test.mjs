/* orcamento-rotas.test.mjs: a medida do que cada rota baixa além da entrada e a conferência dos tetos (learn-tech#217, item 48). */
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { TETOS_POR_ROTA_KB, conferirTetos, medirRotas } from "./orcamento-rotas.mjs";

const pastas = [];
afterEach(() => {
  for (const p of pastas.splice(0)) fs.rmSync(p, { recursive: true, force: true });
});

/* Um dist/ falso: { "arquivo.js": [conteúdo, kB aleatórios] }, e a entrada é o index-entrada.js. */
function dist(arquivos) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "rotas-"));
  pastas.push(raiz);
  fs.mkdirSync(path.join(raiz, "assets"));
  fs.writeFileSync(path.join(raiz, "index.html"), '<script type="module" crossorigin src="/assets/index-entrada.js"></script>');
  for (const [nome, [codigo, kb = 0]] of Object.entries(arquivos)) {
    fs.writeFileSync(path.join(raiz, "assets", nome), Buffer.concat([Buffer.from(codigo), randomBytes(kb * 1000)]));
  }
  return raiz;
}

describe("medirRotas", () => {
  it("soma o pedaço da rota e o que ele importa, menos o que já veio com a entrada", () => {
    const raiz = dist({
      "index-entrada.js": ['import{a}from"./react-aaaaaaaa.js";import("./Blogs-bbbbbbbb.js");import("./Termos-cccccccc.js");'],
      "react-aaaaaaaa.js": ["", 5],
      "Blogs-bbbbbbbb.js": ['import{a}from"./react-aaaaaaaa.js";import{i}from"./icones-dddddddd.js";import"./efeito-eeeeeeee.js";', 2],
      "Termos-cccccccc.js": ['import{i}from"./icones-dddddddd.js";', 1],
      "icones-dddddddd.js": ["", 3],
      "efeito-eeeeeeee.js": ["", 1],
    });
    const { rotas, erro } = medirRotas(raiz);
    expect(erro).toBeUndefined();
    expect(Object.keys(rotas).sort()).toEqual(["Blogs", "Termos"]);
    expect(rotas.Blogs.pedacos.sort()).toEqual(["Blogs-bbbbbbbb.js", "efeito-eeeeeeee.js", "icones-dddddddd.js"]);
    expect(rotas.Termos.pedacos.sort()).toEqual(["Termos-cccccccc.js", "icones-dddddddd.js"]);
    // Bytes aleatórios não encolhem no gzip: Blogs ~2 + 3 + 1 kB; o react da entrada (5 kB) fica fora.
    expect(rotas.Blogs.kb).toBeGreaterThan(6);
    expect(rotas.Blogs.kb).toBeLessThan(6.5);
  });

  it("tira do nome da rota o hash do Vite com hífen (Termos-B42-gT-8.js → Termos)", () => {
    // O hash do Vite pode ter hífen, como no build real de 09/12 (R19 da QA do #219, mutante R9).
    const raiz = dist({
      "index-entrada.js": ['import("./Termos-B42-gT-8.js");import("./Programs-B5h-yypk.js");import("./Blogs-CaXVnEs1.js");'],
      "Termos-B42-gT-8.js": [""],
      "Programs-B5h-yypk.js": [""],
      "Blogs-CaXVnEs1.js": [""],
    });
    expect(Object.keys(medirRotas(raiz).rotas).sort()).toEqual(["Blogs", "Programs", "Termos"]);
  });

  it("mede no gzip nível 9, o mesmo da medida dos tetos", () => {
    // Um texto que encolhe, ao contrário dos bytes aleatórios: nele, o nível do gzip muda o tamanho (mutante R5).
    const codigo = Array.from({ length: 4000 }, (_, i) => `const v${i}=${(i * 7919) % 1000};`).join("");
    const raiz = dist({ "index-entrada.js": ['import("./Termos-cccccccc.js");'], "Termos-cccccccc.js": [codigo] });
    const nivel = (n) => zlib.gzipSync(Buffer.from(codigo), { level: n }).length / 1000;
    expect(nivel(1)).not.toBe(nivel(9));
    expect(medirRotas(raiz).rotas.Termos.kb).toBe(nivel(9));
  });

  it("um pedaço importado e ausente no dist/ é erro, e não 0 kB", () => {
    const raiz = dist({
      "index-entrada.js": ['import("./Blogs-bbbbbbbb.js");'],
      "Blogs-bbbbbbbb.js": ['import{x}from"./sumiu-ffffffff.js";'],
    });
    expect(medirRotas(raiz).erro).toMatch(/sumiu-ffffffff\.js/);
  });

  it("sem o script de entrada no index.html, é erro", () => {
    const raiz = dist({});
    fs.writeFileSync(path.join(raiz, "index.html"), "<html></html>");
    expect(medirRotas(raiz).erro).toMatch(/entrada não encontrado/);
  });
});

describe("conferirTetos", () => {
  it("diz as rotas acima do teto e as rotas do teto que sumiram", () => {
    const rotas = { Blogs: { kb: 17.1, pedacos: ["Blogs-x.js"] }, Termos: { kb: 4, pedacos: [] } };
    const { acima, ausentes } = conferirTetos(rotas, { Blogs: 17, Termos: 7, FalaAe: 11 });
    expect(acima).toEqual([{ rota: "Blogs", kb: 17.1, teto: 17, pedacos: ["Blogs-x.js"] }]);
    expect(ausentes).toEqual(["FalaAe"]);
  });

  it("cada teto fica acima da medida de 09/12 e abaixo do que a rota baixava sem o plugin", () => {
    // medirRotas sobre o build da developer-mvp-2026 em 918358f, antes do learn-tech#218.
    const semPlugin = {
      "not-found": 13.3,
      Termos: 16.2,
      Privacidade: 16.3,
      Softskills: 16.9,
      Mentorias: 16.9,
      Conheca: 17.0,
      Recursos: 16.1,
      FalaAe: 18.6,
      Blogs: 26.1,
    };
    const medida = {
      "not-found": 3.3,
      Termos: 4.3,
      Privacidade: 4.4,
      Softskills: 5.1,
      Mentorias: 5.1,
      Conheca: 6.2,
      Recursos: 6.5,
      FalaAe: 8.1,
      Blogs: 14.1,
    };
    expect(Object.keys(TETOS_POR_ROTA_KB).sort()).toEqual(Object.keys(medida).sort());
    for (const [rota, teto] of Object.entries(TETOS_POR_ROTA_KB)) {
      expect(teto, rota).toBeGreaterThan(medida[rota]);
      // Folga mínima de 2 kB entre o teto e o que a rota baixava sem o plugin, para a volta dos ícones não caber.
      expect(teto, rota).toBeLessThan(semPlugin[rota] - 2);
    }
  });
});

/* Fim de orcamento-rotas.test.mjs */
