import { semCapa } from "../programs/semCapa";

/* Toda imagem de artigo passa por aqui. Parte delas vem de outro site, que às vezes recusa: no lugar do ícone quebrado, fica
   o fundo azul das capas. O pixel do semCapa é quadrado, e a proporção evita que a ilustração, de altura livre, cresça. */
const semImagem = (evento) => {
  semCapa(evento);
  evento.currentTarget.style.aspectRatio = "3 / 2";
};

/* A key: de um artigo para outro, a imagem nova não herda o estilo da que falhou. */
export const ImagemDoArtigo = ({ alt, ...resto }) => <img key={resto.src} alt={alt} {...resto} onError={semImagem} />;
