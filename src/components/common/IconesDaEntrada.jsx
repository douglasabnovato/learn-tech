/* Ícones da carga inicial (Navbar) em SVG próprio, com os mesmos desenhos do react-icons/io.
   Assim o react-icons sai do chunk inicial e só chega com as páginas que o usam (learn-tech#152). */
export const Icone = ({ d, size = "1em", className, ...resto }) => (
  <svg
    viewBox="0 0 512 512"
    width={size}
    height={size}
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="0"
    className={className}
    aria-hidden="true"
    focusable="false"
    {...resto}
  >
    <path d={d} />
  </svg>
);

export const IconeMenu = (props) => (
  <Icone d="M64 384h384v-42.666H64V384zm0-106.666h384v-42.667H64v42.667zM64 128v42.665h384V128H64z" {...props} />
);

export const IconeFechar = (props) => (
  <Icone
    d="M405 136.798L375.202 107 256 226.202 136.798 107 107 136.798 226.202 256 107 375.202 136.798 405 256 285.798 375.202 405 405 375.202 285.798 256z"
    {...props}
  />
);
