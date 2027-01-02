import { useState } from "react";
import { semCapa } from "../programs/semCapa";

/* A capa de artigo, no cartão e no topo. Parte delas vem de outro site, que às vezes recusa: no lugar do ícone quebrado, fica o
   fundo azul das capas, com o título por cima.
   A key: de um artigo para outro, a imagem nova não herda o estilo da que falhou. */
export const ImagemDoArtigo = ({ alt, ...resto }) => <img key={resto.src} alt={alt} {...resto} onError={semCapa} />;

/* A ilustração no meio do texto. Se for recusada, some com o espaço dela: um bloco azul sem título pareceria imagem carregando. */
export const IlustracaoDoArtigo = ({ src, titulo }) => {
  const [recusada, setRecusada] = useState(null);
  if (recusada === src) return null;
  return (
    <div className="max-w-3xl mx-auto space-y-2">
      <img
        loading="lazy"
        decoding="async"
        src={src}
        alt={`Ilustração — ${titulo}`}
        onError={() => setRecusada(src)}
        className="w-full aspect-[auto_3/2] rounded-2xl object-cover"
      />
    </div>
  );
};
