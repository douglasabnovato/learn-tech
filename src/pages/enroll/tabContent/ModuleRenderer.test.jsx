/* ModuleRenderer.test.jsx: os passos marcados que voltam do navegador (learn-tech#129, nota da QA na R19 do #237). */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ModuleRenderer } from "./ModuleRenderer";

const passo = (number) => ({ number, title: `Passo ${number}`, guidance: "faça" });
const MODULO = { title: "Módulo", sections: [{ title: "Seção", subsections: [passo(1), passo(2)] }] };
const ver = (feitos) => renderToStaticMarkup(<ModuleRenderer modulo={MODULO} ordem={0} feitos={feitos} onAlternarPasso={() => {}} />);

describe("ModuleRenderer: passos marcados", () => {
  it("conta e marca os passos guardados", () => {
    const html = ver([2]);
    expect(html).toContain("1 de 2 passos");
    expect(html).toContain("Passo 2: marcar como pendente");
    expect(html).toContain("Passo 1: marcar como concluído");
  });

  it("um passo que saiu do módulo não conta, nem para dar o módulo por completo", () => {
    const html = ver([1, 9]);
    expect(html).toContain("1 de 2 passos");
    expect(html).not.toContain("Todos os passos deste módulo");
    expect(ver([1, 2, 9])).toContain("Todos os passos deste módulo");
  });

  it("sem nada guardado, começa do zero", () => {
    expect(ver(undefined)).toContain("0 de 2 passos");
  });
});
