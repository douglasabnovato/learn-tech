/* casca-home.mjs: grava no dist/index.html o HTML do hero da home, antes do JavaScript (learn-tech#199, critério 7).
   Na produção, a imagem e o título do hero esperavam o JS para aparecer: o LCP mediano da home ficou em 3,2 s
   (Lighthouse móvel, 08/12/2026), com o atraso de render como a maior parte.

   - O Hero é compilado com o Vite em modo SSR (node_modules/.casca-ssr), como no bootcamps#73: as URLs das imagens
     saem iguais às do build do navegador, e o script confere que elas existem no dist/.
   - A casca fica num #casca-home antes do #root, inerte e escondida do leitor de tela. O CSS (src/index.css) só a mostra
     em "/" (classe rota-home, posta pelo script de rota do index.html), por cima do topo, sem empurrar o #root.
   - A imagem da casca vai sem src: um script logo depois a liga em "/" e tira a casca nas outras rotas (sem baixar a
     imagem e sem um 2º h1). Em "/", o preload do hero (fetchpriority high) já a pediu no <head>.
   - O Hero a remove ao montar (useLayoutEffect), antes da pintura do hero de verdade.
   - Roda depois do pagina-404.mjs: o dist/404.html não leva a casca.
   Uso: node scripts/casca-home.mjs  (roda sozinho no npm run build) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gravarCascas } from "./cascas-das-paginas.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* Funções puras, testadas em scripts/casca-home.test.mjs. */
export function prepararCasca(heroHtml) {
  if (!/<h1[\s>]/.test(heroHtml) || !/<img\s/.test(heroHtml)) throw new Error("casca-home: o HTML do hero não tem h1 ou img");
  /* Imagem preguiçosa (não baixa nas outras rotas) e sem fetchpriority: quem pede a imagem em "/" é o preload. */
  /* O React 19 põe um <link rel="preload"> da imagem no HTML do SSR: no corpo, ele baixaria a imagem em toda rota.
     A imagem vai sem src (data-src e data-srcset): o loading="lazy" não basta, porque o preload scanner a baixa mesmo
     escondida. O script logo depois liga a imagem em "/" e tira a casca, com o h1 dela, nas outras rotas. */
  const html = heroHtml
    .replace(/<link\b[^>]*>/gi, "")
    .replace(/\sfetchPriority="[^"]*"/gi, "")
    .replace(/<img\s([^>]*?)\ssrc="/, '<img $1 data-src="')
    .replace(/\ssrcSet="/i, ' data-srcset="');
  return `<div id="casca-home" inert aria-hidden="true">${html}</div>${SCRIPT_DA_CASCA}`;
}

/* Roda na leitura do HTML, antes da 1ª pintura. Sem CSP no learn-tech, como o script de rota do <head>. */
export const SCRIPT_DA_CASCA =
  '<script>(function(){var c=document.getElementById("casca-home");if(!c)return;if(location.pathname!=="/"){c.remove();return}' +
  'var i=c.querySelector("img[data-src]");if(i){i.srcset=i.getAttribute("data-srcset");i.src=i.getAttribute("data-src")}})()</script>';

export function inserirCasca(indexHtml, casca) {
  /* Leva junto o espaço até o #root: rodar de novo dá o mesmo arquivo, sem uma linha em branco a mais (R19 do #207). */
  const semCasca = indexHtml.replace(/<div id="casca-home"[\s\S]*?<\/script>\s*(?=<div id="root">)/, "");
  if (!/<div id="root"><\/div>/.test(semCasca)) throw new Error('casca-home: <div id="root"></div> não encontrado');
  return semCasca.replace(/<div id="root"><\/div>/, `${casca}\n    <div id="root"></div>`);
}

/* O que a casca precisa no dist/ para não quebrar a home (R19 do Esp QA do #207, mutantes K7 e K8): sem a classe
   rota-home, ela nunca aparece; sem a regra do #root, o "Carregando..." embaixo dela volta a dar CLS. Devolve a lista
   do que falta (vazia = ok). */
export function faltasNoDist(indexHtml, css) {
  const faltas = [];
  if (!/classList\.add\("rota-home"\)/.test(indexHtml)) faltas.push('script de rota sem classList.add("rota-home")');
  if ((indexHtml.match(/id="casca-home"/g) ?? []).length !== 1) faltas.push("index.html sem exatamente 1 #casca-home");
  if (!/\.rota-home\s+#casca-home\s*\{[^}]*display:\s*block/.test(css)) faltas.push("CSS sem .rota-home #casca-home { display: block }");
  if (!/\.rota-home\s+#casca-home\s*~\s*#root\s*\{[^}]*visibility:\s*hidden/.test(css))
    faltas.push("CSS sem .rota-home #casca-home ~ #root { visibility: hidden }");
  return faltas;
}

export function imagensDaCasca(casca) {
  const urls = new Set();
  for (const [, src] of casca.matchAll(/\sdata-src="([^"]+)"/g)) urls.add(src);
  for (const [, set] of casca.matchAll(/\sdata-srcset="([^"]+)"/gi))
    for (const parte of set.split(",")) urls.add(parte.trim().split(/\s+/)[0]);
  return [...urls];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { build } = await import("vite");
  const SSR = path.join(RAIZ, "node_modules", ".casca-ssr");
  const DIST = path.join(RAIZ, "dist");
  await build({
    root: RAIZ,
    logLevel: "warn",
    build: {
      ssr: "src/pages/home/hero/casca.jsx",
      outDir: SSR,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: "casca.mjs" } },
    },
  });
  const { renderizarHero } = await import(pathToFileURL(path.join(SSR, "casca.mjs")).href);
  const casca = prepararCasca(renderizarHero());
  for (const url of imagensDaCasca(casca)) {
    if (!fs.existsSync(path.join(DIST, url))) throw new Error(`casca-home: ${url} não está no dist/ (URL do SSR diferente do build)`);
  }
  const indice = path.join(DIST, "index.html");
  const final = inserirCasca(fs.readFileSync(indice, "utf8"), casca);
  fs.writeFileSync(indice, final);
  const folhas = [...final.matchAll(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"/g)].map(([, f]) =>
    fs.readFileSync(path.join(DIST, f), "utf8"),
  );
  const faltas = faltasNoDist(final, folhas.join("\n"));
  if (faltas.length) throw new Error(`casca-home: o dist/ não fecha com a casca: ${faltas.join("; ")}`);
  console.log(`casca-home: hero no dist/index.html (${(casca.length / 1024).toFixed(1)} kB)`);
  await gravarCascas({ raiz: RAIZ, build });
}
