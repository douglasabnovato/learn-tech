import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { PageTopBanner } from "../../components/pageTop/PageTopBanner";
import { ProgramsCard } from "../../components/programs/ProgramsCard";
import { useProgramas } from "../../services/conteudo";
import { nomeDaCategoria } from "../../services/nomeDaCategoria";
import { Seo } from "../../components/common/Seo";
import {
  abrirPelosNiveis,
  filtrarProgramas,
  recorteParaQuery,
  textoStatusProgramas,
  contagemProgramas,
  LIMPAR_BUSCA,
} from "../../services/busca";

/* A faixa max-[16em] só existe com a letra do navegador aumentada (com a letra normal, seriam 256 px): nela, as palavras
   longas quebram com hífen, em vez de sair da tela. */
/* A lista abre com 6 cards: fecha as fileiras de 3 e de 2 colunas, e os 4 primeiros são um de cada nível. */
const ABERTURA = 6;

export const Programs = () => {
  const programsData = useProgramas();
  const categorias = useMemo(() => [...new Map(programsData.map((p) => [p.categoryFilter, nomeDaCategoria(p)])).entries()], [programsData]);
  // O recorte (categoria e termo) mora na URL: ?categoria=web&q=react. Dá para compartilhar e o "voltar" o mantém.
  const [searchParams, setSearchParams] = useSearchParams();
  const campoBusca = useRef(null);
  const searchTerm = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("categoria") || "all";
  const atualizarRecorte = (categoria, termo) => {
    setSearchParams(new URLSearchParams(recorteParaQuery(categoria, termo)), { replace: true });
  };
  const setSearchTerm = (termo) => atualizarRecorte(selectedCategory, termo);
  const setSelectedCategory = (categoria) => atualizarRecorte(categoria, searchTerm);
  const [visibleCount, setVisibleCount] = useState(ABERTURA);

  // Resetar paginação ao mudar busca/categoria
  useEffect(() => {
    setVisibleCount(ABERTURA);
  }, [searchTerm, selectedCategory]);

  // Busca sem acento e sem diferença de maiúsculas ("logica" acha "Lógica").
  const filteredPrograms = useMemo(() => {
    const recorte = filtrarProgramas(programsData, searchTerm, selectedCategory);
    /* Sem busca nem filtro, os 4 primeiros cards são um de cada nível (learn-tech#11). */
    return recorte.length === programsData.length ? abrirPelosNiveis(recorte) : recorte;
  }, [programsData, searchTerm, selectedCategory]);

  const visiblePrograms = filteredPrograms.slice(0, visibleCount);

  return (
    <div className="w-full min-h-screen flex-col space-y-16 pb-16 max-[16em]:wrap-anywhere max-[16em]:hyphens-auto">
      <Seo
        titulo="Programas"
        descricao="Programas gratuitos de tecnologia em ordem, com prática e quiz: web, back-end, carreira, CRM e mais. Busque pelo título ou filtre por categoria."
      />
      {/* Page Top Banner section */}
      <PageTopBanner pageTitle={"Programas"} />
      {/* Programs contends */}
      <div className="space-y-8 w-full md:px-16 sm:px-10 px-4">
        {/* Busca e filtro (learn-tech#175, nota 1): abaixo de sm, cada um na largura toda, um por linha, para o texto de
            exemplo caber a 320 e 360 px. A borda neutral-500 dá 4,5:1 contra o fundo (WCAG 1.4.11); a neutral-300 dava 1,4:1.
            Rótulo visível e texto legível (learn-tech#179): o texto de exemplo some ao digitar, então cada campo tem um
            rótulo na tela (WCAG 3.3.2), que é o começo do nome acessível (2.5.3: "Buscar programas…" e "Categoria dos programas"). Sobre o fundo do foco (sky-500/5), o
            texto de exemplo neutral-600 dá 7,4:1 e o digitado neutral-800 mais que isso; o neutral-500 dava 4,3:1 e o
            exemplo com 50% de alfa, 1,9:1 (WCAG 1.4.3). O digitado fica mais escuro que o exemplo para os dois não se confundirem. */}
        <div className="w-full flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-6">
          {/* Search section */}
          <label className="w-full sm:max-w-sm flex flex-col gap-1">
            <span className="text-sm font-medium text-neutral-700">Buscar</span>
            <input
              ref={campoBusca}
              type="text"
              placeholder="Buscar programas..."
              aria-label="Buscar programas pelo título ou categoria"
              value={searchTerm} // ✅ valor controlado
              onChange={(e) => setSearchTerm(e.target.value)} // ✅ atualiza estado
              className="w-full rounded-lg px-3 h-12 bg-transparent focus:bg-sky-500/5 text-neutral-800 placeholder:text-neutral-600 border border-neutral-500 focus:border-sky-700 outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2 ease-in-out duration-300"
            />
          </label>

          {/* Filter or sort section */}
          <label className="w-full sm:w-fit sm:max-w-sm flex flex-col gap-1">
            <span className="text-sm font-medium text-neutral-700">Categoria</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Categoria dos programas"
              className="w-full rounded-lg px-3 h-12 bg-transparent focus:bg-sky-500/5 text-neutral-800 border border-neutral-500 focus:border-sky-700 outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2 ease-in-out duration-300"
            >
              <option value="all">Todas as categorias</option>
              {categorias.map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
        </div>
        {/* Programs data */}
        <section className="space-y-4">
          {/* Cabeçalho + contador */}
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold text-neutral-900">Programas</h2>
            {/* A contagem é a mensagem de status da busca e do filtro (WCAG 4.1.3): o leitor de tela anuncia só ela, e não a
                lista (a mesma solução do career#48; o bootcamps e o tools já fazem assim). */}
            <span
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="px-3 py-1 text-sm font-medium rounded-full bg-sky-100 text-sky-700 border border-sky-300"
            >
              {/* Com 0, a pílula mostra a contagem curta e o leitor de tela ouve o texto com a saída. */}
              {filteredPrograms.length === 0 ? (
                <>
                  <span aria-hidden="true">{contagemProgramas(0)}</span>
                  <span className="sr-only">{textoStatusProgramas(0)}</span>
                </>
              ) : (
                textoStatusProgramas(filteredPrograms.length, programsData.length)
              )}
            </span>
          </div>

          {/* Grid de cards */}
          <div className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 md:gap-x-10 md:gap-y-10 gap-x-5 gap-y-8">
            {visiblePrograms.length > 0 ? (
              visiblePrograms.map((program) => (
                <ProgramsCard key={program.id} {...program} voltarPara={`/programs${recorteParaQuery(selectedCategory, searchTerm)}`} />
              ))
            ) : (
              /* Com 0, uma saída na tela: limpa a busca e o filtro de uma vez (o status diz o nome do botão). */
              <div className="col-span-full flex flex-col items-center gap-4 py-6 text-center">
                <p className="text-neutral-700">Nenhum programa encontrado.</p>
                <button
                  type="button"
                  onClick={() => {
                    atualizarRecorte("all", "");
                    /* O botão some com a lista cheia: o foco vai ao campo de busca, e não ao body. */
                    campoBusca.current?.focus();
                  }}
                  className="h-11 px-5 border border-neutral-300 text-neutral-800 text-sm font-medium rounded-lg hover:bg-neutral-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
                >
                  {LIMPAR_BUSCA}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Load data */}
        {visibleCount < filteredPrograms.length && (
          <div className="w-full flex items-center justify-center">
            <button
              disabled={visibleCount >= filteredPrograms.length}
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className={`w-fit border py-3 px-8 rounded-full font-semibold cursor-pointer ease-in-out duration-300 ${
                visibleCount >= filteredPrograms.length ? "border-gray-300 text-gray-400 cursor-not-allowed" : "border-sky-800 text-sky-800"
              }`}
            >
              {visibleCount >= filteredPrograms.length
                ? "Todos carregados"
                : `Ver mais (${filteredPrograms.length - visibleCount} restantes)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
