import { FaAnglesRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { ProgramsCard } from "../../../components/programs/ProgramsCard";

import { useProgramas } from "../../../services/conteudo";

export const Programs = () => {
  const programsData = useProgramas();

  const featuredPrograms = programsData.reduce((acc, current) => {
    const x = acc.find((item) => item.categoryFilter === current.categoryFilter);
    if (!x) {
      return acc.concat([current]);
    } else {
      return acc;
    }
  }, []);

  return (
    <div id="section-programs" className="w-full md:px-15 sm:px-10 px-4 space-y-8">
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold text-neutral-800">Programas em destaque</h2>
        <div>
          <Link
            to="/programs"
            className="toque flex items-center gap-2 text-sm font-semibold text-neutral-800 hover:text-sky-800 cursor-pointer ease-in-out duration-300"
          >
            Veja todos <FaAnglesRight />
          </Link>
        </div>
      </div>
      <div className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 md:gap-10 gap-5">
        {featuredPrograms.map((program) => (
          <ProgramsCard key={program.id} {...program} />
        ))}
      </div>
    </div>
  );
};
