import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

/* A coluna é mais alta que a tela: presa e sem rolagem própria, ela deixava o quiz cortado embaixo até o fim da página,
   e o Tab levava o foco para fora da vista em qualquer navegador (learn-tech#233). A barra de rolagem some em alguns
   sistemas, então uma sombra embaixo avisa enquanto houver conteúdo escondido. */
export const ColunaLateral = ({ children }) => {
  const colunaRef = useRef(null);
  const fimRef = useRef(null);
  const [temMais, setTemMais] = useState(false);

  useEffect(() => {
    if (!fimRef.current) return undefined;
    const observador = new IntersectionObserver(([fim]) => setTemMais(!fim.isIntersecting), { root: colunaRef.current });
    observador.observe(fimRef.current);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      ref={colunaRef}
      className="w-full md:col-span-2 col-span-5 space-y-8 md:sticky md:top-28 md:max-h-[calc(100dvh-8rem)] md:overflow-y-auto md:scroll-pb-10 md:pr-2"
    >
      {children}
      <div ref={fimRef} className="-mt-8 !mb-0 h-px" />
      {temMais && (
        <div aria-hidden="true" className="hidden md:block sticky bottom-0 !mt-0 h-0 pointer-events-none">
          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-neutral-900/25 to-transparent" />
        </div>
      )}
    </div>
  );
};

ColunaLateral.propTypes = {
  children: PropTypes.node,
};
