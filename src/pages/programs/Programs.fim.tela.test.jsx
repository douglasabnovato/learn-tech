// @vitest-environment jsdom
/* Programs.fim.tela.test.jsx: o "Ver mais" até o fim da lista, clicando de verdade (learn-tech#11 e #128).
 *
 * Cada clique redesenha todos os cartões abertos, 2 vezes no StrictMode: até o fim, são cerca de 500. No desenvolvimento, o
 * React guarda o rastro de cada elemento criado, e com o cartão completo o teste passava de 5 s na máquina cheia. Aqui o
 * cartão é só o título, e o 2º teste confere o cartão de verdade, uma vez para cada programa. */
import { StrictMode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CATALOGO_LOCAL } from "../../services/conteudo";
import { Programs } from "./Programs";

vi.mock("../../components/programs/ProgramsCard", () => ({ ProgramsCard: ({ title }) => <h3>{title}</h3> }));
const { ProgramsCard: CartaoDeVerdade } = await vi.importActual("../../components/programs/ProgramsCard");

const TITULOS = CATALOGO_LOCAL.map((p) => p.title.trim());
const cartoes = () => screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent.trim());
const verMais = () => screen.queryByRole("button", { name: /^Ver mais/ });

beforeEach(() => {
  window.scrollTo = vi.fn(); // o jsdom não rola a página
  vi.spyOn(console, "warn").mockImplementation(() => {}); // sem VITE_API_URL, a lista fica na cópia local e avisa
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('de 4 em diante, cada "Ver mais" traz outros 6, sem repetir, até todos os programas aparecerem e o botão sumir', async () => {
  render(
    <StrictMode>
      <MemoryRouter initialEntries={["/programs"]}>
        <Programs />
      </MemoryRouter>
    </StrictMode>,
  );
  const pessoa = userEvent.setup({ delay: null }); // sem a pausa entre os eventos do clique, que cresce com a máquina cheia
  const total = TITULOS.length;
  expect(total).toBeGreaterThan(40);
  for (let n = 4; n < total; n += 6) {
    expect(cartoes()).toHaveLength(n);
    const botao = verMais();
    expect(botao.textContent).toBe(`Ver mais (${total - n} restantes)`);
    await pessoa.click(botao);
  }
  expect(verMais()).toBeNull();
  expect(cartoes().toSorted()).toEqual(TITULOS.toSorted());
});

it("o cartão de verdade mostra o título de cada programa, num h3 só", () => {
  for (const programa of CATALOGO_LOCAL) {
    const caixa = document.createElement("div");
    caixa.innerHTML = renderToStaticMarkup(
      <MemoryRouter>
        <CartaoDeVerdade {...programa} voltarPara="/programs" />
      </MemoryRouter>,
    );
    expect([...caixa.querySelectorAll("h3")].map((h) => h.textContent.trim())).toEqual([programa.title.trim()]);
  }
});

/* Fim de Programs.fim.tela.test.jsx */
