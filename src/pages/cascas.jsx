/* cascas.jsx: entrada do build SSR de scripts/cascas-das-paginas.mjs. Só roda no build, nunca no navegador.
   Cada casca é a 1ª tela de uma página, feita com os mesmos componentes e a mesma cópia local que a página usa antes de
   a API responder: na troca, nada muda na tela. As caixas de fora repetem as da página, classe por classe: o teste
   compara os dois HTMLs e falha se um mudar sem o outro. */
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import blogLocal from "../constants/blogData";
import trilhasLocal from "../constants/trilhasData";
import { PageTopBanner } from "../components/pageTop/PageTopBanner";
import { CATALOGO_LOCAL } from "../services/conteudo";
import { TopoDoPrograma } from "./detail/Detail";
import { LideDoArtigo, TopoDoArtigo } from "./home/blog/BlogOne";
import { TopoDasTrilhas } from "./trilhas/Trilhas";

const desenhar = (caminho, conteudo) => ({
  caminho,
  html: renderToStaticMarkup(<StaticRouter location={caminho}>{conteudo}</StaticRouter>),
});

const trilhas = () => desenhar("/trilhas", <TopoDasTrilhas {...trilhasLocal} />);

const artigo = (post) =>
  desenhar(
    `/blog/${post.id}`,
    <>
      <TopoDoArtigo post={post} />
      <article className="w-full md:px-16 sm:px-10 px-4 md:py-16 py-10 space-y-14 min-h-screen" aria-busy="true">
        <LideDoArtigo lide={post.lead} />
      </article>
    </>,
  );

const programa = (program) =>
  desenhar(
    `/program/${program.categoryFilter}/${program.id}`,
    <div className="w-full min-h-screen flex-col space-y-16 pb-16 max-[16em]:wrap-anywhere max-[16em]:hyphens-auto">
      <PageTopBanner pageTitle={program.title} program={program} />
      <div className="w-full space-y-16 md:px-16 sm:px-10 px-4">
        <div className="w-full grid md:grid-cols-5 grid-cols-1 md:gap-16 gap-10 grid-flow-row-dense items-start">
          <div className="w-full md:col-span-3 space-y-12">
            <TopoDoPrograma program={program} />
          </div>
        </div>
      </div>
    </div>,
  );

/* Artigo sem lide é "em preparação", e a tela dele é outra: fica sem casca. */
export const renderizarCascas = () => [trilhas(), ...blogLocal.filter((p) => p.lead).map(artigo), ...CATALOGO_LOCAL.map(programa)];
