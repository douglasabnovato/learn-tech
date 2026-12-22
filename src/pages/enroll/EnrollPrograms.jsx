import { useEffect, useRef, useState } from "react";
import { FaCheck, FaPlay } from "react-icons/fa";
import { useParams, Navigate } from "react-router-dom";

import { PageTopBanner } from "../../components/pageTop/PageTopBanner";

import { VideoPlayer } from "../../components/player/VideoPlayer";

import { Description } from "./Description";

import { NotFound } from "../error/not-found";
import { ConteudoIndisponivel } from "../../components/common/ConteudoIndisponivel";
import { Seo } from "../../components/common/Seo";

import { Quiz } from "./quiz/Quiz";

import { usePrograma } from "../../services/conteudo";
import {
  ajustarAosModulos,
  alternarPasso,
  aoMudarEmOutraAba,
  concluirModulo,
  gravarProgresso,
  gravarUltimoPrograma,
  lerProgresso,
  limparProgresso,
  porcentagem,
  PROGRESSO_VAZIO,
  temProgresso,
} from "../../services/progresso";

/* A key por programa: sem ela, trocar de um programa para outro levaria o progresso do anterior junto. */
export const EnrollPrograms = () => {
  const { id } = useParams();
  return <Inscricao key={id} />;
};

const Inscricao = () => {
  const { category, id } = useParams();
  const programId = Number(id);

  // Módulos concluídos, módulo aberto e passos marcados, lembrados neste navegador (learn-tech#129).
  const [guardado, setGuardado] = useState(() => lerProgresso(programId));
  useEffect(() => aoMudarEmOutraAba(programId, setGuardado), [programId]);
  const andamentoRef = useRef(null);
  const [recomecos, setRecomecos] = useState(0);

  /* Depois do redesenho, e não no clique: a volta ao 1º módulo muda a altura da página, e no celular o andamento, que
     fica abaixo das aulas, ia parar fora da tela com o foco nele (R19 da UX no #237). */
  useEffect(() => {
    if (recomecos > 0) andamentoRef.current?.focus();
  }, [recomecos]);

  const { programa: program, carregando, indisponivel, tentarDeNovo } = usePrograma(programId);

  // Só um programa com aulas na tela vira o "Continue estudando" da home.
  const temAulas = program?.moduleContents?.length > 0;
  useEffect(() => {
    if (temAulas) gravarUltimoPrograma(programId);
  }, [temAulas, programId]);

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

  // Cálculo de progresso agora usa a quantidade real de módulos deste programa,
  // não o número 6 cravado — funciona para qualquer curso, com qualquer contagem.
  const totalModules = program.modules?.length || 1;
  const progresso = ajustarAosModulos(guardado, totalModules);
  const { concluido: completedModuleIndex, ativo: activeModuleIndex } = progresso;
  const progressPercentage = porcentagem(completedModuleIndex, totalModules);

  const salvar = (novo) => {
    setGuardado(novo);
    gravarProgresso(programId, novo);
  };
  const abrirModulo = (indice) => salvar({ ...progresso, ativo: indice });

  /* O botão some depois de recomeçar, então o foco vai ao andamento, que já diz 0%. O quiz tem o próprio "Reiniciar". */
  const recomecar = () => {
    if (!window.confirm("Recomeçar o programa? Os módulos concluídos e os passos marcados serão apagados. As respostas do quiz ficam."))
      return;
    limparProgresso(programId);
    setGuardado(PROGRESSO_VAZIO);
    setRecomecos((n) => n + 1);
  };

  return (
    <div className="w-full min-h-screen flex-col space-y-16 pb-16">
      <Seo titulo={`Estudar: ${program.title}`} descricao={program.description} caminho={caminho} />
      <PageTopBanner pageTitle={program.title} />
      <div className="w-full space-y-16 md:px-16 sm:px-10 px-4">
        <div className="w-full grid md:grid-cols-5 grid-cols-1 md:gap-12 gap-10 grid-row-dense items-start">
          <div className="w-full md:col-span-3 col-span-5 space-y-12">
            {program.video && <VideoPlayer src={program.video} poster={program.videoPoster} />}
            <Description
              program={program}
              onCompleteModule={(indice) => salvar(concluirModulo(progresso, indice, totalModules))}
              completedModuleIndex={completedModuleIndex}
              activeModuleIndex={activeModuleIndex}
              onSelectModule={abrirModulo}
              passosFeitos={progresso.passos}
              onAlternarPasso={(modulo, numero) => salvar(alternarPasso(progresso, modulo, numero))}
            />
          </div>
          <div className="w-full md:col-span-2 col-span-5 space-y-8 sticky top-28">
            <div className="w-full border border-neutral-300 md:p-4 p-3 rounded-xl space-y-8">
              <div className="space-y-2">
                <h5 className="text-base text-neutral-600 font-medium">Seu progresso no curso</h5>
                <div
                  ref={andamentoRef}
                  tabIndex={-1}
                  className="w-full bg-indigo-500/5 border border-indigo-200 rounded-xl p-4 space-y-2 outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
                >
                  <div className="w-full flex items-center justify-between">
                    <p className="text-sm text-neutral-600 font-medium">Andamento</p>
                    <p className="text-sm text-neutral-600 font-medium">{progressPercentage}% concluído</p>
                  </div>
                  <div className="relative h-2.5 bg-neutral-300 w-full mb-2 cursor-pointer rounded-full">
                    <div
                      className="absolute h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                  <p className="text-sm text-neutral-600">Salvo só neste navegador.</p>
                </div>
                {temProgresso(progresso) && (
                  <button
                    type="button"
                    onClick={recomecar}
                    className="min-h-11 px-1 text-sm font-semibold text-sky-800 underline underline-offset-4 rounded-lg cursor-pointer hover:text-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                  >
                    Recomeçar programa
                  </button>
                )}
              </div>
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
                          onClick={() => abrirModulo(index)}
                          className={`w-full flex items-center justify-between gap-3 p-3 rounded-lg ease-in-out duration-300 text-left ${
                            isActive
                              ? "bg-indigo-500/10 ring-1 ring-indigo-300"
                              : status === "completed"
                                ? "bg-indigo-500/5 hover:bg-indigo-500/10"
                                : "bg-transparent hover:bg-neutral-100"
                          }`}
                        >
                          <div className="flex items-center gap-x-3">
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
          </div>
        </div>
      </div>
    </div>
  );
};
