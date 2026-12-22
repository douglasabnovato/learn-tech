/* armazenamento.js: leitura e gravação tolerantes do localStorage, usadas pelo quiz e pelo progresso dos programas.
   Em navegação anônima, com a cota cheia ou com o armazenamento bloqueado, o acesso lança: a página continua
   funcionando na sessão, só sem lembrar depois. */

/* Dado de outra versão ou editado à mão: só aceita o mesmo formato do padrão (lista ou objeto). */
export const ler = (chave, padrao) => {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return padrao;
    const valor = JSON.parse(bruto);
    if (Array.isArray(padrao)) return Array.isArray(valor) ? valor : padrao;
    return valor && typeof valor === "object" && !Array.isArray(valor) ? valor : padrao;
  } catch {
    return padrao;
  }
};

export const gravar = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    return;
  }
};

export const remover = (chave) => {
  try {
    localStorage.removeItem(chave);
  } catch {
    return;
  }
};

/* Fim de armazenamento.js */
