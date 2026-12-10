/* novaAba.test.js — todo link que abre em nova aba avisa dos 2 jeitos (learntech-content#70, critério C8 do MVP):
   o ↗ visível, pelo ::after do index.css, e o "(abre em nova aba)" do sr-only, para o leitor de tela.
   O e2e novas-abas-acessibilidade.spec.mjs, no learntech-content, mede o ↗ pintado na página. Aqui a guarda é no código. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../..");
const ler = (arquivo) => fs.readFileSync(path.join(SRC, arquivo), "utf8");

/* Os .jsx de src/, fora os testes. */
const jsx = (pasta = "") =>
  fs.readdirSync(path.join(SRC, pasta), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(pasta, e.name);
    if (e.isDirectory()) return jsx(rel);
    return e.name.endsWith(".jsx") && !e.name.includes(".test.") ? [rel] : [];
  });

/* Cada <a ... target="_blank" ...>…</a> do código, com o arquivo. */
const linksNovaAba = () =>
  jsx().flatMap((arquivo) =>
    [...ler(arquivo).matchAll(/<a\b([^>]*target="_blank"[^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
      arquivo,
      atributos: m[1],
      corpo: m[2],
    })),
  );

/* As classes dos botões em nova aba: o className literal do <a>, e o do <Destino> do /conheca (o <a> dele recebe o
   className de quem chama). */
const classesDosBotoes = () => [
  ...linksNovaAba().map((l) => ({ arquivo: l.arquivo, classes: l.atributos.match(/className="([^"]*)"/)?.[1] ?? "" })),
  ...jsx().flatMap((arquivo) =>
    [...ler(arquivo).matchAll(/<Destino\b[^>]*className=\{`([^`]*)`\}/g)].map((m) => ({ arquivo, classes: m[1] })),
  ),
];

describe("links que abrem em nova aba", () => {
  it("o index.css desenha o ↗ no ::after de todo a[target=_blank], com máscara SVG e a cor do texto", () => {
    const css = ler("index.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const regra = css.match(/:where\(a\[target="_blank"\]\)::after\s*\{([^}]*)\}/)?.[1];
    expect(regra, "a regra do ↗ sumiu do index.css").toBeTruthy();
    // Inline, com o U+2060 (word joiner): o ↗ fica colado na última palavra e não cai sozinho na linha de baixo
    // (item 58). O inline-block abria uma quebra antes dele.
    expect(regra).toMatch(/content:\s*"\\2060"/);
    expect(regra).not.toMatch(/display:\s*inline-block/);
    expect(regra).toMatch(/padding-inline:\s*0\.4em/);
    expect(regra).toMatch(/background-color:\s*currentColor/);
    expect(regra).toMatch(/(^|\s)mask:\s*url\("data:image\/svg\+xml/);
    expect(regra).toMatch(/-webkit-mask:\s*url\("data:image\/svg\+xml/);
    // Sem isto, no alto contraste o fundo vira a cor da página e o ↗ some (sev 1 da R19 da QA do #221).
    expect(regra).toMatch(/forced-color-adjust:\s*none/);
    // E, no alto contraste, a cor de link do sistema, a mesma do texto (nota 1 da R19 da UX/UI no #222).
    expect(css).toMatch(
      /@media \(forced-colors: active\)\s*\{\s*:where\(a\[target="_blank"\]\)::after\s*\{\s*background-color:\s*LinkText;/,
    );
    // No @layer base, abaixo dos utilitários: o after:ms-0 dos botões só vale assim (R19 da UX/UI do #221).
    expect(css).toMatch(/@layer base\s*\{\s*:where\(a\[target="_blank"\]\)::after/);
  });

  it("todo link com target=_blank tem o sr-only (abre em nova aba)", () => {
    const links = linksNovaAba();
    // Guarda de N: em 10/12/2026 eram 9 links em 8 arquivos. Com 0, a lista de faltas viria vazia e passaria.
    expect(links.length).toBeGreaterThanOrEqual(9);
    const sem = links.filter((l) => !/<span className="sr-only">\(abre em nova aba\)<\/span>/.test(l.corpo));
    expect(sem.map((l) => `${l.arquivo}: ${l.corpo.trim().slice(0, 60)}`)).toEqual([]);
  });

  it("nenhum link externo traz um ícone de saída próprio, que dobraria com o ↗ do CSS", () => {
    const comIcone = linksNovaAba().filter((l) => /<(FaArrowUpRightFromSquare|FaArrowRight|FaExternalLink\w*)\b/.test(l.corpo));
    expect(comIcone.map((l) => l.arquivo)).toEqual([]);
  });

  it("nos botões (inline-flex com gap), o ↗ vem sem margem nem padding e com 1em (R19 do #221, item 58)", () => {
    const botoes = classesDosBotoes().filter((b) => /\binline-flex\b/.test(b.classes) && /\bgap-/.test(b.classes));
    // Guarda de N: em 10/12/2026 eram 5 (3 "Explorar…", o "Abrir o…" do /conheca e as redes do autor).
    expect(botoes.length).toBeGreaterThanOrEqual(5);
    const faltam = botoes.filter(
      (b) => !["after:ms-0", "after:px-0", "after:h-[1em]", "after:w-[1em]"].every((c) => b.classes.split(/\s+/).includes(c)),
    );
    expect(faltam.map((b) => `${b.arquivo}: ${b.classes.slice(0, 50)}`)).toEqual([]);
  });
});

/* Fim de novaAba.test.js */
