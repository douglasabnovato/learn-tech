/* capaComTitulo.js: diz se a arte da capa já traz o título escrito. No cartão, o título vai por cima da capa, e com essa arte
   ele aparecia duas vezes. A pasta das capas do blog é de artes com título; a exceção fica na lista.
   O capaComTitulo.test.jsx avisa quando uma capa nova da pasta ainda não foi olhada. */
const PASTA = "/media/learn-tech/blog/";
const SEM_TITULO = ["hack-dev-rotina-e-trilha-para-a-primeira-vaga"];

export const capaComTitulo = (img = "") => img.includes(PASTA) && !SEM_TITULO.some((nome) => img.endsWith(`/${nome}.webp`));
