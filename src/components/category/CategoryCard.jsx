import { FaArrowRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";

/* Com programas, o card inteiro é a área do link (o after: cobre o card); sem programas, uma linha diz por quê (learn-tech#11). */
export const CategoryCard = ({ icon: Icon, gradientFrom, gradientVia, gradientTo, title, description, programas }) => {
  return (
    <div
      className={`relative w-full flex flex-col items-center justify-center gap-8 rounded-2xl bg-gradient-to-tr ${gradientFrom} ${gradientVia} ${gradientTo} px-6 py-12 transition-all ease-in-out duration-300 ${
        programas ? "hover:bg-gradient-to-tl" : ""
      }`}
    >
      <div className="w-20 h-20 flex items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 via-sky-700 via-20% to-purple-700">
        <span className="text-4xl font-bold text-neutral-50">
          <Icon />
        </span>
      </div>
      <div className="space-y-3 w-full text-center">
        <h3 className="text-2xl font-bold text-neutral-800 break-words hyphens-auto">{title}</h3>
        <p className="text-base text-neutral-700 text-center break-words">{description}</p>
        {programas ? (
          <Link
            to={programas.para}
            className="inline-flex max-w-full items-center gap-2 text-sm font-semibold text-sky-900 after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-sky-700 focus-visible:after:ring-offset-2"
          >
            {programas.texto} <FaArrowRight aria-hidden="true" className="shrink-0" />
          </Link>
        ) : (
          <p className="text-sm font-medium text-neutral-600">Ainda sem programas</p>
        )}
      </div>
    </div>
  );
};

CategoryCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  gradientFrom: PropTypes.string,
  gradientVia: PropTypes.string,
  gradientTo: PropTypes.string,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  programas: PropTypes.shape({ para: PropTypes.string.isRequired, texto: PropTypes.string.isRequired }),
};
