/* biblioteca.js: a busca da lista. Sem JavaScript, a lista aparece inteira. */
(() => {
  const campo = document.getElementById("busca");
  const estado = document.getElementById("busca-estado");
  if (!campo || !estado) return;
  const indice = document.querySelector(".temas");
  const simples = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const temas = [...document.querySelectorAll(".tema")].map((secao) => ({
    secao,
    cartoes: [...secao.querySelectorAll(".cartao")].map((cartao) => ({
      cartao,
      texto: simples(`${secao.querySelector("h2").textContent} ${cartao.textContent} ${cartao.dataset.busca}`),
    })),
  }));

  const buscar = () => {
    const palavras = simples(campo.value).split(/\s+/).filter(Boolean);
    let achados = 0;
    /* Com a busca em uso, o índice sai: um tema escondido não serve de destino. */
    if (indice) indice.hidden = palavras.length > 0;
    for (const { secao, cartoes } of temas) {
      let noTema = 0;
      for (const { cartao, texto } of cartoes) {
        cartao.hidden = !palavras.every((p) => texto.includes(p));
        if (!cartao.hidden) noTema++;
      }
      secao.hidden = !noTema;
      achados += noTema;
    }
    if (!palavras.length) estado.textContent = "";
    else if (!achados) estado.textContent = "Nenhum texto encontrado. Tente uma palavra só.";
    else estado.textContent = achados === 1 ? "1 texto encontrado" : `${achados} textos encontrados`;
  };

  campo.addEventListener("input", buscar);
  campo.form.addEventListener("submit", (e) => e.preventDefault());
  /* Ao voltar para a lista, o navegador devolve o que estava escrito. */
  addEventListener("pageshow", buscar);
})();

/* Fim de biblioteca.js */
