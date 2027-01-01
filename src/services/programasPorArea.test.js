import { describe, expect, it } from "vitest";
import areas from "../constants/areasData";
import { CATALOGO_LOCAL } from "./conteudo";
import { filtrarProgramas } from "./busca";
import { programasPorArea } from "./programasPorArea";

const P = (categoryFilter, category) => ({ categoryFilter, category, title: "x" });

describe("programasPorArea (learn-tech#11)", () => {
  it("conta os programas de cada categoria, com singular e plural, e pula a categoria vazia", () => {
    const links = programasPorArea({ categorias: ["web", "ia", "vazia"] }, [P("web", "Web"), P("ia", "IA"), P("web", "Web")]);
    expect(links).toEqual([
      { categoria: "web", para: "/programs?categoria=web", texto: "Ver os 2 programas de Web" },
      { categoria: "ia", para: "/programs?categoria=ia", texto: "Ver o programa de Inteligência Artificial" },
    ]);
    expect(programasPorArea({}, [P("web", "Web")])).toEqual([]);
  });

  it("no catálogo de verdade, toda categoria tem link em alguma área, e o total é o que o filtro mostra", () => {
    const links = areas.flatMap((a) => programasPorArea(a, CATALOGO_LOCAL));
    const comLink = new Set(links.map((l) => l.categoria));
    expect([...comLink].sort()).toEqual([...new Set(CATALOGO_LOCAL.map((p) => p.categoryFilter))].sort());
    for (const { para, texto } of links) {
      const total = filtrarProgramas(CATALOGO_LOCAL, "", new URLSearchParams(para.split("?")[1]).get("categoria")).length;
      expect(texto).toMatch(total === 1 ? /^Ver o programa de / : new RegExp(`^Ver os ${total} programas de `));
    }
  });
});
