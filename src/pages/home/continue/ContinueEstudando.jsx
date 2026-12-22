import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";
import { useProgramas } from "../../../services/conteudo";
import { ajustarAosModulos, lerProgresso, lerUltimoPrograma, porcentagem, temProgresso } from "../../../services/progresso";

/* Atalho para o último programa aberto neste navegador (learn-tech#129). Quem nunca abriu um programa não vê nada.
   O localStorage é lido no 1º render, e não num efeito: o cartão já nasce no lugar e não empurra a página. */
export const ContinueEstudando = () => {
  const programas = useProgramas();
  const [{ id, progresso }] = useState(() => {
    const ultimo = lerUltimoPrograma();
    return { id: ultimo, progresso: ultimo === null ? null : lerProgresso(ultimo) };
  });
  const programa = id === null ? undefined : programas.find((p) => p.id === id);
  if (!programa) return null;

  const total = programa.modulesCount ?? 0;
  const { concluido } = ajustarAosModulos(progresso, total);
  const feito = porcentagem(concluido, total);
  const acao = feito === 100 ? "Rever programa" : temProgresso(progresso) ? "Continuar" : "Começar";
  return (
    <section aria-labelledby="continue-estudando" className="w-full md:px-16 sm:px-10 px-4 space-y-4">
      <h2 id="continue-estudando" className="text-2xl font-bold text-neutral-800">
        Continue estudando
      </h2>
      <Link
        to={`/program/${programa.categoryFilter}/${programa.id}/enroll`}
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-6 hover:border-sky-300 hover:shadow-sm ease-in-out duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 group"
      >
        <span className="space-y-1">
          <span className="block text-xl font-bold text-neutral-800">{programa.title}</span>
          {total > 0 && (
            <span className="block text-base text-neutral-700">
              {feito === 100 ? "Todos os módulos concluídos" : `${concluido + 1} de ${total} módulos concluídos · ${feito}%`}
            </span>
          )}
        </span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-sky-800">
          {acao} <FaArrowRight aria-hidden="true" className="group-hover:translate-x-1 ease-in-out duration-300" />
        </span>
      </Link>
    </section>
  );
};

/* Fim de ContinueEstudando.jsx */
