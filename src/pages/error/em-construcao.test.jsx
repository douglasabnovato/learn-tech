/* em-construcao.test.jsx: o programa sem aulas abre "Em construção", e não uma página vazia nem o 404 (learn-tech#12).
 * Renderiza no servidor, com a resposta da API já em cache, como ela chega ao navegador. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const estado = vi.hoisted(() => ({ atual: {} }));
vi.mock("../../services/api", async (original) => ({
  ...(await original()),
  API_URL: "https://api.example",
  useApi: (_caminho, local, adaptar) => {
    const { resposta, erro = null, carregando = false } = estado.atual;
    return { dados: resposta ? adaptar(resposta) : local, erro, carregando, tentarDeNovo: () => {} };
  },
}));
const { Detail } = await import("../detail/Detail");
const { EnrollPrograms } = await import("../enroll/EnrollPrograms");

const SEM_AULAS = { id: 9001, title: "Programa de teste", category: "Web", categoryFilter: "web", description: "Texto" };
const COM_AULAS = { ...SEM_AULAS, modules: [], moduleContents: [{ title: "Aula", sections: [] }] };
const render = (rota) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/program/:category/:id" element={<Detail />} />
        <Route path="/program/:category/:id/enroll" element={<EnrollPrograms />} />
      </Routes>
    </MemoryRouter>,
  );
const ROTAS = ["/program/web/9001", "/program/web/9001/enroll"];

describe("programa em construção (learn-tech#12)", () => {
  beforeEach(() => {
    estado.atual = {};
  });

  it.each(ROTAS)("%s: sem aulas, diz que está em construção, com o nome do programa e duas saídas", (rota) => {
    estado.atual = { resposta: SEM_AULAS };
    const html = render(rota);
    expect(html).toContain("Em construção");
    expect(html).toMatch(/<h1[^>]*>Programa de teste<\/h1>/);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('href="/programs"');
    expect(html).toMatch(/href="\/falaae"[^>]*>Contar o que quero aprender</);
    expect(html).not.toContain("Página não encontrada");
  });

  it.each(ROTAS)("%s: marcado como novidade, mas com aulas, abre o programa", (rota) => {
    estado.atual = { resposta: { ...COM_AULAS, status: "novidade" } };
    expect(render(rota)).not.toContain("Em construção");
  });

  it.each(ROTAS)("%s: com aulas, abre o programa", (rota) => {
    estado.atual = { resposta: COM_AULAS };
    expect(render(rota)).not.toContain("Em construção");
  });

  it.each(ROTAS)("%s: id que não existe é 404, e API fora do ar ou carregando não é construção", (rota) => {
    estado.atual = { erro: Object.assign(new Error("404"), { status: 404 }) };
    expect(render(rota)).toContain("Página não encontrada");
    const real = rota.replace("9001", "2");
    estado.atual = { erro: new Error("fora") };
    expect(render(real)).not.toContain("Em construção");
    estado.atual = { carregando: true };
    expect(render(real)).not.toContain("Em construção");
  });
});

/* Fim de em-construcao.test.jsx */
