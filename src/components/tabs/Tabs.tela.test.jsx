// @vitest-environment jsdom
/* Tabs.tela.test.jsx: as abas pelo clique e pelo teclado, com o foco de verdade (learn-tech#128). O HTML está no Tabs.test. */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tabs } from "./Tabs";

const ABAS = [1, 2, 3].map((n) => ({ id: `m${n}`, title: `Módulo ${n}`, content: <p>{`aula ${n}`}</p> }));
const aba = (n) => screen.getByRole("tab", { name: `Módulo ${n}` });
/* getByRole só acha o que está visível: um painel escondido não conta. */
const aulaNaTela = () => screen.getByRole("tabpanel").textContent;
afterEach(cleanup);

describe("Tabs na tela", () => {
  it("o clique troca a aba e o painel", async () => {
    render(<Tabs tabs={ABAS} />);
    expect(aulaNaTela()).toBe("aula 1");
    await userEvent.click(aba(3));
    expect(aba(3).getAttribute("aria-selected")).toBe("true");
    expect(aba(1).getAttribute("aria-selected")).toBe("false");
    expect(aulaNaTela()).toBe("aula 3");
  });

  it("as setas, Home e End trocam a aba, dão a volta e levam o foco", async () => {
    render(<Tabs tabs={ABAS} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(aba(1));
    for (const [tecla, n] of [
      ["{ArrowLeft}", 3],
      ["{ArrowRight}", 1],
      ["{ArrowRight}", 2],
      ["{End}", 3],
      ["{Home}", 1],
    ]) {
      await userEvent.keyboard(tecla);
      expect(document.activeElement, tecla).toBe(aba(n));
      expect(aulaNaTela(), tecla).toBe(`aula ${n}`);
    }
  });

  it("controlado, avisa o pai e espera por ele", async () => {
    const aoTrocar = vi.fn();
    const { rerender } = render(<Tabs tabs={ABAS} activeIndex={0} onChange={aoTrocar} />);
    await userEvent.click(aba(2));
    expect(aoTrocar).toHaveBeenCalledExactlyOnceWith(1);
    expect(aulaNaTela()).toBe("aula 1");
    rerender(<Tabs tabs={ABAS} activeIndex={1} onChange={aoTrocar} />);
    expect(aulaNaTela()).toBe("aula 2");
  });
});

/* Fim de Tabs.tela.test.jsx */
