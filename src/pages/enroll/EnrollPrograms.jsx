import { useState } from "react";
import { FaCheck, FaPlay } from "react-icons/fa";
import { useParams, Navigate } from "react-router-dom";

import { PageTopBanner } from "../../components/pageTop/PageTopBanner";

import { VideoPlayer } from "../../components/player/VideoPlayer";

import { Description } from "./Description";
import { ColunaLateral } from "./ColunaLateral";

import { NotFound } from "../error/not-found";
import { EmConstrucao } from "../error/em-construcao";
import { ConteudoIndisponivel } from "../../components/common/ConteudoIndisponivel";
import { Seo } from "../../components/common/Seo";

import { Quiz } from "./quiz/Quiz";

import { usePrograma } from "../../services/conteudo";

export const EnrollPrograms = () => {
  const { category, id } = useParams();
  const programId = Number(id);

  // Estado para rastrear qual módulo foi completo (-1 = nenhum completo yet)
  const [completedModuleIndex, setCompletedModuleIndex] = useState(-1);

  // Estado para rastrear qual módulo está sendo exibido na aba (corrige o link morto)
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);

  // Handler para quando usuário clica botão ao final de um módulo
  const handleCompleteModule = (moduleIndex) => {
    if (moduleIndex > completedModuleIndex) {
      setCompletedModuleIndex(moduleIndex);
    }
    // Avança automaticamente para a aba do próximo módulo
    setActiveModuleIndex(moduleIndex + 1);
  };

  const { programa: program, carregando, indisponivel, emConstrucao, tentarDeNovo } = usePrograma(programId);

  /* min-h-screen, como o Detail (#190): com 60vh, o rodapé subia a 60% da tela e descia quando as aulas chegavam
     (CLS de 0,400 na inscrição, learn-tech#192). */
  if (carregando && !program?.moduleContents) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center text-neutral-500" role="status">
        Carregando programa…
      </div>
    );
  }

  // API fora do ar e aulas fora da cópia local: aviso com "Tentar de novo" em vez de "não encontrada".
  if (indisponivel) return <ConteudoIndisponivel onTentarDeNovo={tentarDeNovo} />;

  if (!program) return <NotFound />;

  // Mesma URL canônica do Detail: categoria errada vai para a certa.
  const caminho = `/program/${program.categoryFilter}/${program.id}/enroll`;
  if (program.categoryFilter && category !== program.categoryFilter) {
    return <Navigate to={caminho} replace />;
  }

  if (emConstrucao) return <EmConstrucao titulo={program.title} />;

  // Cálculo de progresso agora usa a quantidade real de módulos deste programa,
  // não o número 6 cravado — funciona para qualquer curso, com qualquer contagem.
  const totalModules = program.modules?.length || 1;
  const progressPercentage = Math.round(((completedModuleIndex + 1) / totalModules) * 100);

  return (
    <div className="w-full min-h-screen flex-col space-y-16 pb-16 max-[16em]:wrap-anywhere max-[16em]:hyphens-auto max-[16em]:[hyphenate-limit-chars:8]">
      <Seo titulo={`Estudar: ${program.title}`} descricao={program.description} caminho={caminho} />
      <PageTopBanner pageTitle={program.title} program={program} />
      <div className="w-full space-y-16 md:px-16 sm:px-10 px-4">
        <div className="w-full grid md:grid-cols-5 grid-cols-1 md:gap-12 gap-10 grid-row-dense items-start">
          <div className="w-full md:col-span-3 space-y-12">
            {program.video && <VideoPlayer src={program.video} poster={program.videoPoster} />}
            <Description
              program={program}
              onCompleteModule={handleCompleteModule}
              completedModuleIndex={completedModuleIndex}
              activeModuleIndex={activeModuleIndex}
              onSelectModule={setActiveModuleIndex}
            />
          </div>
          <ColunaLateral>
            <div className="w-full border border-neutral-300 md:p-4 p-3 rounded-xl space-y-8">
              <div className="space-y-2">
                <h5 className="text-base text-neutral-600 font-medium">Seu progresso no curso</h5>
                <div className="w-full bg-indigo-500/5 border border-indigo-200 rounded-xl p-4 max-[16em]:p-2 space-y-2">
                  <div className="w-full flex max-[16em]:flex-wrap items-center justify-between">
                    <p className="text-sm text-neutral-600 font-medium">Andamento</p>
                    <p className="text-sm text-neutral-600 font-medium">{progressPercentage}% concluído</p>
                  </div>
                  <div className="relative h-2.5 bg-neutral-300 w-full mb-2 cursor-pointer rounded-full">
                    <div
                      className="absolute h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
              {program.quiz?.length > 0 && (
                <a
                  href="#quiz"
                  className="-mt-6 inline-flex items-center min-h-11 px-1 text-sm font-semibold text-sky-800 underline underline-offset-4 rounded-lg hover:text-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                >
                  Ir ao quiz
                </a>
              )}
              <div className="space-y-4">
                <h5 className="text-base text-neutral-600 font-medium">{program.curriculum || "Conteúdo do Treinamento"}</h5>
                <div className="w-full space-y-2">
                  {program.modules &&
                    program.modules.map((mod, index) => {
                      let status = "pending";
                      if (index <= completedModuleIndex) {
                        status = "completed";
                      } else if (index === completedModuleIndex + 1) {
                        status = "current";
                      }
                      const isActive = index === activeModuleIndex;

                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => setActiveModuleIndex(index)}
                          className={`w-full flex items-center justify-between gap-3 p-3 max-[16em]:p-2 rounded-lg ease-in-out duration-300 text-left ${
                            isActive
                              ? "bg-indigo-500/10 ring-1 ring-indigo-300"
                              : status === "completed"
                                ? "bg-indigo-500/5 hover:bg-indigo-500/10"
                                : "bg-transparent hover:bg-neutral-100"
                          }`}
                        >
                          <div className="flex items-center max-[16em]:flex-col max-[16em]:items-start gap-x-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                                status === "completed"
                                  ? "bg-indigo-500 text-white border-indigo-500"
                                  : status === "current"
                                    ? "bg-white text-indigo-500 border-indigo-500"
                                    : "bg-neutral-100 text-neutral-400 border-neutral-200"
                              }`}
                            >
                              {status === "completed" ? <FaCheck size={12} /> : <FaPlay size={10} />}
                            </div>
                            <span
                              className={`text-sm font-semibold flex-1 ${status === "pending" ? "text-neutral-600" : "text-neutral-800"}`}
                            >
                              {`Módulo ${mod.id}: ${mod.title}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
            <Quiz questions={program.quiz} storageKey={`quiz:${program.id}`} />
          </ColunaLateral>
        </div>
      </div>
    </div>
  );
};
