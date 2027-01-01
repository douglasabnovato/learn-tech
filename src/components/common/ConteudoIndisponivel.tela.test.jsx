// @vitest-environment jsdom
/* ConteudoIndisponivel.tela.test.jsx: o clique em "Tentar de novo" e o link da saída (learn-tech#128). */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { ConteudoIndisponivel } from "./ConteudoIndisponivel";

afterEach(cleanup);
const abrir = (props) =>
  render(
    <MemoryRouter initialEntries={["/program/web/999"]}>
      <Routes>
        <Route path="/program/:categoria/:id" element={<ConteudoIndisponivel {...props} />} />
        <Route path="/programs" element={<p>lista de programas</p>} />
      </Routes>
    </MemoryRouter>,
  );

it.each([{}, { compacto: true }])('"Tentar de novo" chama a busca a cada clique e pelo teclado (%o)', async (props) => {
  const tentar = vi.fn();
  abrir({ ...props, onTentarDeNovo: tentar });
  await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(tentar).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{Enter}");
  expect(tentar).toHaveBeenCalledTimes(2);
});

it("o link leva à lista de programas", async () => {
  abrir({});
  await userEvent.click(screen.getByRole("link", { name: "Ver todos os programas" }));
  expect(screen.getByText("lista de programas")).toBeTruthy();
});

/* Fim de ConteudoIndisponivel.tela.test.jsx */
