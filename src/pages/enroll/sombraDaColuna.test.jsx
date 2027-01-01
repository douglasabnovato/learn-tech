/* sombraDaColuna.test.jsx: a sombra aparece enquanto o fim da coluna está escondido, e some quando ele aparece
   (nota da QA na R19 do learn-tech#233). Sem jsdom: o useEffect roda na hora, e o IntersectionObserver é simulado. */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { ColunaLateral } from "./ColunaLateral";

const tela = vi.hoisted(() => ({ montada: true }));
vi.mock("react", async (original) => ({
  ...(await original()),
  useEffect: (efeito) => void efeito(),
  useRef: () => ({ current: tela.montada ? {} : null }),
}));

/* O observador avisa uma vez só: no servidor, cada aviso redesenha a coluna e roda o efeito de novo. */
function abrir(fimNaTela) {
  let avisou = false;
  const Observador = vi.fn(function (avisar) {
    this.observe = () => {
      if (avisou) return;
      avisou = true;
      avisar([{ isIntersecting: fimNaTela }]);
    };
    this.disconnect = () => {};
  });
  vi.stubGlobal("IntersectionObserver", Observador);
  return { html: renderToStaticMarkup(<ColunaLateral>conteúdo</ColunaLateral>), Observador };
}
afterEach(() => {
  tela.montada = true;
  vi.unstubAllGlobals();
});

it("com o fim escondido, a sombra aparece", () => {
  expect(abrir(false).html).toContain("bg-gradient-to-t");
});

it("com o fim na tela, a sombra some", () => {
  const { html, Observador } = abrir(true);
  expect(Observador).toHaveBeenCalled();
  expect(html).toContain("conteúdo");
  expect(html).not.toContain("bg-gradient-to-t");
});

it("sem a coluna na tela, não observa nada", () => {
  tela.montada = false;
  expect(abrir(false).Observador).not.toHaveBeenCalled();
});
