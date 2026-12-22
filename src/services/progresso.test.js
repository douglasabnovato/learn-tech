/* progresso.test.js: o progresso do estudo guardado no navegador (learn-tech#129). O localStorage é simulado. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ajustarAosModulos,
  alternarPasso,
  aoMudarEmOutraAba,
  concluirModulo,
  gravarProgresso,
  gravarUltimoPrograma,
  lerProgresso,
  lerUltimoPrograma,
  limparProgresso,
  porcentagem,
  PROGRESSO_VAZIO,
  temProgresso,
} from "./progresso";

let dados;
beforeEach(() => {
  dados = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => dados.set(k, String(v)),
    removeItem: (k) => dados.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("progresso do programa", () => {
  it("volta igual depois de gravado, e cada programa tem o seu", () => {
    const p = { concluido: 1, ativo: 2, passos: { 0: [1, 3] } };
    gravarProgresso(7, p);
    expect(lerProgresso(7)).toEqual(p);
    expect(lerProgresso(8)).toEqual(PROGRESSO_VAZIO);
  });

  it.each([
    ["não é JSON"],
    ['"x"'],
    ["[]"],
    ["null"],
    ['{"concluido":"2","ativo":-1,"passos":[1]}'],
    ['{"concluido":1.5,"passos":{"0":"x"}}'],
  ])("dado estragado (%s) vira progresso vazio", (bruto) => {
    dados.set("progresso:7", bruto);
    expect(lerProgresso(7)).toEqual(PROGRESSO_VAZIO);
  });

  it("um campo estragado não leva os outros", () => {
    dados.set("progresso:7", '{"concluido":2,"ativo":"x","passos":{"0":[1],"1":null}}');
    expect(lerProgresso(7)).toEqual({ concluido: 2, ativo: 0, passos: { 0: [1] } });
  });

  it("com o armazenamento bloqueado, nada lança", () => {
    const falha = () => {
      throw new Error("bloqueado");
    };
    vi.stubGlobal("localStorage", { getItem: falha, setItem: falha, removeItem: falha });
    expect(lerProgresso(7)).toEqual(PROGRESSO_VAZIO);
    expect(() => gravarProgresso(7, PROGRESSO_VAZIO)).not.toThrow();
    expect(() => limparProgresso(7)).not.toThrow();
    expect(lerUltimoPrograma()).toBeNull();
  });

  it("concluir abre o próximo módulo, não diminui o progresso e para no último", () => {
    const um = concluirModulo(PROGRESSO_VAZIO, 0, 3);
    expect(um).toMatchObject({ concluido: 0, ativo: 1 });
    expect(concluirModulo({ ...um, concluido: 2 }, 0, 3)).toMatchObject({ concluido: 2, ativo: 1 });
    expect(concluirModulo(um, 2, 3)).toMatchObject({ concluido: 2, ativo: 2 });
  });

  it("um programa que perdeu módulos não passa de 100% nem abre um módulo que não existe", () => {
    const p = ajustarAosModulos({ concluido: 5, ativo: 5, passos: {} }, 3);
    expect(p).toMatchObject({ concluido: 2, ativo: 2 });
    expect(porcentagem(p.concluido, 3)).toBe(100);
    expect(porcentagem(-1, 3)).toBe(0);
    expect(porcentagem(0, 0)).toBe(0);
  });

  it("marcar e desmarcar um passo só mexe no módulo dele", () => {
    const marcado = alternarPasso(alternarPasso(PROGRESSO_VAZIO, 0, 1), 1, 1);
    expect(marcado.passos).toEqual({ 0: [1], 1: [1] });
    expect(alternarPasso(marcado, 0, 1).passos).toEqual({ 0: [], 1: [1] });
    expect(PROGRESSO_VAZIO.passos).toEqual({});
  });

  it("sabe quando há o que recomeçar, e recomeçar apaga só aquele programa", () => {
    expect(temProgresso(PROGRESSO_VAZIO)).toBe(false);
    expect(temProgresso({ ...PROGRESSO_VAZIO, passos: { 0: [] } })).toBe(false);
    expect(temProgresso({ ...PROGRESSO_VAZIO, ativo: 1 })).toBe(true);
    expect(temProgresso({ ...PROGRESSO_VAZIO, concluido: 0 })).toBe(true);
    expect(temProgresso(alternarPasso(PROGRESSO_VAZIO, 0, 1))).toBe(true);
    gravarProgresso(7, { ...PROGRESSO_VAZIO, concluido: 1 });
    gravarProgresso(8, { ...PROGRESSO_VAZIO, concluido: 1 });
    dados.set("quiz:7:respostas", "{}");
    limparProgresso(7);
    expect([...dados.keys()].sort()).toEqual(["progresso:8", "quiz:7:respostas"]);
  });

  it("avisa quando outra aba muda este programa ou limpa tudo, e para de ouvir ao sair", () => {
    const janela = new EventTarget();
    vi.stubGlobal("window", janela);
    const avisar = vi.fn();
    const mudar = (key) => janela.dispatchEvent(Object.assign(new Event("storage"), { key }));
    const parar = aoMudarEmOutraAba(7, avisar);
    gravarProgresso(7, { concluido: 1, ativo: 2, passos: {} });
    mudar("progresso:70");
    mudar("quiz:7:respostas");
    expect(avisar).not.toHaveBeenCalled();
    mudar("progresso:7");
    expect(avisar).toHaveBeenLastCalledWith({ concluido: 1, ativo: 2, passos: {} });
    dados.clear();
    mudar(null);
    expect(avisar).toHaveBeenLastCalledWith(PROGRESSO_VAZIO);
    parar();
    mudar("progresso:7");
    expect(avisar).toHaveBeenCalledTimes(2);
  });

  it("lembra o último programa aberto", () => {
    expect(lerUltimoPrograma()).toBeNull();
    gravarUltimoPrograma(7);
    gravarUltimoPrograma(9);
    expect(lerUltimoPrograma()).toBe(9);
  });
});
