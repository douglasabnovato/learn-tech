/* ProgramsCard.test.jsx: o card avisa antes do clique que o programa está em construção, e mostra o nível. */
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { ProgramsCard } from "./ProgramsCard";

const P = { id: 1, image: "a.webp", category: "Web", categoryFilter: "web", title: "T", lessons: "4", duration: "1h", access: "Livre" };
const card = (extra) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <ProgramsCard {...P} {...extra} />
    </MemoryRouter>,
  );

it("sem aulas, o selo é o da página do programa e não há link (learn-tech#12)", () => {
  const html = card({ status: "novidade" });
  expect(html).toContain("Em construção");
  expect(html).not.toContain("<a ");
});

it("na reserva, o programa que tem aulas não aparece como em construção", () => {
  const html = card({ status: "novidade", modulesCount: 4 });
  expect(html).toContain("Em breve");
  expect(html).not.toContain("Em construção");
});

it("com aulas, tem o link e o nível (learn-tech#11)", () => {
  const html = card({ status: "lancado", modulesCount: 4, level: "Avançado" });
  expect(html).toContain('href="/program/web/1"');
  expect(html).toContain(">Avançado<");
  expect(html).not.toMatch(/Em construção|Em breve/);
});
