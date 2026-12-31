import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";
import { visualizer } from "rollup-plugin-visualizer";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

/* react-router 7: o "exports" do pacote aponta todas as condições para dist/development, e o build levava a versão de
   desenvolvimento (com 33 avisos). O alias usa a versão de produção (learn-tech#148 A2 e #152). Ao atualizar o
   react-router, confira se os dois arquivos ainda existem: se sumirem, o build quebra, que é o lado seguro.
   Só no build (learn-tech#157-7): no `npm run dev` fica a versão de desenvolvimento, com os avisos do roteador. */
const routerProducao = (arquivo) => fileURLToPath(new URL(`./node_modules/react-router/dist/production/${arquivo}`, import.meta.url));

/* Pré-carregamento por rota (D19, 20/11/2026). Todas as rotas usam o mesmo index.html, então um script curto no
   head olha o caminho e cria os <link>: o pedaço de JavaScript da página (e o que ele importa), para não esperar
   o index.js pedir, e, na home, a primeira imagem do hero, que é o LCP (mesmo srcset e sizes do Hero.jsx). */
const ROTAS = [
  { teste: String.raw`p==="/"`, pagina: /pages[\\/]home[\\/]Home\.jsx$/i, hero: true },
  { teste: String.raw`/^\/program\/[^/]+\/[^/]+$/.test(p)`, pagina: /pages[\\/]detail[\\/]Detail\.jsx$/i },
  { teste: String.raw`/^\/blog\/[^/]+$/.test(p)`, pagina: /pages[\\/]home[\\/]blog[\\/]BlogOne\.jsx$/i },
];

/* Composição da entrada (learn-tech#152): grava relatorios/orcamento/entrada.json com o tamanho de cada módulo do
   pedaço de entrada (renderedLength, depois do tree-shaking e antes do terser). O npm run orcamento lê esse arquivo
   para dizer qual módulo cresceu. Fica fora do dist/, então não vai para a publicação.
   Só no build do cliente: o build SSR da casca (scripts/casca-home.mjs, #207) usa esta mesma config e gravava por cima
   a composição do casca.mjs, e o orçamento perdia o "o que cresceu". */
/* Um módulo por ícone do react-icons (learn-tech#217). O pacote entrega cada família num arquivo só
   (react-icons/fa6/index.mjs), e o Rollup não divide um módulo entre pedaços. Por isso, todos os ícones fa6 usados
   no site (51) iam para 1 pedaço, e os fa (39) para outro, e quase toda rota baixava os 2 (22,5 kB gzip), mesmo
   usando 1 ícone. Este plugin troca `import { FaX, FaY as Z } from "react-icons/fa6"` do código do site por 1 import
   por ícone, e cada import vira um módulo virtual com a mesma função do pacote: o mesmo GenIcon e o mesmo SVG, então
   nada muda na tela. Não traz dependência nova.
   Cada arquivo que importa recebe a sua cópia do ícone (`?de=` com o hash do caminho em src/), e o ícone vai no mesmo
   pedaço de quem o usa. Com um módulo só por ícone, os ícones comuns a 2 rotas viravam pedaços próprios, e, com o
   modulePreload desligado (abaixo), a troca de página só os pedia depois do pedaço da página: uma ida a mais à rede,
   de 0,65 para 1,32 s em Home → Blogs no 3G rápido (R19 da Esp UX/UI no #218). A cópia custa cerca de 0,2 kB por
   arquivo que repete o ícone.
   Se uma atualização do react-icons mudar o formato do arquivo, o build falha ao achar o ícone, que é o lado seguro. */
const PREFIXO_ICONE = "\0icone-react/";
const familiaDoIcone = (familia) => fileURLToPath(new URL(`./node_modules/react-icons/${familia}/index.mjs`, import.meta.url));
// Só as famílias de ícones: o react-icons/lib (GenIcon, IconContext) fica como está.
export const IMPORT_DE_ICONES = /import\s*\{([^}]*)\}\s*from\s*["']react-icons\/(?!lib["'])([a-z0-9]+)["'];?/g;
// Só o código do site, em src/: nem node_modules nem este arquivo (o vitest usa esta config e transformaria o plugin).
const DO_SITE = /[\\/]src[\\/][^?]*\.[jt]sx?(\?|$)/;
// O dono da cópia: o caminho em src/, sem a pasta da máquina, para o build ser o mesmo em qualquer lugar.
const donoDoIcone = (id) =>
  createHash("sha1")
    .update(
      id
        .split("?")[0]
        .split(/[\\/]src[\\/]/)
        .pop()
        .replace(/\\/g, "/"),
    )
    .digest("hex")
    .slice(0, 8);
export const icones = () => {
  const familias = new Map();
  const fonte = (familia) => {
    if (!familias.has(familia)) familias.set(familia, fs.readFileSync(familiaDoIcone(familia), "utf8"));
    return familias.get(familia);
  };
  return {
    name: "icones-por-modulo",
    enforce: "pre",
    transform(codigo, id) {
      if (id.includes("node_modules") || !DO_SITE.test(id) || !codigo.includes("react-icons/")) return null;
      const dono = donoDoIcone(id);
      const novo = codigo.replace(IMPORT_DE_ICONES, (_, nomes, familia) =>
        nomes
          .split(",")
          .map((n) => n.trim())
          .filter(Boolean)
          .map((n) => {
            const [nome] = n.split(/\s+as\s+/);
            return `import { ${n} } from "virtual:icone-react/${familia}/${nome}?de=${dono}";`;
          })
          .join("\n"),
      );
      return novo === codigo ? null : { code: novo, map: null };
    },
    resolveId(fonteId) {
      return fonteId.startsWith("virtual:icone-react/") ? PREFIXO_ICONE + fonteId.slice("virtual:icone-react/".length) : null;
    },
    load(id) {
      if (!id.startsWith(PREFIXO_ICONE)) return null;
      const [familia, nome] = id.slice(PREFIXO_ICONE.length).split("?")[0].split("/");
      const m = fonte(familia).match(new RegExp(String.raw`^export function ${nome} \(props\) \{\r?\n[\s\S]*?\r?\n\};`, "m"));
      if (!m) throw new Error(`icones-por-modulo: ${nome} não está em react-icons/${familia} (o formato do pacote mudou?)`);
      return `import { GenIcon } from "react-icons/lib";\n${m[0]}\n`;
    },
  };
};

/* O roteador sem as partes que o site não usa. O react-router vem num arquivo só, e o Rollup guarda nele três coisas
   que aqui nunca rodam: o NavLink e o Form (criados com forwardRef e com nome dado depois, o que parece efeito), o
   pré-carregamento de página do modo framework (só com <Link prefetch>) e o tratamento de erro de React Server
   Components. Cada troca abaixo só permite que o Rollup as tire: o código que roda no site é o mesmo do pacote.
   Se uma atualização do react-router mudar um desses trechos, ou o nome do arquivo, o build do site falha aqui, que é
   o lado seguro (o build SSR da casca não vai para a rede, e não é conferido). O teste
   scripts/roteador-enxuto.test.mjs falha se o código do site passar a usar uma dessas partes. */
const semNome = (nome) => [
  [new RegExp(String.raw`^var ${nome} = (React\d*\.forwardRef\()`, "m"), `var ${nome} = /* @__PURE__ */ $1`],
  [new RegExp(String.raw`^${nome}\.displayName = "${nome}";$`, "m"), ""],
];
export const CORTES_DO_ROTEADOR = [
  ...semNome("NavLink"),
  ...semNome("Form"),
  [
    /return shouldPrefetch && !isAbsolute \? \/\* @__PURE__ \*\/ React\d*\.createElement\(React\d*\.Fragment, null, link, .*?PrefetchPageLinks, \{ page: href \}\)\) : link;/,
    "return link;",
  ],
  [/if \(this\.context\) \{\s*return \/\* @__PURE__ \*\/ React\d*\.createElement\(RSCErrorHandler, \{ error \}, result\);\s*\}/, ""],
];
export const roteadorEnxuto = () => {
  let trocados = 0;
  let ssr = false;
  return {
    name: "roteador-enxuto",
    apply: "build",
    configResolved(config) {
      ssr = Boolean(config.build.ssr);
    },
    buildStart() {
      trocados = 0;
    },
    transform(codigo, id) {
      if (!/react-router[\\/]dist[\\/]production[\\/]chunk-\w+\.mjs$/.test(id) || !codigo.includes("var NavLink = ")) return null;
      let novo = codigo;
      for (const [achar, por] of CORTES_DO_ROTEADOR) {
        if (!achar.test(novo)) throw new Error(`roteador-enxuto: o react-router mudou, e este trecho não existe mais: ${achar}`);
        novo = novo.replace(achar, por);
      }
      trocados++;
      return { code: novo, map: null };
    },
    buildEnd(erro) {
      if (!erro && !ssr && trocados !== 1) {
        throw new Error(`roteador-enxuto: era para trocar 1 arquivo do react-router, e foram ${trocados} (o nome do arquivo mudou?)`);
      }
    },
  };
};

export const composicaoDaEntrada = () => ({
  name: "composicao-da-entrada",
  apply: (_, { command, isSsrBuild }) => command === "build" && !isSsrBuild,
  writeBundle(_, bundle) {
    const entrada = Object.values(bundle).find((c) => c.type === "chunk" && c.isEntry);
    if (!entrada) return;
    /* O CommonJS vira vários ids (o arquivo e os ?commonjs-...): somados pelo caminho, sem a query. */
    const soma = new Map();
    for (const [id, m] of Object.entries(entrada.modules)) {
      const caminho = id.replace(/^\0/, "").replace(raizDoProjeto(), "").replace(/\\/g, "/").replace(/\?.*$/, "");
      soma.set(caminho, (soma.get(caminho) ?? 0) + m.renderedLength);
    }
    const modulos = Object.fromEntries([...soma].filter(([, tamanho]) => tamanho > 0).sort((a, b) => b[1] - a[1]));
    const pasta = new URL("./relatorios/orcamento/", import.meta.url);
    fs.mkdirSync(pasta, { recursive: true });
    fs.writeFileSync(new URL("entrada.json", pasta), `${JSON.stringify({ arquivo: entrada.fileName, modulos }, null, 1)}\n`);
  },
});

const preloadPorRota = () => ({
  name: "preload-por-rota",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      const itens = Object.values(bundle ?? {});
      const asset = (nome) => itens.find((a) => a.type === "asset" && a.names?.includes(nome))?.fileName;
      const chunks = itens.filter((c) => c.type === "chunk");
      const entrada = chunks.find((c) => c.isEntry);
      const jaCarregados = new Set([entrada?.fileName, ...(entrada?.imports ?? [])]);
      const partes = ROTAS.map((r) => {
        const pagina = chunks.find((c) => r.pagina.test(c.facadeModuleId ?? ""));
        if (!pagina) throw new Error(`preload-por-rota: pedaço não encontrado para ${r.pagina}`);
        const modulos = [pagina.fileName, ...pagina.imports].filter((f) => !jaCarregados.has(f)).map((f) => "/" + f);
        let corpo = `m(${JSON.stringify(modulos)});`;
        if (r.hero) {
          /* Só em "/" a casca da home (#casca-home, scripts/casca-home.mjs) aparece: o index.html serve todas as rotas. */
          const pq = asset("dev-4-480.webp");
          const gr = asset("dev-4-800.webp");
          if (!pq || !gr) throw new Error("preload-por-rota: imagens do hero não encontradas no bundle");
          /* Na home, os módulos da página só são pedidos quando a imagem do hero chega (ou em 3 s): com a banda do
             celular, os ~15 modulepreload de prioridade alta atrasavam a imagem, que é o LCP da casca. Lighthouse móvel
             com throttling aplicado, no preview: LCP de 3,30 s com os módulos junto, 1,76 s com eles depois (#199). */
          corpo =
            `document.documentElement.classList.add("rota-home");` +
            `var l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.imageSrcset="/${pq} 480w, /${gr} 800w";l.imageSizes="(min-width: 768px) 45vw, 92vw";` +
            `var feito=0,ir=function(){if(!feito){feito=1;m(${JSON.stringify(modulos)})}};l.onload=ir;l.onerror=ir;setTimeout(ir,3000);document.head.appendChild(l);`;
        }
        return `if(${r.teste}){${corpo}}`;
      });
      const script = `(function(){var p=location.pathname;function m(hs){hs.forEach(function(h){var e=document.createElement("link");e.rel="modulepreload";e.href=h;document.head.appendChild(e)})}${partes.join("else ")}})()`;
      /* O logo do cabeçalho é um arquivo à parte (fora do JS, #170): o preload o pede junto com a entrada, em todas
         as rotas, para o ícone não chegar depois do texto "Learn TECH" (R19 do #170, nota 1). */
      const logo = asset("logo192.svg");
      if (!logo) throw new Error("preload-por-rota: logo192.svg não encontrado no bundle");
      /* O FocoNaTroca saiu da entrada (#152), mas tem de estar montado antes da 1ª navegação: sem isso, num clique
         antes de o pedaço chegar (150 ms no 4G, 430 ms no 3G lento), o foco ficava no body e o Voltar ia ao h1, e não
         ao card (R19 do #203). O modulepreload o pede junto com a entrada, em todas as rotas. */
      const foco = chunks.find((c) => /common[\\/]FocoNaTroca\.jsx$/i.test(c.facadeModuleId ?? ""));
      if (!foco) throw new Error("preload-por-rota: pedaço do FocoNaTroca não encontrado");
      const focoModulos = [foco.fileName, ...foco.imports].filter((f) => !jaCarregados.has(f));
      return {
        html,
        tags: [
          { tag: "script", children: script, injectTo: "head-prepend" },
          { tag: "link", attrs: { rel: "preload", as: "image", href: "/" + logo, type: "image/svg+xml" }, injectTo: "head" },
          ...focoModulos.map((f) => ({ tag: "link", attrs: { rel: "modulepreload", href: "/" + f }, injectTo: "head" })),
        ],
      };
    },
  },
});

/* A raiz do projeto, para o relatório do analyze gravar os módulos com caminho relativo (R19 do #186): sem o caminho da
   máquina, nem o nome de usuário. O padrão do visualizer é o process.cwd(), que no Windows vem com "\", enquanto os ids
   dos módulos vêm com "/", e então nada era cortado. A expressão aceita as 2 barras e ignora a caixa da letra do disco. */
const raizDoProjeto = () => {
  const partes = (globalThis.process?.cwd?.() ?? "").split(/[\\/]/).filter(Boolean);
  const raiz = partes.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\\\/]");
  return new RegExp(`(^|[\\\\/])?${raiz}[\\\\/]`, "gi");
};

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    svgr(),
    icones(),
    roteadorEnxuto(),
    preloadPorRota(),
    composicaoDaEntrada(),
    /* O relatório da composição dos pedaços só sob pedido (L2-08): `npm run analyze` (ANALYZE=1, só esse valor) gera o
       relatorios/bundle/stats.html, para ler, e o stats.json (raw-data), para o painel do bundle ler por máquina (#185).
       Os dois ficam fora do dist/, então nem uma publicação manual do dist/ os leva. O build padrão não gera nenhum. */
    ...(globalThis.process?.env?.ANALYZE === "1"
      ? [
          visualizer({
            filename: "relatorios/bundle/stats.html",
            // Abre o relatório só na máquina local; em CI (CI=true) não há navegador.
            open: !globalThis.process?.env?.CI,
            projectRoot: raizDoProjeto(),
            gzipSize: true,
            brotliSize: true,
          }),
          visualizer({
            filename: "relatorios/bundle/stats.json",
            template: "raw-data",
            projectRoot: raizDoProjeto(),
            gzipSize: true,
            brotliSize: true,
          }),
        ]
      : []),
  ],
  resolve: {
    alias:
      command === "build"
        ? [
            { find: /^react-router$/, replacement: routerProducao("index.mjs") },
            { find: /^react-router\/dom$/, replacement: routerProducao("dom-export.mjs") },
          ]
        : [],
  },
  /* Entrada de 279,6 para 269,9 kB (learn-tech#152, meta 270), sem trocar React nem roteador:
     - modulePreload: false tira o helper de preload do Vite (e o polyfill). O pré-carregamento que importa já vem
       do preload-por-rota acima (página e dependências de /, /program/... e /blog/...); nas outras rotas, os pedaços
       comuns já estão em cache depois da primeira página. LCP no celular simulado igual antes e depois (#152).
     - terser (2 passadas, módulo ES) no lugar do esbuild: cerca de 5 kB a menos, sobretudo no react-dom.
     - SVG fora do JS: o logo (1,4 kB) virava base64 na entrada; agora é um arquivo com hash, em cache, com preload.
     Atenção: o corte do modulePreload vale enquanto o CSS for um só (Tailwind). Se uma página sob demanda passar a
     importar CSS próprio, confira na documentação do Vite se o carregamento desse CSS ainda funciona (R19, nota 5). */
  build: {
    modulePreload: false,
    minify: "terser",
    terserOptions: { module: true, ecma: 2020, compress: { passes: 2 } },
    assetsInlineLimit: (arquivo) => (arquivo.endsWith(".svg") ? false : undefined),
  },
  server: {
    port: 3000,
  },
}));
