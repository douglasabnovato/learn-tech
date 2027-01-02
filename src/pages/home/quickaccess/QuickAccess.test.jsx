/* QuickAccess.test.jsx: na lista de links do leitor de tela, os dois "Veja agora" dizem para onde vão (WCAG 2.4.4). */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { QuickAccess } from "./QuickAccess";

it("cada link tem um nome próprio, que começa pelo texto visível", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <QuickAccess />
    </MemoryRouter>,
  );
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map(([, href, dentro]) => [
    href,
    dentro.replace(/<[^>]*>/g, "").trim(),
  ]);
  expect(links).toEqual([
    ["/softskills", "Veja agora: Soft Skills"],
    ["/mentorias", "Veja agora: Mentorias"],
  ]);
});
