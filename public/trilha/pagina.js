/* pagina.js: os botões das páginas prontas da trilha. O texto já vem no HTML: sem JavaScript, só faltam o "Copiar" e o
   "Abrir todas as respostas". */
(() => {
  const botao = (texto, classe = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `guia-botao ${classe}`.trim();
    b.textContent = texto;
    return b;
  };

  /* O menu do celular fecha com Esc e devolve o foco. */
  const menu = document.querySelector(".menu-curto");
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
  document.addEventListener("click", (e) => {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });

  const sumario = document.querySelector(".guia-sumario details");
  if (sumario) {
    const larga = matchMedia("(min-width: 64rem)");
    sumario.open = larga.matches;
    larga.addEventListener("change", () => (sumario.open = larga.matches));
    sumario.addEventListener("click", (e) => {
      if (!larga.matches && e.target.closest("a")) sumario.open = false;
    });
  }

  const respostas = [...document.querySelectorAll(".guia-resposta")];
  /* O botão cuida só dos exercícios. A folha impressa abre todas. */
  const acoes = document.querySelector(".guia-acoes");
  if (acoes) {
    const doExercicio = respostas.filter((r) => acoes.parentElement.contains(r));
    const todas = botao("Abrir todas as respostas");
    const abertas = () => doExercicio.every((r) => r.open);
    const rotular = () => (todas.textContent = abertas() ? "Fechar todas as respostas" : "Abrir todas as respostas");
    todas.addEventListener("click", () => {
      const abrir = !abertas();
      doExercicio.forEach((r) => (r.open = abrir));
      rotular();
    });
    doExercicio.forEach((r) => r.addEventListener("toggle", rotular));
    acoes.append(todas);
  }
  let fechadas = [];
  addEventListener("beforeprint", () => {
    fechadas = respostas.filter((r) => !r.open);
    fechadas.forEach((r) => (r.open = true));
  });
  addEventListener("afterprint", () => fechadas.forEach((r) => (r.open = false)));

  const aviso = document.getElementById("aviso-copiar");
  if (!aviso || !navigator.clipboard) return;
  for (const caixa of document.querySelectorAll(".guia-copiavel:has(pre)")) {
    const copiar = botao("Copiar", "guia-copiar");
    copiar.addEventListener("click", async () => {
      let resultado = "Copiado";
      try {
        await navigator.clipboard.writeText(caixa.querySelector("pre").textContent);
      } catch {
        resultado = "Não copiou";
      }
      copiar.textContent = resultado;
      aviso.textContent = resultado;
      setTimeout(() => {
        copiar.textContent = "Copiar";
        aviso.textContent = "";
      }, 2000);
    });
    caixa.append(copiar);
  }
})();

/* Fim de pagina.js */
