import { Fragment } from "react";
import PropTypes from "prop-types";
import { FaAngleLeft } from "react-icons/fa6";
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
  const estudando = /\/enroll\/?$/.test(pathname);
  const passos = passosDe(program, estudando);
  const atual = passos.pop();
  const anterior = passos.at(-1);

  /* Abaixo de 640 px, o caminho vira um link só, para a página anterior: o caminho inteiro de um programa ocupava até 4
     linhas e repetia o título. O que não aparece (display: none) também não é lido pelo leitor de tela.
     A partir de 640 px, o caminho quebra em linhas quando não cabe (learn-tech#264). Ele é um texto corrido: a barra vem
     colada no fim do nome, e a quebra só acontece depois dela (wbr). */
  return (
    <nav aria-label="Caminho" className="w-full break-words md:text-base text-sm leading-6 font-normal text-zinc-200">
      <Link to={anterior.para} className="sm:hidden inline-flex items-center gap-2 min-h-11 text-zinc-100 underline underline-offset-4">
        <FaAngleLeft aria-hidden="true" className="shrink-0" />
        <span className="min-w-0">{program && estudando ? "Voltar ao programa" : anterior.nome}</span>
      </Link>
      <div className="hidden sm:block">
        {passos.map(({ nome, para }) => (
          <Fragment key={para}>
            <Link to={para} className="text-zinc-300 hover:text-zinc-100">
              {nome}
            </Link>
            {/** separator */}
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <wbr />
          </Fragment>
        ))}
        <span aria-current="page" className="text-zinc-400">
          {atual.nome}
        </span>
      </div>
    </nav>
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
