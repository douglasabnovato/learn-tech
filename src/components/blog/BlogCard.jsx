import { useState } from "react";
import { Link } from "react-router-dom";
import { capaComTitulo } from "./capaComTitulo";
import { ImagemDoArtigo } from "./ImagemDoArtigo";

/* Com a arte que já traz o título, ou com a imagem recusada, fica só o fundo azul, e o título ganha uma 3ª linha, se o cartão
   tem largura para ela: em cartão estreito ou com a letra grande, ela bateria na etiqueta.
   O alt é vazio: o título está no próprio cartão, e o leitor de tela o dizia duas vezes.
   O fundo escuro atrás do título e da etiqueta: as capas têm foto clara ou o próprio título escrito, e os textos se misturavam.
   O max-h: com o celular deitado, o cartão ficava mais alto que a tela, e quem chega a ele pelo teclado não o via inteiro.
   O min-h: cabem a etiqueta e 3 linhas de título, ou a etiqueta em 2 linhas e 2 de título. Com a letra grande, a proporção sozinha deixava o título por cima da etiqueta. */
export const BlogCard = ({ blogURL, img, title, tag, nivel: Titulo = "h3" }) => {
  const [recusada, setRecusada] = useState(null);
  const soFundo = capaComTitulo(img) || recusada === img;
  return (
    <Link
      to={blogURL}
      className={`@container w-full aspect-[16/10] min-h-[9.25rem] max-h-[calc(100svh-var(--spacing-cabecalho)-1rem)] rounded-xl overflow-hidden relative group ease-in-out duration-300 ${soFundo ? "bg-gradient-to-b from-[#0c1e36] to-[#075985]" : ""}`}
    >
      {!soFundo && (
        <ImagemDoArtigo
          loading="lazy"
          decoding="async"
          src={img}
          alt=""
          onError={() => setRecusada(img)}
          className="w-full h-full object-cover object-center group-hover:scale-110 group-hover:rotate-4 ease-in-out duration-300"
        />
      )}
      <div
        className={`absolute bottom-0 left-0 w-full h-full flex items-end justify-start p-4 ${soFundo ? "" : "bg-gradient-to-t from-neutral-950 via-neutral-950/85 via-45% to-transparent to-70%"}`}
      >
        <div className="space-y-2">
          <Titulo className={`text-lg text-neutral-50 font-semibold line-clamp-2 ${soFundo ? "@min-[16.5rem]:line-clamp-3" : ""}`}>
            {title}
          </Titulo>
        </div>
      </div>
      <div className="absolute top-0 left-0 w-full p-4">
        <p className="w-fit text-sm font-normal text-sky-300 bg-neutral-950 border border-sky-300/40 px-3 py-1 inline-block">{tag}</p>
      </div>
    </Link>
  );
};
