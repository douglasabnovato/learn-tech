import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa6";
import areasLocal from "../../../constants/areasData";
import { useApi } from "../../../services/api";
import { useProgramas } from "../../../services/conteudo";
import { hidratar } from "../../../services/hidratar";
import { programasPorArea } from "../../../services/programasPorArea";
import { Seo } from "../../../components/common/Seo";

/* As áreas vêm da API (learn-tech/areas.json); areasData.js é a cópia local gerada por
   learntech-content/scripts/exportar-copias.mjs. Ícones chegam por nome e viram componente em hidratar. */
const AREAS_LOCAIS = hidratar(areasLocal);

/* Gradiente de cada área: é visual do site, por isso fica no código. */
const GRADIENTES = {
  front: "from-indigo-500 via-sky-600 to-sky-700",
  back: "from-purple-500 via-indigo-600 to-indigo-700",
  fullstack: "from-sky-500 via-purple-600 to-purple-700",
  comportamentais: "from-pink-500 via-purple-600 to-indigo-700",
  diferenciais: "from-indigo-500 via-sky-600 to-teal-600",
  "marketing-tech": "from-fuchsia-500 via-purple-600 to-indigo-700",
};

/* Desenha o ícone só quando o nome foi resolvido para componente. */
const Icone = ({ icone }) => (typeof icone === "function" || typeof icone === "object" ? React.createElement(icone) : null);
Icone.propTypes = { icone: PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.string]) };

const colorMap = {
  sky: "from-sky-500 to-sky-600",
  purple: "from-purple-500 to-purple-600",
  pink: "from-pink-500 to-pink-600",
  indigo: "from-indigo-500 to-indigo-600",
  green: "from-green-500 to-green-600",
  violet: "from-violet-500 to-violet-600",
  fuchsia: "from-fuchsia-500 to-fuchsia-600",
  blue: "from-blue-500 to-blue-600",
  amber: "from-amber-500 to-amber-600",
  rose: "from-rose-500 to-rose-600",
  teal: "from-teal-500 to-teal-600",
};

/* Só para o leitor de tela: os mesmos títulos se repetem em cada área, e este complemento diz de qual ela é. */
const NomeDaArea = ({ area }) => (area.title ? <span className="sr-only">: {area.title}</span> : null);
NomeDaArea.propTypes = { area: PropTypes.shape({ title: PropTypes.string }).isRequired };

/* "No dia a dia" e "Competências" de uma área, lado a lado no desktop. Cada lista tem o título
   como rótulo (aria-labelledby). Lista vazia ou ausente não desenha o bloco. */
const LISTAS = [
  { campo: "diaADia", titulo: "No dia a dia", marcador: "bg-sky-600" },
  { campo: "competencias", titulo: "Competências", marcador: "bg-purple-600" },
];

export const ListasDaArea = ({ area }) => {
  const listas = LISTAS.filter((l) => Array.isArray(area[l.campo]) && area[l.campo].length > 0);
  if (!listas.length) return null;
  return (
    <div className="grid md:grid-cols-2 grid-cols-1 gap-4 pt-2">
      {listas.map(({ campo, titulo, marcador }) => {
        const idTitulo = `${area.id}-${campo}`;
        return (
          <section key={campo} aria-labelledby={idTitulo} className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3">
            <h3 id={idTitulo} className="text-base font-bold text-neutral-800">
              {titulo}
              <NomeDaArea area={area} />
            </h3>
            <ul aria-labelledby={idTitulo} className="space-y-2">
              {area[campo].map((item) => (
                <li key={item} className="flex gap-3 text-neutral-700 leading-relaxed">
                  <span aria-hidden="true" className={`mt-2 h-2 w-2 shrink-0 rounded-full ${marcador}`} />
                  <span className="min-w-0 break-words hyphens-auto">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};
ListasDaArea.propTypes = {
  area: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string,
    diaADia: PropTypes.arrayOf(PropTypes.string),
    competencias: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
};

/* Os programas da área: um link por categoria, que abre /programs já filtrado (learn-tech#11). */
export const ProgramasDaArea = ({ area, programas }) => {
  const links = programasPorArea(area, programas);
  if (!links.length) return null;
  const idTitulo = `${area.id}-programas`;
  return (
    <section aria-labelledby={idTitulo} className="pt-2 space-y-3">
      <h3 id={idTitulo} className="text-base font-bold text-neutral-800">
        Programas desta área
        <NomeDaArea area={area} />
      </h3>
      <ul aria-labelledby={idTitulo} className="flex flex-wrap gap-3">
        {links.map(({ categoria, para, texto }) => (
          <li key={categoria} className="max-w-full">
            <Link
              to={para}
              className="inline-flex items-center gap-2 min-h-11 max-w-full px-4 max-[16em]:px-2 py-2 rounded-lg border border-sky-700 text-sm font-semibold text-sky-800 hover:bg-sky-50 ease-in-out duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
            >
              {texto} <FaArrowRight aria-hidden="true" className="shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
ProgramasDaArea.propTypes = {
  area: PropTypes.shape({ id: PropTypes.string.isRequired, title: PropTypes.string, categorias: PropTypes.arrayOf(PropTypes.string) })
    .isRequired,
  programas: PropTypes.array.isRequired,
};

/* O índice da página (35 telas no celular): um link por área, para o id da seção dela. */
export const IndiceDasAreas = ({ areas }) => (
  <nav aria-label="Áreas desta página" className="pt-2">
    <ul className="flex flex-wrap gap-3">
      {areas.map(({ id, title }) => (
        <li key={id} className="min-w-0 max-w-full">
          <a
            href={`#${id}`}
            className="inline-flex items-center min-h-11 max-w-full px-4 max-[16em]:px-2 py-2 rounded-full break-words border border-neutral-300 bg-white/80 text-sm font-semibold text-neutral-800 hover:border-sky-700 hover:text-sky-800 ease-in-out duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  </nav>
);
IndiceDasAreas.propTypes = {
  areas: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string.isRequired, title: PropTypes.string })).isRequired,
};

/* A faixa max-[16em] só existe com a letra do navegador aumentada (com a letra normal, seriam 256 px): nela, as palavras
   longas quebram com hífen, em vez de sair da tela. */
export const CategoriesAll = () => {
  const { dados: sections } = useApi("learn-tech/areas.json", AREAS_LOCAIS, hidratar);
  const programas = useProgramas();
  const { hash } = useLocation();

  /* Um endereço com âncora (/category#back) abre na área dela; sem âncora, no topo. */
  useEffect(() => {
    const alvo = hash ? document.getElementById(hash.slice(1)) : null;
    if (alvo) alvo.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <div className="w-full min-h-screen flex flex-col max-[16em]:wrap-anywhere max-[16em]:hyphens-auto">
      <Seo
        titulo="Categorias"
        descricao="Áreas de estudo da learnTECH: front-end, back-end, full stack, habilidades comportamentais, diferenciais e marketing tech."
      />
      {/* HERO */}
      <div className="w-full bg-gradient-to-tr from-indigo-500/20 via-sky-700/20 via-20% to-purple-700/30 md:px-16 sm:px-10 px-4 pt-topo md:pb-24 pb-16">
        <div className="max-w-4xl space-y-6">
          {/* Botão voltar */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-sky-800 cursor-pointer ease-in-out duration-300"
          >
            <FaArrowLeft /> Voltar para a Home
          </Link>

          <p className="text-lg md:text-xl font-medium text-neutral-600">O ecossistema da tecnologia</p>
          <h1 className="md:text-6xl text-4xl max-[16em]:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-sky-700 to-purple-700 leading-[1.2]">
            O que forma um desenvolvedor
          </h1>
          <p className="text-lg font-normal text-neutral-800 max-w-3xl">
            Programar é só o começo. Por trás de cada aplicação que funciona existe um conjunto de habilidades que vai muito além de
            escrever código — e é esse conjunto que separa quem digita comandos de quem constrói soluções.
          </p>
          <p className="text-base font-normal text-neutral-600 max-w-3xl">
            Este é o mapa do território. Cada área abaixo reúne as categorias que compõem o profissional de tecnologia completo — do que o
            usuário vê ao que sustenta tudo por trás.
          </p>
          <IndiceDasAreas areas={sections} />
        </div>
      </div>

      {/* SEÇÕES */}
      <div className="w-full md:px-16 sm:px-10 px-4 md:py-20 py-12 space-y-16">
        {sections.map((section, index) => {
          return (
            <div
              key={section.id}
              id={section.id}
              className="scroll-mt-4 w-full flex md:flex-row flex-col md:gap-12 gap-6 md:items-start items-center"
            >
              {/* Coluna do ícone + número. Com a letra grande no celular, o ícone vai para cima, e o título usa a largura toda.
                  O ícone é decoração: fica nos 80 px da letra normal. */}
              <div className="md:w-1/4 w-full flex md:flex-col flex-row md:items-start items-center gap-4 max-[19.9rem]:flex-col max-[19.9rem]:items-start">
                <div
                  className={`w-20 h-20 max-[19.9rem]:size-[80px] flex items-center justify-center rounded-2xl bg-gradient-to-tr ${GRADIENTES[section.id] || GRADIENTES.front} shrink-0`}
                >
                  <span className="text-4xl max-[19.9rem]:text-[36px] text-neutral-50">
                    <Icone icone={section.icon} />
                  </span>
                </div>
                <div className="min-w-0 max-w-full break-words md:space-y-1">
                  <span className="text-sm font-semibold text-neutral-600">0{index + 1}</span>
                  <h2 className="text-3xl font-bold text-neutral-800">{section.title}</h2>
                  <p className="text-base font-medium text-neutral-500">{section.subtitle}</p>
                </div>
              </div>

              {/* Coluna do conteúdo */}
              <div className="md:w-3/4 w-full space-y-5">
                {section.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg font-normal text-neutral-700 leading-relaxed">
                    {p}
                  </p>
                ))}

                {/* Cards compactos das categorias do bloco */}
                {section.cards.length > 0 && (
                  <div className="grid md:grid-cols-2 grid-cols-1 gap-4 pt-2">
                    {section.cards.map((card) => {
                      return (
                        <div
                          key={card.title}
                          className="flex items-start max-[16em]:flex-col gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 hover:border-sky-300 hover:shadow-sm transition-all ease-in-out duration-300"
                        >
                          <div
                            className={`w-12 h-12 shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-tr ${
                              colorMap[card.color] || colorMap.sky
                            }`}
                          >
                            <span className="text-xl text-neutral-50">
                              <Icone icone={card.icon} />
                            </span>
                          </div>
                          <div className="min-w-0 break-words space-y-1">
                            <h3 className="text-base font-bold text-neutral-800">{card.title}</h3>
                            <p className="text-sm text-neutral-600 leading-relaxed">{card.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <ProgramasDaArea area={section} programas={programas} />

                {/* Dia a dia e competências da área (conteúdo da API, #135) */}
                <ListasDaArea area={section} />

                {section.closing && <p className="text-lg font-medium text-neutral-800 pt-2">{section.closing}</p>}

                {/* Como começar e fontes (conteúdo da API) */}
                {section.comoComecar?.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <h3 className="text-base font-bold text-neutral-800">Como começar</h3>
                    <ul className="list-disc pl-5 space-y-1 text-neutral-700">
                      {section.comoComecar.map((passo) => (
                        <li key={passo}>{passo}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {section.ferramentas?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {section.ferramentas.map((f) => (
                      <span
                        key={f}
                        className="text-xs font-medium text-neutral-700 bg-neutral-100 border border-neutral-200 rounded-full px-3 py-1"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}

                {section.sources?.length > 0 && (
                  <p className="text-sm text-neutral-500 pt-1">
                    Fontes:{" "}
                    {section.sources
                      .filter((f) => /^https:\/\//.test(f.url))
                      .map((f, i) => (
                        <span key={f.url}>
                          {i > 0 && " · "}
                          <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-sky-800">
                            {f.label}
                            <span className="sr-only">(abre em nova aba)</span>
                          </a>
                        </span>
                      ))}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* FECHO */}
      <div className="w-full bg-gradient-to-tr from-indigo-500/20 via-sky-700/20 via-20% to-purple-700/30 md:px-16 sm:px-10 px-4 md:py-20 py-14">
        <div className="max-w-4xl space-y-6">
          <h2 className="md:text-4xl text-3xl font-bold text-neutral-800 leading-tight">
            O desenvolvedor completo não é quem domina uma dessas áreas.
          </h2>
          <p className="text-lg font-normal text-neutral-700">É quem entende que todas se conectam — e escolhe por onde começar.</p>
          <Link
            to="/programs"
            className="inline-flex items-center gap-2 text-neutral-50 bg-gradient-to-tr from-indigo-500 via-sky-700 via-20% to-purple-700 cursor-pointer py-3 px-8 rounded-full font-semibold ease-in-out duration-300 hover:opacity-90"
          >
            Explorar os conteúdos <FaArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
};
