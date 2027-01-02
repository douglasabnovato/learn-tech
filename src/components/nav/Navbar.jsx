import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconeFechar, IconeMenu } from "../common/IconesDaEntrada";
import navLocal from "../../constants/navbarData";
import { usePagina } from "../../services/api";
import LearnTechTitle from "../logo/LearnTechTitle";
import { deveRecolher, LIMIAR_PX } from "./recolher";

/* O mesmo logo no cabeçalho e no topo do menu do celular. Com a letra a 200%, ele quebrava em duas linhas e, a 320 px,
   passava por cima do botão do menu: nessa faixa, acompanha a largura da tela e fica, no mínimo, do tamanho normal. */
const logo = (
  <Link to="/" className="toque text-lg font-semibold text-sky-700 flex items-center gap-x-2">
    <LearnTechTitle
      size="text-3xl max-[16em]:text-[min(1.875rem,9.5vw)]"
      iconSize="w-8 h-8 max-[16em]:w-4 max-[16em]:h-4"
      className="max-[16em]:gap-1"
      color="text-purple-700"
    />
  </Link>
);

const Navbar = () => {
  const { itens: navItems } = usePagina("navegacao", { itens: navLocal });
  const [isOpen, setIsOpen] = useState(false);

  const [isScrolled, setIsScrolled] = useState(false);
  // Com fonte grande, o cabeçalho se recolhe ao rolar para baixo e volta ao rolar para cima (learn-tech#168).
  const [recolhido, setRecolhido] = useState(false);
  const cabecalho = useRef(null);
  const yAnterior = useRef(0);
  const menuAberto = useRef(false);
  const botaoAbrir = useRef(null);
  menuAberto.current = isOpen;

  const location = useLocation(); // Rota atual, para destacar o item ativo

  const toggleNavbar = () => {
    setIsOpen(!isOpen);
  };

  const closeNavbar = () => {
    setIsOpen(false);
  };

  // Fechar pelo "Fechar menu" ou pelo Escape devolve o foco ao "Abrir menu". Sem isso, o botão focado some
  // com o painel e o foco cai no body (R19 do learn-tech#184). Ao seguir um link, o foco fica com a navegação.
  const fecharEVoltar = () => {
    setIsOpen(false);
    botaoAbrir.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const aoTeclar = (e) => {
      if (e.key === "Escape") fecharEVoltar();
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [isOpen]);

  // Function to handle scroll event
  const handleScroll = () => {
    const y = window.scrollY;
    setIsScrolled(y > 100);
    setRecolhido((antes) =>
      deveRecolher({
        alturaCabecalho: cabecalho.current?.offsetHeight ?? 0,
        alturaTela: window.innerHeight,
        letraGrande: window.matchMedia("(max-width: 16em)").matches,
        y,
        yAnterior: yAnterior.current,
        menuAberto: menuAberto.current,
        focoDentro: Boolean(cabecalho.current?.contains(document.activeElement)),
        recolhidoAntes: antes,
      }),
    );
    // O y de referência só anda quando o movimento passa do limiar: rolagens lentas somam até mudar o estado.
    if (Math.abs(y - yAnterior.current) >= LIMIAR_PX || y <= 0) yAnterior.current = y;
  };

  // Adding event listener on mount and removing on unmount
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div
      id="navbar"
      ref={cabecalho}
      // O fundo claro vale desde o topo da página: sobre uma capa escura, o menu não se lia.
      // O foco pelo teclado no menu traz o cabeçalho de volta.
      onFocus={() => setRecolhido(false)}
      className={`w-full h-cabecalho bg-sky-50/85 backdrop-blur-sm flex items-center justify-between md:px-16 sm:px-10 px-4 fixed top-0 transition-all ease-in-out duration-300 motion-reduce:transition-none z-50 ${
        isScrolled ? "border-b border-neutral-200" : ""
      } ${recolhido ? "-translate-y-full" : ""}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 xl:pr-16 menu:pr-6 pr-0">{logo}</div>

      {/* Hamburger Menu for Mobile */}

      <div className="menu:hidden">
        <button
          ref={botaoAbrir}
          type="button"
          onClick={toggleNavbar}
          aria-label="Abrir menu"
          aria-expanded={isOpen}
          aria-controls="menu-principal"
          className="p-2 -m-2 text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 rounded"
        >
          <IconeMenu size={28} />
        </button>
      </div>

      {/* Navbar items and buttons */}
      {/* Fechado no celular, o menu fica fora da tela e invisível: sem isso, o Tab passava por 8 links que não se veem
          (WCAG 2.4.7). Ao fechar, a visibilidade entra na transição e o menu some só no fim do deslize; ao abrir,
          fica visível na hora, para o Tab logo depois do Enter já entrar nele. */}
      <div
        id="menu-principal"
        className={`fixed menu:static top-0 right-0 h-screen menu:h-auto w-full menu:w-auto bg-sky-50 border-l menu:border-none border-neutral-300 menu:bg-transparent shadow-lg menu:shadow-none duration-300 ease-in-out transform flex-1 ${
          isOpen ? "translate-x-0 transition-transform" : "translate-x-full max-menu:invisible transition-[transform,visibility]"
        } menu:translate-x-0 z-60`}
      >
        {/* Logo and close icon Inside Toggle Menu */}
        <div className="w-full menu:hidden flex items-center justify-between px-4">
          {/* Logo */}
          {logo}

          {/* Close Icon */}
          <div className="menu:hidden flex justify-end py-6">
            <button
              type="button"
              onClick={fecharEVoltar}
              aria-label="Fechar menu"
              aria-controls="menu-principal"
              className="p-2 -m-2 text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 rounded"
            >
              <IconeFechar size={28} />
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="border-b border-neutral-300 menu:hidden"></div>

        <div className="flex-1 flex flex-col menu:flex-row items-center justify-between gap-6 p-6 menu:p-0">
          {/* Navbar items */}
          <ul className="flex flex-col menu:flex-row items-center xl:gap-7 gap-4 menu:text-base text-lg text-neutral-700 menu:font-normal font-medium">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.path}
                  onClick={closeNavbar}
                  aria-current={location.pathname === item.path ? "page" : undefined}
                  className={`toque hover:text-sky-700 ease-in-out duration-300 ${
                    location.pathname === item.path
                      ? "text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-sky-800 to-purple-700 font-semibold"
                      : ""
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
