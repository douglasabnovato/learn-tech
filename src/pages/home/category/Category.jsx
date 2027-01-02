import { FaAnglesRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { CategoryCard } from "../../../components/category/CategoryCard";
import categoriasLocal from "../../../constants/categoriesData";
import { usePagina } from "../../../services/api";
import { useProgramas } from "../../../services/conteudo";
import { hidratar } from "../../../services/hidratar";
import { programasPorArea } from "../../../services/programasPorArea";

/* Cópia gerada pela API, com ícones por nome: hidratada uma vez para virar componente. */
const CATEGORIAS_LOCAIS = hidratar(categoriasLocal);

/* O endereço da categoria e o filtro dos programas só diferem num nome. */
const FILTRO_DO_SLUG = { database: "data-base" };

export const Category = () => {
  const { itens: categoriesData } = usePagina("categorias", { itens: CATEGORIAS_LOCAIS }, hidratar);
  const programas = useProgramas();
  return (
    <div className="w-full md:px-16 sm:px-10 px-4 space-y-8">
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold text-neutral-800">Categorias em destaque</h2>
        <div className="flex items-center gap-4">
          <Link
            to="/category"
            className="toque flex items-center gap-2 text-sm font-semibold text-neutral-800 hover:text-sky-800 cursor-pointer ease-in-out duration-300"
          >
            Veja todas <FaAnglesRight />
          </Link>
        </div>
      </div>
      <div className="w-full grid xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 grid-cols-1 md:gap-10 gap-5">
        {categoriesData.map((category) => (
          <CategoryCard
            key={category.slug}
            {...category}
            programas={programasPorArea({ categorias: [FILTRO_DO_SLUG[category.slug] ?? category.slug] }, programas)[0]}
          />
        ))}
      </div>
    </div>
  );
};
