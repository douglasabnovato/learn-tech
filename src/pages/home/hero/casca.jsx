/* casca.jsx: entrada do build SSR de scripts/casca-home.mjs (learn-tech#199). Só roda no build, nunca no navegador. */
import { renderToStaticMarkup } from "react-dom/server";
import { Hero } from "./Hero";

export const renderizarHero = () => renderToStaticMarkup(<Hero />);
