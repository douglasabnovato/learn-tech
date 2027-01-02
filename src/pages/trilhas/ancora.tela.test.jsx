// @vitest-environment jsdom
/* ancora.tela.test.jsx: /trilhas#id abre na trilha, e uma âncora inválida abre no topo, sem derrubar a página. */
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import trilhas from "../../constants/trilhasData";
import { Trilhas } from "./Trilhas";

const levadoAte = vi.fn();
const abrir = (hash) =>
  render(
    <MemoryRouter initialEntries={[`/trilhas${hash}`]}>
      <Trilhas />
    </MemoryRouter>,
  );

beforeEach(() => {
  levadoAte.mockClear();
  vi.stubGlobal("fetch", () => new Promise(() => {}));
  vi.stubGlobal("scrollTo", vi.fn());
  Element.prototype.scrollIntoView = function () {
    levadoAte(this.id);
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  delete Element.prototype.scrollIntoView;
});

it.each(trilhas.itens.map((t) => t.id))("a âncora #%s leva à trilha", (id) => {
  expect(id).toMatch(/^[a-z0-9-]+$/);
  abrir(`#${id}`);
  expect(levadoAte).toHaveBeenCalledExactlyOnceWith(id);
});

it.each(["", "#%zz", "#nao-existe"])("com a âncora %j, a página abre no topo", (hash) => {
  abrir(hash);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(trilhas.titulo);
  expect(levadoAte).not.toHaveBeenCalled();
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});
