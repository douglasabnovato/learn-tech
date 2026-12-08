/* dadosEstruturados.test.js — JSON-LD de artigos e programas (#131), conferido em todo o conteúdo local. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import blog from "../constants/blogData";
import { CATALOGO_LOCAL } from "./conteudo";
import { artigoJsonLd, dataHoraIso, dataPorExtenso, duracaoIso, programaJsonLd } from "./dadosEstruturados";
import { JsonLd } from "../components/common/JsonLd";

/* Relógio fixo em UTC neste arquivo: no fuso de Brasília, o dataPorExtenso sem timeZone daria o mesmo dia e o teste
   não pegaria o erro (reconferência da R19 do #205). O vitest isola cada arquivo, então os outros não mudam. */
globalThis.process.env.TZ = "UTC";

describe("Article", () => {
  it("todo artigo tem os campos que o Google pede, com endereço absoluto", () => {
    for (const post of blog) {
      const d = artigoJsonLd(post);
      expect(d["@type"]).toBe("Article");
      expect(d.headline.length, post.id).toBeGreaterThan(0);
      expect(d.headline.length).toBeLessThanOrEqual(110);
      /* Data e hora com fuso: data só com o dia dá "valor não válido" no Rich Results Test (08/12/2026). */
      expect(d.datePublished, post.id).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/);
      expect(d.dateModified, post.id).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/);
      expect(d.author.name).toBeTruthy();
      expect(d.url).toBe(`https://learn-tech-pied.vercel.app/blog/${post.id}`);
      if (d.image) expect(d.image).toMatch(/^https:\/\//);
    }
  });

  it("equipe é organização; nome de pessoa é Person", () => {
    expect(artigoJsonLd({ id: "a", title: "t", author: "Equipe learnTECH" }).author["@type"]).toBe("Organization");
    expect(artigoJsonLd({ id: "a", title: "t", author: "Ana Exemplo" }).author["@type"]).toBe("Person");
  });

  it("autor organização leva a url do site; pessoa vai sem url", () => {
    expect(artigoJsonLd({ id: "a", title: "t", author: "Equipe learnTECH" }).author.url).toBe("https://learn-tech-pied.vercel.app");
    expect(artigoJsonLd({ id: "a", title: "t" }).author.url).toBe("https://learn-tech-pied.vercel.app");
    expect(artigoJsonLd({ id: "a", title: "t", author: "Ana Exemplo" }).author).not.toHaveProperty("url");
  });
});

describe("dataHoraIso", () => {
  it("dia vira meia-noite de Brasília; data com hora fica como veio; o resto fica de fora", () => {
    expect(dataHoraIso("2026-10-28")).toBe("2026-10-28T00:00:00-03:00");
    expect(dataHoraIso("2026-10-28T09:30:00Z")).toBe("2026-10-28T09:30:00Z");
    expect(dataHoraIso("28/10/2026")).toBeUndefined();
    expect(dataHoraIso("")).toBeUndefined();
    expect(dataHoraIso(undefined)).toBeUndefined();
  });

  it("hora sem fuso ganha o de Brasília; texto depois do T fica de fora (R19 do #205)", () => {
    expect(dataHoraIso("2026-10-28T09:30:00")).toBe("2026-10-28T09:30:00-03:00");
    expect(dataHoraIso("2026-10-28T09:30")).toBe("2026-10-28T09:30-03:00");
    expect(dataHoraIso("2026-10-28T09:30:00.123+01:00")).toBe("2026-10-28T09:30:00.123+01:00");
    expect(dataHoraIso("2026-10-28Tlixo")).toBeUndefined();
  });

  it("artigo sem data não leva datePublished nem dateModified", () => {
    const d = artigoJsonLd({ id: "a", title: "t" });
    expect(d).not.toHaveProperty("datePublished");
    expect(d).not.toHaveProperty("dateModified");
  });

  it("updatedAt diferente vira o dateModified; sem ele, vale o publishedAt", () => {
    const d = artigoJsonLd({ id: "a", title: "t", publishedAt: "2026-10-28", updatedAt: "2026-11-05" });
    expect(d.datePublished).toBe("2026-10-28T00:00:00-03:00");
    expect(d.dateModified).toBe("2026-11-05T00:00:00-03:00");
    expect(artigoJsonLd({ id: "a", title: "t", publishedAt: "2026-10-28" }).dateModified).toBe("2026-10-28T00:00:00-03:00");
  });
});

describe("dataPorExtenso", () => {
  it("mostra o dia certo em Brasília, mesmo com o relógio em UTC (antes saía 27 de outubro)", () => {
    expect(dataPorExtenso("2026-10-28")).toBe("28 de outubro de 2026");
    expect(dataPorExtenso("2026-01-01")).toBe("01 de janeiro de 2026");
    expect(dataPorExtenso("2026-10-28T01:00:00Z")).toBe("27 de outubro de 2026");
  });

  it("sem data ou com data inválida, não mostra nada", () => {
    expect(dataPorExtenso(undefined)).toBeNull();
    expect(dataPorExtenso("")).toBeNull();
    expect(dataPorExtenso("ontem")).toBeNull();
    expect(dataPorExtenso("2026-13-45")).toBeNull();
    /* Dia que não existe no mês não vira o começo do mês seguinte. */
    expect(dataPorExtenso("2026-02-30")).toBeNull();
    expect(dataHoraIso("2026-02-30")).toBeUndefined();
    expect(dataHoraIso("2026-04-31T10:00:00Z")).toBeUndefined();
    expect(dataHoraIso("2028-02-29")).toBe("2028-02-29T00:00:00-03:00");
  });
});

describe("Course", () => {
  it("todo programa tem nome, descrição, quem oferece e tempo em ISO 8601", () => {
    for (const p of CATALOGO_LOCAL) {
      const d = programaJsonLd(p);
      expect(d["@type"]).toBe("Course");
      expect(d.name, String(p.id)).toBeTruthy();
      expect(d.description, String(p.id)).toBeTruthy();
      expect(d.provider.name).toBe("learnTECH");
      expect(d.timeRequired, String(p.id)).toMatch(/^PT(\d+H)?(\d+M)?$/);
      expect(d.url).toBe(`https://learn-tech-pied.vercel.app/program/${p.categoryFilter}/${p.id}`);
    }
  });

  it("converte as durações usadas no catálogo", () => {
    expect(duracaoIso("10hr e 30min")).toBe("PT10H30M");
    expect(duracaoIso("6h")).toBe("PT6H");
    expect(duracaoIso("45 min")).toBe("PT45M");
    expect(duracaoIso("")).toBeUndefined();
  });
});

describe("bloco na página", () => {
  it("é JSON válido e não fecha a tag script com texto do conteúdo", () => {
    const html = renderToStaticMarkup(<JsonLd dados={{ name: "</script><b>x</b>" }} />);
    expect(html.startsWith('<script type="application/ld+json">')).toBe(true);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    const json = html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    expect(JSON.parse(json).name).toBe("</script><b>x</b>");
  });
});
