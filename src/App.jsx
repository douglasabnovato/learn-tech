import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/nav/Navbar";
import { LimiteDeErro } from "./components/common/LimiteDeErro";

/* As páginas carregam sob demanda. Se o pedaço de uma delas não baixar, o LimiteDeErro mostra "Recarregar" em vez
   da tela branca, e o erro é esquecido quando a pessoa navega para outro caminho (revisão R19, #154-2). */
function LimiteDasPaginas({ children }) {
  const { pathname } = useLocation();
  return <LimiteDeErro chave={pathname}>{children}</LimiteDeErro>;
}

// Páginas carregadas sob demanda
/* O botão "Voltar ao topo" só aparece depois de rolar: ele sai da entrada e chega junto com a página. */
const ScrollToTop = lazy(() => import("./components/common/ScrollToTop").then((m) => ({ default: m.ScrollToTop })));
/* O foco na troca de rota (#194) também sai da entrada (learn-tech#152, meta 270 kB). Ele só age a partir da 2ª rota,
   e o pedaço dele chega logo depois da 1ª pintura, antes do primeiro clique. Na 1ª carga ele não move o foco, então
   montar um pouco depois não muda nada para quem usa leitor de tela. */
const FocoNaTroca = lazy(() => import("./components/common/FocoNaTroca").then((m) => ({ default: m.FocoNaTroca })));
/* Uma página sob demanda: o import() do pedaço e o export nomeado que vira o default do lazy(). */
const pagina = (carregar, nome) => lazy(() => carregar().then((modulo) => ({ default: modulo[nome] })));

const Home = pagina(() => import("./pages/home/Home"), "Home");

const Softskills = pagina(() => import("./pages/home/quickaccess/softskills/Softskills"), "Softskills");

const Mentorias = pagina(() => import("./pages/home/quickaccess/mentorias/Mentorias"), "Mentorias");

const Trilhas = pagina(() => import("./pages/trilhas/Trilhas"), "Trilhas");

const Programs = pagina(() => import("./pages/programs/Programs"), "Programs");

const Detail = pagina(() => import("./pages/detail/Detail"), "Detail");

const CategoriesAll = pagina(() => import("./pages/home/category/CategoriesAll"), "CategoriesAll");

const EnrollPrograms = pagina(() => import("./pages/enroll/EnrollPrograms"), "EnrollPrograms");

/* Rodapé sob demanda (learn-tech#152): ele fica abaixo da dobra, então sai da entrada e chega logo depois.
   Sem fallback: entra no fim da página e não empurra nada que já está na tela. */
const Footer = lazy(() => import("./components/footer/Footer"));

const NotFound = pagina(() => import("./pages/error/not-found"), "NotFound");

const Recursos = pagina(() => import("./pages/recursos/Recursos"), "Recursos");

const Conheca = pagina(() => import("./pages/conheca/Conheca"), "Conheca");

const About = pagina(() => import("./pages/about/About"), "About");

const Blogs = pagina(() => import("./pages/home/blog/Blogs"), "Blogs");

const BlogOne = pagina(() => import("./pages/home/blog/BlogOne"), "BlogOne");

const FalaAe = pagina(() => import("./pages/falaae/FalaAe"), "FalaAe");

const Aprender = pagina(() => import("./pages/aprender/Aprender"), "Aprender");

const Carreiras = pagina(() => import("./pages/career/Career"), "Carreiras");

const Termos = pagina(() => import("./pages/docs/Termos"), "Termos");

const Privacy = pagina(() => import("./pages/docs/Privacidade"), "Privacy");

/* Cada endereço e a sua página. Em lista, e não em 19 <Route>, a entrada fica menor (learn-tech#152).
   Rota nova entra aqui e no vercel.json: o rotasVercel.test.js confere. */
const ROTAS = [
  ["/", Home],
  ["/programs", Programs],
  ["/trilhas", Trilhas],
  ["/privacy", Privacy],
  ["/terms", Termos],
  ["/careers", Carreiras],
  ["/aprender", Aprender],
  ["/blogs", Blogs],
  ["/blog/:id", BlogOne],
  ["/softskills", Softskills],
  ["/mentorias", Mentorias],
  ["/resources", Recursos],
  ["/conheca", Conheca],
  ["/about", About],
  ["/falaae", FalaAe],
  ["/category", CategoriesAll],
  ["/program/:category/:id/enroll", EnrollPrograms],
  ["/program/:category/:id", Detail],
  ["*", NotFound],
];

/* Uma parte que não é essencial: chega sob demanda e, se o pedaço dela não baixar, só ela some. */
const SemAviso = ({ children }) => (
  <LimiteDeErro silencioso>
    <Suspense fallback={null}>{children}</Suspense>
  </LimiteDeErro>
);

function App() {
  return (
    <Router>
      {/* A cada troca de rota, o foco vai para o h1 da nova página, e o leitor de tela anuncia a troca (#194). */}
      <SemAviso>
        <FocoNaTroca />
      </SemAviso>
      <main className="w-full bg-neutral-50 flex min-h-screen flex-col text-neutral-500">
        {/* Navbar section */}
        <Navbar />

        {/* Routes */}
        {/* O fallback ocupa a tela inteira: com 60vh, o rodapé aparecia no meio da tela enquanto a página
              carregava e era empurrado para baixo quando ela chegava (CLS 0,40 no celular, #142). */}
        <LimiteDasPaginas>
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Carregando...</div>}>
            <Routes>
              {ROTAS.map(([caminho, Pagina]) => (
                <Route key={caminho} path={caminho} element={<Pagina />} />
              ))}
            </Routes>
          </Suspense>
        </LimiteDasPaginas>

        {/* Footer Section: se o pedaço do rodapé não baixar, a página segue sem ele (revisão R19, #154-1). */}
        <SemAviso>
          <Footer />
        </SemAviso>

        {/* Button ToTop: sob demanda e, como o rodapé, dentro de um LimiteDeErro silencioso. Se o pedaço dele não
              baixar, só o botão some; sem o limite, o erro desmontava o app inteiro (R19 do #170, nota 3). */}
        <SemAviso>
          <ScrollToTop />
        </SemAviso>
      </main>
    </Router>
  );
}

export default App;
