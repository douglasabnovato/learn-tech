/* semCapa.js — onError da capa de programa: no lugar do ícone quebrado, fica o fundo azul das capas do learnTECH.
   A imagem vira um pixel transparente: a caixa mantém o tamanho, e o alt continua para o leitor de tela.
   Estilo direto, e não classe: quando o card passa de "Em breve" para "Aprenda", o React reescreve as classes. */
const PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

export const semCapa = ({ currentTarget: img }) => {
  if (img.src === PIXEL) return;
  img.style.background = "linear-gradient(#0c1e36, #075985)";
  img.style.filter = "none";
  img.src = PIXEL;
};

/* Fim de semCapa.js */
