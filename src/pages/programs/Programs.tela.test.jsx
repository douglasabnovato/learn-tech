// @vitest-environment jsdom
/* Programs.tela.test.jsx: a busca, o filtro e o "Ver mais", digitando e clicando de verdade (learn-tech#128 e #11). */
import { StrictMode } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CATALOGO_LOCAL } from "../../services/conteudo";
import { Programs } from "./Programs";

const Endereco = () => <p data-testid="endereco">{useLocation().search}</p>;
const abrir = (busca = "") =>
  render(
    <StrictMode>
      <MemoryRouter initialEntries={[`/programs${busca}`]}>
        <Programs />
        <Endereco />
      </MemoryRouter>
    </StrictMode>,
  );
const cartoes = () => screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent.trim());
const campo = () => screen.getByRole("textbox", { name: /^Buscar programas/ });
const filtro = () => screen.getByRole("combobox", { name: "Categoria dos programas" });
const verMais = () => screen.queryByRole("button", { name: /^Ver mais/ });
const endereco = () => new URLSearchParams(screen.getByTestId("endereco").textContent);
const daCategoria = (c) => CATALOGO_LOCAL.filter((p) => p.categoryFilter === c).map((p) => p.title);

beforeEach(() => {
  window.scrollTo = vi.fn(); // o jsdom não rola a página
  vi.spyOn(console, "warn").mockImplementation(() => {}); // sem VITE_API_URL, a lista fica na cópia local e avisa
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Programas na tela", () => {
  it('abre com 4 cartões, e cada "Ver mais" traz outros 6, sem repetir, até o botão sumir', async () => {
    abrir();
    const total = CATALOGO_LOCAL.length;
    expect(cartoes()).toHaveLength(4);
    await userEvent.click(verMais());
    expect(cartoes()).toHaveLength(10);
    await userEvent.click(verMais());
    expect(cartoes()).toHaveLength(16);
    expect(verMais().textContent).toBe(`Ver mais (${total - 16} restantes)`);
    for (let n = 16; n < total; n += 6) await userEvent.click(verMais());
    expect(verMais()).toBeNull();
    expect(cartoes().toSorted()).toEqual(CATALOGO_LOCAL.map((p) => p.title.trim()).toSorted());
  });

  it("a busca sem acento acha o título com acento, vai para o endereço e atualiza a contagem", async () => {
    abrir();
    await userEvent.type(campo(), "logica");
    expect(cartoes().length).toBeGreaterThan(0);
    expect(cartoes().some((t) => /lógica/i.test(t))).toBe(true);
    expect(endereco().get("q")).toBe("logica");
    expect(screen.getByRole("status").textContent).toBe(`Mostrando ${cartoes().length} de ${CATALOGO_LOCAL.length} programas`);
    expect(verMais()).toBeNull();
  });

  it("o filtro mostra só a categoria, e mudar o recorte volta a lista para 4", async () => {
    abrir();
    await userEvent.click(verMais());
    await userEvent.selectOptions(filtro(), "frontend");
    const esperados = daCategoria("frontend");
    expect(esperados.length).toBeGreaterThan(4);
    expect(cartoes()).toEqual(esperados.slice(0, 4));
    expect(endereco().get("categoria")).toBe("frontend");
    await userEvent.click(verMais());
    expect(cartoes()).toEqual(esperados.slice(0, 10));
  });

  it("o endereço com recorte já abre filtrado, e a busca soma ao filtro", async () => {
    abrir("?categoria=frontend");
    expect(filtro().value).toBe("frontend");
    await userEvent.type(campo(), "react");
    expect([endereco().get("categoria"), endereco().get("q")]).toEqual(["frontend", "react"]);
    expect(cartoes().length).toBeGreaterThan(0);
    for (const t of cartoes()) expect(daCategoria("frontend")).toContain(t);
  });

  it("sem resultado, a saída limpa a busca e o filtro e devolve o foco ao campo", async () => {
    abrir("?categoria=frontend");
    await userEvent.type(campo(), "zzzz");
    expect(cartoes()).toEqual([]);
    expect(screen.getByText("Nenhum programa encontrado.")).toBeTruthy();
    const limpar = within(screen.getByText("Nenhum programa encontrado.").parentElement).getByRole("button");
    await userEvent.click(limpar);
    expect(cartoes()).toHaveLength(4);
    expect([campo().value, filtro().value]).toEqual(["", "all"]);
    expect(screen.getByTestId("endereco").textContent).toBe("");
    expect(document.activeElement).toBe(campo());
  });
});

/* Fim de Programs.tela.test.jsx */
