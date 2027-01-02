/* cascas-das-paginas.mjs: grava a 1ª tela de /trilhas, dos artigos e dos programas no HTML, antes do JavaScript, como o
   casca-home.mjs faz com a home (critério 7: o LCP dessas páginas esperava o JS para mostrar o texto).

   - Cada página ganha o seu arquivo (dist/trilhas/index.html, dist/blog/<id>/index.html, dist/program/<categoria>/<id>/
     index.html): o index.html do build com a casca dela. A Vercel serve o arquivo que existe antes de olhar os rewrites
     do vercel.json, como já faz com /disciplinas e /biblioteca. Endereço sem arquivo segue no index.html, como antes.
   - A casca usa o mesmo #casca-home e as mesmas regras de CSS (classe rota-home): inerte, escondida do leitor de tela e
     por cima do #root, que monta escondido. A página a remove ao montar, e o LimiteDeErro, se o pedaço não baixar.
   - O texto vem da cópia local gerada (npm run copias), a mesma que a página mostra até a API responder.
   Uso: o casca-home.mjs chama gravarCascas() no fim do npm run build. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/* Funções puras, testadas em scripts/cascas-das-paginas.test.mjs. */
/* Troca o título geral do index.html pela cabeça da página e acerta a prévia de link (og:title, og:description e og:url).
   O data-casca marca o que o Seo.jsx remove quando a página monta: sem isso, o canonical ficaria na tela seguinte. */
export function porCabeca(indexHtml, cabeca, capa) {
  const titulo = cabeca.match(/<title>([^<]+)<\/title>/)?.[1];
  const descricao = cabeca.match(/<meta name="description" content="([^"]+)"/)?.[1];
  const endereco = cabeca.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!titulo || !descricao || !endereco) throw new Error("cascas-das-paginas: cabeça sem título, descrição ou canonical");
  const trocar = (html, padrao, novo) => {
    if (html.match(new RegExp(padrao, "g"))?.length !== 1)
      throw new Error(`cascas-das-paginas: o index.html não tem exatamente 1 ${padrao}`);
    return html.replace(new RegExp(padrao), () => novo);
  };
  let html = trocar(indexHtml, "<title>[^<]*</title>", cabeca.replace(/<(title|meta|link|script)\b/g, "<$1 data-casca"));
  for (const [nome, valor] of [
    ["title", titulo.replace(/ \| learnTECH$/, "")],
    ["description", descricao],
    ["url", endereco],
  ])
    html = trocar(html, `<meta property="og:${nome}" content="[^"]*" />`, `<meta data-casca property="og:${nome}" content="${valor}" />`);
  /* A capa do artigo, em JPG, entra no lugar da imagem geral do site. */
  if (capa) {
    if (!/^\/previas\/[\w-]+\.jpg$/.test(capa)) throw new Error(`cascas-das-paginas: capa inesperada: ${capa}`);
    const alt = `Capa do artigo: ${titulo.replace(/ \| learnTECH$/, "")}`;
    const marcas = { "": new URL(capa, endereco).href, ":type": "image/jpeg", ":width": "1200", ":height": "675", ":alt": alt };
    const daCapa = Object.entries(marcas).map(([p, v]) => `<meta data-casca property="og:image${p}" content="${v}" />`);
    html = trocar(html, '<meta property="og:image" content="[^"]*" />', daCapa.join("\n    "));
  }
  return html;
}

export function montarPagina(indexHtml, conteudo) {
  if (!/<h1[\s>]/.test(conteudo)) throw new Error("cascas-das-paginas: a casca não tem h1");
  /* Sai a casca da home, se já estiver no index.html, e o <link rel="preload"> que o React põe no SSR. */
  const base = indexHtml.replace(/<div id="casca-home"[\s\S]*?<\/script>\s*(?=<div id="root">)/, "");
  if (!base.includes('<div id="root"></div>')) throw new Error('cascas-das-paginas: <div id="root"></div> não encontrado');
  if (!base.includes('<html lang="pt-BR">')) throw new Error('cascas-das-paginas: <html lang="pt-BR"> não encontrado');
  const casca = `<div id="casca-home" inert aria-hidden="true">${conteudo.replace(/<link\b[^>]*>/gi, "")}</div>`;
  return base
    .replace('<html lang="pt-BR">', () => '<html lang="pt-BR" class="rota-home">')
    .replace('<div id="root"></div>', () => `${casca}\n    <div id="root"></div>`);
}

/* O arquivo inteiro de uma página, do jeito que vai para o dist/. */
export const paginaPronta = (indexHtml, { html, cabeca, capa }) => porCabeca(montarPagina(indexHtml, html), cabeca, capa);

/* As imagens do próprio site citadas na casca, para conferir que existem no dist/. */
export function imagensLocais(html) {
  const urls = new Set();
  for (const [, atributo] of html.matchAll(/\ssrc(?:set)?="([^"]+)"/gi))
    for (const parte of atributo.split(/,\s+/)) if (parte.startsWith("/")) urls.add(parte.trim().split(/\s+/)[0]);
  return [...urls];
}

/* O caminho vira pasta: só letras, números e hífen em cada parte, para nenhum dado sair do dist/. */
export function arquivoDe(caminho) {
  if (!/^(\/[\w-]+)+$/.test(caminho)) throw new Error(`cascas-das-paginas: caminho inesperado: ${caminho}`);
  return path.join(...caminho.slice(1).split("/"), "index.html");
}

export async function gravarCascas({ raiz, build }) {
  const SSR = path.join(raiz, "node_modules", ".cascas-ssr");
  const DIST = path.join(raiz, "dist");
  await build({
    root: raiz,
    logLevel: "warn",
    build: {
      ssr: "src/pages/cascas.jsx",
      outDir: SSR,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: "cascas.mjs" } },
    },
  });
  const { renderizarCascas } = await import(pathToFileURL(path.join(SSR, "cascas.mjs")).href);
  const indice = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
  const cascas = renderizarCascas();
  let bytes = 0;
  for (const casca of cascas) {
    const { caminho, html } = casca;
    for (const url of [...imagensLocais(html), casca.capa].filter(Boolean))
      if (!fs.existsSync(path.join(DIST, url))) throw new Error(`cascas-das-paginas: ${url} não está no dist/ (${caminho})`);
    const destino = path.join(DIST, arquivoDe(caminho));
    if (fs.existsSync(destino)) throw new Error(`cascas-das-paginas: ${caminho} já tem arquivo no dist/`);
    const pagina = paginaPronta(indice, casca);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, pagina);
    bytes += pagina.length;
  }
  console.log(`cascas-das-paginas: ${cascas.length} páginas (${(bytes / 1024 / cascas.length).toFixed(1)} kB em média)`);
}
