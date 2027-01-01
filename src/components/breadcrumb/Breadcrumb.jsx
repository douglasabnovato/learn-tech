import { Fragment } from "react";
import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { nomeDaCategoria } from "../../services/nomeDaCategoria";

/* O caminho mostra os nomes das páginas, e não o endereço (learn-tech#266). /program e /program/<categoria> não são
   páginas: o primeiro passo leva à lista, e a categoria, à lista já filtrada. */
const passosDe = (program, estudando) => {
  const passos = [
    { nome: "Início", para: "/" },
    { nome: "Programas", para: "/programs" },
  ];
  if (!program) return passos;
  passos.push(
    { nome: nomeDaCategoria(program), para: `/programs?categoria=${program.categoryFilter}` },
    { nome: program.title, para: `/program/${program.categoryFilter}/${program.id}` },
  );
  return estudando ? [...passos, { nome: "Estudar" }] : passos;
};

export const Breadcrumb = ({ program }) => {
  const { pathname } = useLocation();
  const passos = passosDe(program, /\/enroll\/?$/.test(pathname));
  const atual = passos.pop();

  /* O caminho quebra em linhas quando não cabe (learn-tech#264). Ele é um texto corrido: a barra vem colada no fim do nome,
     também quando um título longo ocupa duas linhas, e a quebra só acontece depois dela (wbr).
     No celular, o caminho de um programa já nasce com a altura de duas linhas (min-h-12): ele passa de uma para duas quando
     a Inter chega, e sem a reserva empurrava a página (CLS de 0,01 para 0,17 no programa 901, a 320 px). */
  const reserva = program ? " max-sm:min-h-12" : "";
  return (
    <div className={`w-full break-words md:text-base text-sm leading-6 font-normal text-zinc-200${reserva}`}>
      {passos.map(({ nome, para }) => (
        <Fragment key={para}>
          <Link to={para} className="text-zinc-300 hover:text-zinc-100">
            {nome}
          </Link>
          {/** separator */}
          <span className="mx-2">/</span>
          <wbr />
        </Fragment>
      ))}
      <span className="text-zinc-400">{atual.nome}</span>
    </div>
  );
};

Breadcrumb.propTypes = {
  program: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    category: PropTypes.string,
    categoryFilter: PropTypes.string,
  }),
};
