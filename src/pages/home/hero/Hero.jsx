import { useState, useEffect, useLayoutEffect } from "react";
import { IoMdPause, IoMdPlay } from "react-icons/io";
import { tirarCasca } from "../../../components/common/casca";

import Dev1P from "../../../assets/devs/dev-4-480.webp";
import Dev1G from "../../../assets/devs/dev-4-800.webp";
import Dev2P from "../../../assets/devs/dev-5-480.webp";
import Dev2G from "../../../assets/devs/dev-5-800.webp";
import Dev3P from "../../../assets/devs/dev-6-480.webp";
import Dev3G from "../../../assets/devs/dev-6-800.webp";
import Dev4P from "../../../assets/devs/dev-7-480.webp";
import Dev4G from "../../../assets/devs/dev-7-800.webp";

/* Imagens quadradas, como aparecem na tela, em 480 e 800 px: o celular baixa a menor.
   A primeira é o LCP da home e é pré-carregada pelo index.html (plugin preloadDoHero em vite.config.js),
   com o mesmo srcset e o mesmo sizes daqui. */
export const TAMANHOS_DO_HERO = "(min-width: 768px) 45vw, 92vw";
const images = [
  [Dev1P, Dev1G],
  [Dev2P, Dev2G],
  [Dev3P, Dev3G],
  [Dev4P, Dev4G],
].map(([p, g]) => ({ src: g, srcSet: `${p} 480w, ${g} 800w` }));

const CONSULTA_MENOS_MOVIMENTO = "(prefers-reduced-motion: reduce)";

// Acompanha a preferência do sistema por menos movimento (WCAG 2.2.2 e 2.3.3).
const usePrefereMenosMovimento = () => {
  const [prefere, setPrefere] = useState(
    () => typeof window !== "undefined" && window.matchMedia?.(CONSULTA_MENOS_MOVIMENTO).matches === true,
  );
  useEffect(() => {
    const consulta = window.matchMedia?.(CONSULTA_MENOS_MOVIMENTO);
    if (!consulta) return undefined;
    const aoMudar = (e) => setPrefere(e.matches);
    consulta.addEventListener("change", aoMudar);
    return () => consulta.removeEventListener("change", aoMudar);
  }, []);
  return prefere;
};

export const Hero = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const prefereMenosMovimento = usePrefereMenosMovimento();
  // null: segue a preferência do sistema; true/false: a pessoa escolheu pelo botão.
  const [pausadoPelaPessoa, setPausadoPelaPessoa] = useState(null);
  const rodando = pausadoPelaPessoa === null ? !prefereMenosMovimento : !pausadoPelaPessoa;

  /* A casca da home (learn-tech#199) sai antes da 1ª pintura do hero de verdade: as duas nunca aparecem juntas. */
  useLayoutEffect(() => {
    tirarCasca();
  }, []);

  useEffect(() => {
    if (!rodando) return undefined;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [rodando]);

  return (
    <div className="w-full md:h-screen h-auto bg-gradient-to-tr from-indigo-500/20 via-sky-700/20 via-20% to-purple-700/30 flex items-end justify-center md:px-16 sm:px-10 px-4 md:pt-0 md:pb-0 pt-cabecalho pb-4">
      <div className="w-full flex-1 flex items-center justify-between md:gap-16 gap-4 md:flex-nowrap flex-wrap md:flex-row flex-col-reverse">
        <div className="pt-[2.52rem] md:w-[45%] w-full h-auto md:space-y-8 space-y-6">
          <div className="space-y-2">
            <p className="text-lg md:text-2xl font-medium text-neutral-600">Curadoria e prática, em ordem</p>
            <h1 className="md:text-[5rem] text-5xl max-[16em]:text-[1.7rem] font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-sky-700 to-purple-700 leading-[1.3]">
              Comece a aprender
            </h1>
          </div>
          <p className="text-lg font-normal text-neutral-800 md:pr-16 pr-0">
            A internet já tem o conteúdo técnico que você precisa — espalhado, sem ordem, sem prática. Aqui ele vem organizado, comentado e
            em sequência. Acesso livre e gratuito, sem conta e sem senha.
          </p>
          <div className="w-full flex items-center gap-6 max-[19.9rem]:flex-wrap max-[19.9rem]:gap-3">
            <button
              onClick={() => document.getElementById("section-programs").scrollIntoView({ behavior: "smooth" })}
              className="md:w-fit w-1/2 max-[19.9rem]:w-full text-neutral-50 bg-gradient-to-tr from-indigo-500 via-sky-700 via-20% to-purple-700 cursor-pointer py-3 px-8 rounded-full font-semibold ease-in-out duration-300"
            >
              Comece Agora
            </button>
            <button
              onClick={() => document.getElementById("section-stats").scrollIntoView({ behavior: "smooth" })}
              className="md:w-fit w-1/2 max-[19.9rem]:w-full border border-neutral-800 cursor-pointer py-3 px-8 text-neutral-800 rounded-full font-semibold ease-in-out duration-300"
            >
              Saiba Mais
            </button>
          </div>
        </div>

        <div className="md:w-[50%] w-full aspect-square flex items-center justify-center p-4 relative">
          <div className="absolute w-64 max-w-full h-64 bg-indigo-500/10 blur-[100px] rounded-full"></div>
          <img
            fetchPriority={currentIndex === 0 ? "high" : "auto"}
            decoding="async"
            src={images[currentIndex].src}
            srcSet={images[currentIndex].srcSet}
            sizes={TAMANHOS_DO_HERO}
            width="800"
            height="800"
            alt={`Pessoa desenvolvedora estudando, imagem ${currentIndex + 1} de ${images.length}`}
            className="w-full h-full object-cover shadow-2xl
                       rounded-[30%_70%_70%_30%_/_30%_30%_70%_70%] 
                       border-2 border-indigo-500/30 
                       transition-opacity duration-1000 ease-in-out"
            key={currentIndex}
          />
          <button
            type="button"
            onClick={() => setPausadoPelaPessoa(rodando)}
            aria-label={rodando ? "Pausar a troca de imagens" : "Retomar a troca de imagens"}
            className="toque absolute bottom-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-white/90 text-indigo-800 shadow-md cursor-pointer hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          >
            {rodando ? <IoMdPause size={18} aria-hidden="true" /> : <IoMdPlay size={18} aria-hidden="true" />}
          </button>
          <div className="absolute bottom-8 flex gap-2" aria-hidden="true">
            {images.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentIndex === index ? "bg-indigo-600 w-6" : "bg-indigo-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
