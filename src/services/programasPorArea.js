/* programasPorArea.js: as categorias de uma área que têm programas, com o total e o endereço já filtrado (learn-tech#11).
   O nome e o total saem do catálogo, e não da área: categoria sem programa não ganha link. */
import { recorteParaQuery } from "./busca";

export function programasPorArea(area, programas) {
  return (area.categorias ?? []).flatMap((categoria) => {
    const daCategoria = programas.filter((p) => p.categoryFilter === categoria);
    if (daCategoria.length === 0) return [];
    const nome = daCategoria[0].category;
    const total = daCategoria.length;
    return {
      categoria,
      para: `/programs${recorteParaQuery(categoria)}`,
      texto: total === 1 ? `Ver o programa de ${nome}` : `Ver os ${total} programas de ${nome}`,
    };
  });
}

/* Fim de programasPorArea.js */
