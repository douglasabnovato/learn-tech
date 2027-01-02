import { useEffect } from "react";
import PropTypes from "prop-types";
import { Breadcrumb } from "../breadcrumb/Breadcrumb";
import fundoP from "./../../assets/page-top-bg-800.webp";
import fundoM from "./../../assets/page-top-bg-1600.webp";
import fundoG from "./../../assets/page-top-bg-2560.webp";

/* A altura é de um quarto da largura, e cresce se o título não couber: com aspect-ratio, no tablet em pé, o começo dele ficava
   atrás do cabeçalho fixo.

   O fundo é o LCP do programa e das listas (D19, 20/11/2026). Antes era um background-image de 11520 px (140 KB);
   agora é uma <img> com srcset de 800 a 2560 px (de 1 a 7 KB), que o navegador prioriza. O original fica em
   assets/originals/page-top-bg.webp. */
export const PageTopBanner = ({ pageTitle, program }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full md:min-h-[25vw] flex justify-center flex-col md:pt-cabecalho pt-28 md:pb-0 md:px-16 sm:px-10 px-4 relative overflow-hidden max-[16em]:wrap-anywhere max-[16em]:hyphens-auto">
      <img
        src={fundoM}
        srcSet={`${fundoP} 800w, ${fundoM} 1600w, ${fundoG} 2560w`}
        sizes="100vw"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-left"
      />
      <div className="absolute w-full h-full top-0 left-0 bg-gradient-to-b from-zinc-50 via-zinc-100/40 to-zinc-950/60 opacity-50 z-10"></div>
      <div className="space-y-3 z-20 relative py-3">
        {/* O banner corta o que sobra. Em tela estreita para a letra, o título diminui até a palavra mais longa ("Autoconhecimento")
            caber; a partir de 355 px, com a letra normal, ele tem os 36 px de sempre. */}
        <h1 className="text-[min(2.25rem,calc(11.2vw-0.22rem))]/[1.1112] max-[16em]:text-2xl wrap-break-word font-bold text-zinc-50">
          {pageTitle}
        </h1>
        <Breadcrumb program={program} />
      </div>
    </div>
  );
};

PageTopBanner.propTypes = { pageTitle: PropTypes.string.isRequired, program: PropTypes.object };
