import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Seo } from "../../components/common/Seo";

/* O programa existe no catálogo, mas as aulas ainda não foram publicadas (learn-tech#12). Sem conteúdo próprio, a página
   não é indexada. Ao montar, o foco vai para o título, como no NotFound: a troca de página não é anunciada sozinha. */
export const EmConstrucao = ({ titulo }) => {
  const cabeca = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    cabeca.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center pt-28 pb-6 px-6">
      <Seo titulo={`Em construção: ${titulo}`} descricao="As aulas deste programa ainda não foram publicadas." noindex />
      <p className="mb-4 rounded-full border border-amber-300 bg-amber-50 px-4 py-1 text-sm font-semibold text-amber-900">Em construção</p>
      <h1 ref={cabeca} tabIndex={-1} className="max-w-full text-3xl font-bold text-neutral-800 mb-4 break-words focus:outline-none">
        {titulo}
      </h1>
      <p className="text-gray-700 mb-6 max-w-xl">
        As aulas deste programa ainda não foram publicadas. Enquanto isso, veja os programas que já estão abertos ou conte o que você quer
        aprender.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/programs"
          className="px-6 py-3 bg-sky-700 text-white rounded-full font-semibold hover:bg-sky-800 transition-colors duration-300"
        >
          Ver programas
        </Link>
        <Link
          to="/falaae"
          className="px-6 py-3 border border-sky-700 text-sky-800 rounded-full font-semibold hover:bg-sky-50 transition-colors duration-300"
        >
          Contar o que quero aprender
        </Link>
      </div>
    </div>
  );
};

EmConstrucao.propTypes = { titulo: PropTypes.string.isRequired };
