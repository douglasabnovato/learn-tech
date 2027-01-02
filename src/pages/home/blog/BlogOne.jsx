import { useEffect, useLayoutEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaAnglesRight, FaClock, FaUser } from "react-icons/fa6";
import blogLocal from "../../../constants/blogData";
import { usePagina } from "../../../services/api";
import { NotFound } from "../../error/not-found";
import { Seo } from "../../../components/common/Seo";
import { tirarCasca } from "../../../components/common/casca";
import { JsonLd } from "../../../components/common/JsonLd";
import { artigoJsonLd, dataPorExtenso } from "../../../services/dadosEstruturados";
import { capaComTitulo } from "../../../components/blog/capaComTitulo";
import { IlustracaoDoArtigo, ImagemDoArtigo } from "../../../components/blog/ImagemDoArtigo";
import { GaleriaFotos } from "../../../components/common/GaleriaFotos";
import { useArtigo } from "../../../services/artigos";

/* O topo do artigo: também vai pronto no HTML (casca), por isso é um componente à parte. */
/* A proporção é só o mínimo: no celular, o título não cabia nela e saía pelo topo. Sem overflow-hidden, o topo cresce com
   o texto, e o pt-cabecalho deixa livre o lugar do cabeçalho fixo.
   A capa que já traz o título não entra: o título aparecia duas vezes. Fica o fundo azul dela, com a altura do texto.
   Com a letra grande no celular, a etiqueta tem linha própria: a longa descia quando a fonte do site chegava, e a tela saltava. */
export const TopoDoArtigo = ({ post, emPreparacao = false }) => {
  const soFundo = capaComTitulo(post.img);
  return (
    <div className={`relative flex items-end w-full ${soFundo ? "bg-gradient-to-b from-[#0c1e36] to-[#075985]" : "aspect-[16/7]"}`}>
      {!soFundo && (
        <>
          <ImagemDoArtigo src={post.img} alt={post.title} className="absolute inset-0 w-full h-full object-cover text-transparent" />
          {/* O fundo é escuro em toda a altura do texto: logo abaixo do cabeçalho em tela estreita, e em 65% da capa na larga. */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/70 via-[calc(100%-var(--spacing-cabecalho))] to-neutral-950/10 lg:via-65%" />
        </>
      )}
      <div
        className={`relative w-full md:px-16 sm:px-10 px-4 pb-8 ${soFundo ? "pt-topo md:pt-[calc(var(--spacing-cabecalho)+2.5rem)] md:pb-10" : "pt-cabecalho md:pb-14"}`}
      >
        <div className="max-w-3xl space-y-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-200 hover:text-white transition-colors w-fit mr-3"
          >
            <FaArrowLeft /> Voltar para a Home
          </Link>
          <span className="inline-block max-[21em]:block w-fit text-xs font-bold uppercase tracking-wide text-white bg-gradient-to-r from-indigo-500 via-sky-700 to-purple-700 rounded-full px-3 py-1">
            {post.tag}
          </span>
          <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight">{post.title}</h1>
          {!emPreparacao && (
            <div className="flex max-sm:flex-col flex-wrap sm:items-center gap-x-4 gap-y-1 text-sm text-neutral-300">
              <span className="flex items-center gap-1.5">
                <FaUser size={12} /> {post.author}
              </span>
              <span>{dataPorExtenso(post.publishedAt)}</span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <FaClock size={12} /> {post.readingTime} de leitura
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* O lide, no mesmo lugar do <article>. */
export const LideDoArtigo = ({ lide }) => (
  <div className="max-w-2xl mx-auto">
    <p className="text-xl font-medium text-neutral-700 leading-relaxed">{lide}</p>
  </div>
);

export const BlogOne = () => {
  const { itens: blogData } = usePagina("blog", { itens: blogLocal });
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  /* A casca desta página (scripts/cascas-das-paginas.mjs) sai antes da 1ª pintura do conteúdo de verdade. */
  useLayoutEffect(() => {
    tirarCasca();
  }, []);

  /* O card (título, capa e lide) desenha o topo na hora; o corpo do artigo chega sob demanda (D20). */
  const card = blogData.find((p) => p.id === id);
  const { artigo: post, carregando, erro } = useArtigo(card);
  if (!post) return <NotFound />;

  const hasFullContent = Boolean(post.lead && post.body);
  const emPreparacao = !carregando && !erro && !hasFullContent;

  /* Continue lendo: primeiro os artigos do mesmo tema (tag), depois os demais, até 3. */
  const outros = blogData.filter((p) => p.id !== post.id);
  const relatedPosts = [...outros.filter((p) => p.tag === post.tag), ...outros.filter((p) => p.tag !== post.tag)].slice(0, 3);

  return (
    <div className="w-full min-h-screen max-[16em]:wrap-anywhere max-[16em]:hyphens-auto">
      <Seo titulo={post.title} descricao={post.lead || post.excerpt} caminho={`/blog/${post.id}`} />
      <JsonLd dados={artigoJsonLd(post)} />
      {/* HERO — 1 coluna, capa em largura total */}
      <TopoDoArtigo post={post} emPreparacao={emPreparacao} />

      {erro ? (
        /* O corpo não baixou: é falha de conexão, e não artigo em preparação (learn-tech#173, Nielsen 9). O mesmo texto
           do FalhaDeCarga. O bloco usa o mesmo contêiner do <article> (o lide no mesmo lugar e a altura reservada durante
           a carga, #171), para nada se mover quando o erro aparece; o lide fica visível, e "Ver outros artigos" dá uma
           saída sem recarregar (R19 do #174, notas 1). */
        <div className="w-full min-h-screen md:px-16 sm:px-10 px-4 md:py-16 py-10 space-y-14" data-estado="erro-de-carga">
          <div className="max-w-2xl mx-auto">
            <p className="text-xl font-medium text-neutral-700 leading-relaxed">{post.lead}</p>
          </div>
          <div className="max-w-2xl mx-auto text-center space-y-4" role="alert">
            <h2 className="text-xl font-bold text-neutral-800">Uma parte do artigo não chegou</h2>
            <p className="text-neutral-700 max-w-md mx-auto">Pode ser a conexão, ou o site acabou de ganhar uma versão nova.</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-11 px-5 bg-sky-800 text-white text-sm font-medium rounded-lg hover:bg-sky-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
              >
                Recarregar
              </button>
              <Link
                to="/blogs"
                className="h-11 px-5 inline-flex items-center gap-2 border border-neutral-300 text-neutral-800 text-sm font-medium rounded-lg hover:bg-neutral-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
              >
                Ver outros artigos <FaAnglesRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : emPreparacao ? (
        /* Estado para os posts que ainda não têm conteúdo completo */
        <div className="w-full md:px-16 sm:px-10 px-4 py-20 text-center space-y-4">
          <h2 className="text-xl font-bold text-neutral-800">Este conteúdo está em preparação.</h2>
          <p className="text-neutral-600 max-w-md mx-auto">
            Estamos escrevendo este artigo com o mesmo cuidado dos outros. Volte em breve.
          </p>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-800">
            Voltar para a Home <FaAnglesRight />
          </Link>
        </div>
      ) : (
        /* Enquanto o corpo chega (D20), o artigo reserva a altura da tela: sem isso, o "Continue lendo" aparecia na tela
           e era empurrado quando o corpo chegava (CLS 0,105 a 360 px, learn-tech#171). */
        <article
          className={`w-full md:px-16 sm:px-10 px-4 md:py-16 py-10 space-y-14 ${carregando ? "min-h-screen" : ""}`}
          aria-busy={carregando || undefined}
        >
          {/* LIDE — 1 coluna, texto de abertura maior */}
          <LideDoArtigo lide={post.lead} />

          {/* CORPO PRINCIPAL — 1 coluna, largura de leitura confortável */}
          <div className="max-w-2xl mx-auto space-y-5">
            {post.body?.map((paragraph, idx) => (
              <p key={idx} className="text-base text-neutral-600 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>

          {/* DESTAQUES — grid de 3 colunas, quebra o ritmo de leitura */}
          {post.highlights && (
            <div className="max-w-4xl mx-auto space-y-6">
              <h2 className="text-lg font-bold text-neutral-800 text-center">Neste artigo, você vai entender</h2>
              <div className="grid md:grid-cols-3 grid-cols-1 gap-5">
                {post.highlights.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-2">
                    <h3 className="text-base font-bold text-neutral-800">{item.label}</h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CITAÇÃO — 1 coluna, tratamento visual diferenciado */}
          {post.quote && (
            <div className="max-w-2xl mx-auto">
              <blockquote className="relative border-l-4 border-sky-600 pl-6 py-2">
                <span className="absolute -left-2 -top-4 text-6xl text-sky-200 font-serif select-none">“</span>
                <p className="text-xl md:text-2xl font-semibold text-neutral-800 leading-snug italic">{post.quote}</p>
              </blockquote>
            </div>
          )}

          {/* CONTINUAÇÃO DO CORPO — 1 coluna */}
          {post.bodyContinued && (
            <div className="max-w-2xl mx-auto space-y-5">
              {post.bodyContinued.map((paragraph, idx) => (
                <p key={idx} className="text-base text-neutral-600 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          {/* GALERIA — fotos do artigo (campo galeria da API) */}
          {post.galeria?.length > 0 && (
            <div className="max-w-3xl mx-auto">
              <GaleriaFotos fotos={post.galeria} titulo="Galeria do artigo" />
            </div>
          )}

          {/* ILUSTRAÇÃO — 1 coluna, largura total */}
          {post.illustrationImg && <IlustracaoDoArtigo src={post.illustrationImg} titulo={post.title} />}

          {/* FONTES — aparece só quando o post tiver o campo sources */}
          {post.sources && post.sources.length > 0 && (
            <div className="max-w-2xl mx-auto space-y-2 pt-6 border-t border-neutral-200">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Fontes</p>
              <ul className="space-y-1.5">
                {post.sources.map((source, idx) => (
                  <li key={idx} className="text-xs text-neutral-500">
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="hover:text-sky-700 underline">
                      {source.label}
                      <span className="sr-only">(abre em nova aba)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      )}

      {/* ARTIGOS RELACIONADOS — grid de 3 colunas, convite a continuar lendo */}
      <div className="w-full bg-neutral-50 border-t border-neutral-200 md:px-16 sm:px-10 px-4 md:py-16 py-10">
        <h2 className="text-xl font-bold text-neutral-800 mb-8">Continue lendo</h2>
        <div className="grid md:grid-cols-3 grid-cols-1 gap-6">
          {relatedPosts.map((related) => (
            <Link
              key={related.id}
              to={related.blogURL}
              className="group rounded-2xl border border-neutral-200 bg-white overflow-hidden hover:shadow-lg transition-all duration-300"
            >
              <div className="w-full aspect-video max-h-[calc(100svh-var(--spacing-cabecalho)-8rem)] overflow-hidden">
                <ImagemDoArtigo
                  loading="lazy"
                  decoding="async"
                  src={related.img}
                  alt={related.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 space-y-2">
                <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">{related.tag}</span>
                <h3 className="text-sm font-bold text-neutral-800 leading-snug line-clamp-2">{related.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
