/* cascas.jsx: entrada do build SSR de scripts/cascas-das-paginas.mjs. Só roda no build, nunca no navegador.
   Cada casca é a 1ª tela de uma página, feita com os mesmos componentes e a mesma cópia local que a página usa antes de
   a API responder: na troca, nada muda na tela. As caixas de fora repetem as da página, classe por classe: o teste
   compara os dois HTMLs e falha se um mudar sem o outro. */
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import blogLocal from "../constants/blogData";
import { capaNaPrevia } from "../constants/capasNaPrevia";
import trilhasLocal from "../constants/trilhasData";
import { JsonLd } from "../components/common/JsonLd";
import { Seo } from "../components/common/Seo";
import { PageTopBanner } from "../components/pageTop/PageTopBanner";
import { CATALOGO_LOCAL } from "../services/conteudo";
import { artigoJsonLd, programaJsonLd } from "../services/dadosEstruturados";
import { TopoDoPrograma } from "./detail/Detail";
import { LideDoArtigo, TopoDoArtigo } from "./home/blog/BlogOne";
import { TopoDasTrilhas } from "./trilhas/Trilhas";

/* `cabeca`: o título, a descrição, o canonical e o JSON-LD da página, feitos pelos mesmos componentes que ela usa. Quem
   lê o endereço sem rodar o JavaScript, como a prévia de um link, recebe os dados da página, e não os gerais (#131). */
const desenhar = (caminho, conteudo, { dados, capa, ...seo }) => {
  const html = (filhos) => renderToStaticMarkup(<StaticRouter location={caminho}>{filhos}</StaticRouter>);
  return {
    caminho,
    capa,
    html: html(conteudo),
    cabeca: html(
      <>
        <Seo caminho={caminho} {...seo} />
        {dados && <JsonLd dados={dados} />}
      </>,
    ),
  };
};

const trilhas = () =>
  desenhar("/trilhas", <TopoDasTrilhas {...trilhasLocal} />, { titulo: trilhasLocal.titulo, descricao: trilhasLocal.introducao });

const artigo = (post) =>
  desenhar(
    `/blog/${post.id}`,
    <div className="w-full min-h-screen max-[16em]:wrap-anywhere max-[16em]:hyphens-auto">
      <TopoDoArtigo post={post} />
      <article className="w-full md:px-16 sm:px-10 px-4 md:py-16 py-10 space-y-14 min-h-screen" aria-busy="true">
        <LideDoArtigo lide={post.lead} />
      </article>
    </div>,
    { titulo: post.title, descricao: post.lead || post.excerpt, dados: artigoJsonLd(post), capa: capaNaPrevia(post.img) },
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
    { titulo: program.title, descricao: program.description, dados: programaJsonLd(program) },
  );

/* Artigo sem lide é "em preparação", e a tela dele é outra: fica sem casca. */
export const renderizarCascas = () => [trilhas(), ...blogLocal.filter((p) => p.lead).map(artigo), ...CATALOGO_LOCAL.map(programa)];
