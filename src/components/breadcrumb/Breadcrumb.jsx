import React from "react";
import { useLocation } from "react-router-dom";
import { Link } from "react-router-dom";

export const Breadcrumb = () => {
  const location = useLocation();
  const pathname = location.pathname.split("/").filter((x) => x);

  /** making a dynamic breadcrumb using the url or routes or pathname or params... */
  const breadcrumbPaths = [
    { name: "Home", link: "/" },
    ...pathname.map((segment, index) => ({
      name: segment.charAt(0).toUpperCase() + segment.slice(1),
      link: `/${pathname.slice(0, index + 1).join("/")}`,
    })),
  ];

  /* O caminho quebra em linhas quando não cabe (learn-tech#264). Cada link fica na mesma caixa que a sua barra: assim a
     barra termina a linha, e não começa a seguinte.
     No celular, o caminho de um programa já nasce com a altura de duas linhas (min-h-11): ele passa de uma para duas quando
     a Inter chega, e sem a reserva empurrava a página (CLS de 0,01 para 0,17 no programa 901, a 320 px). */
  const reserva = pathname.length > 2 ? "max-sm:min-h-11 content-start" : "";
  return (
    <div className={`w-fit flex flex-wrap items-center gap-x-2 gap-y-1 ${reserva}`}>
      {breadcrumbPaths.map((path, index) => {
        const isLast = index === breadcrumbPaths.length - 1;
        return (
          <React.Fragment key={index}>
            {isLast ? (
              <p className="md:text-base text-sm font-normal text-zinc-400">{path.name}</p>
            ) : (
              <span className="flex items-center gap-x-2">
                <Link to={path.link} className="md:text-base text-sm font-normal text-zinc-300 hover:text-zinc-100">
                  {path.name}
                </Link>
                {/** separator */}
                <span className="md:text-base text-sm font-normal text-zinc-200 ml-2">/</span>
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
