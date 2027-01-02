import { Link } from "react-router-dom";
import { FaAnglesRight } from "react-icons/fa6";
import blogLocal from "./../../../constants/blogData";
import { usePagina } from "../../../services/api";
import { BlogCard } from "../../../components/blog/BlogCard";

export const Blog = () => {
  const { itens: blogData } = usePagina("blog", { itens: blogLocal });
  return (
    <div className="w-full md:px-16 sm:px-10 px-4 space-y-8">
      {/** Top Section */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold text-neutral-800">Artigos em destaque</h2>
        <div>
          <Link
            to="/blogs"
            className="toque flex items-center gap-2 text-sm font-semibold text-neutral-800 hover:text-sky-800 cursor-pointer ease-in-out duration-300"
          >
            Veja Todos <FaAnglesRight />
          </Link>
        </div>
      </div>
      {/** Programs section */}
      <div className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 md:gap-x-10 md:gap-y-10 gap-x-5 gap-y-8">
        {/** Display the data */}
        {/* A home mostra os 6 primeiros; a lista completa fica em /blogs ("Veja Todos"). */}
        {blogData.slice(0, 6).map((blog, index) => (
          <BlogCard key={index} {...blog} />
        ))}
      </div>
    </div>
  );
};
