import { useState, useEffect, useId, useRef } from "react";
import { FaCheck, FaLightbulb } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import PropTypes from "prop-types";

// Leitura tolerante do armazenamento local: em navegação anônima ou com a
// cota cheia o acesso lança, e o quiz precisa continuar funcionando sem ele.
const ler = (chave, padrao) => {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return padrao;
    const valor = JSON.parse(bruto);
    // Dado de outra versão ou editado à mão: só aceita o mesmo formato do padrão.
    if (Array.isArray(padrao)) return Array.isArray(valor) ? valor : padrao;
    return valor && typeof valor === "object" && !Array.isArray(valor) ? valor : padrao;
  } catch {
    return padrao;
  }
};

// Gravação tolerante: se o armazenamento falhar, a sessão segue sem persistir.
const gravar = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    return;
  }
};

// Remoção tolerante, pelo mesmo motivo.
const remover = (chave) => {
  try {
    localStorage.removeItem(chave);
  } catch {
    return;
  }
};

export const Quiz = ({ questions = [], storageKey = "quiz" }) => {
  const idPergunta = useId();
  const resultadoRef = useRef(null);
  const [focarResultado, setFocarResultado] = useState(false);
  const chaveRespostas = `${storageKey}:respostas`;
  const chaveHistorico = `${storageKey}:historico`;
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [finalized, setFinalized] = useState(false);
  const [answers, setAnswers] = useState(() => {
    return ler(chaveRespostas, {});
  });
  const [quizHistory, setQuizHistory] = useState(() => {
    return ler(chaveHistorico, []);
  });

  useEffect(() => {
    if (answers[currentQuestion] !== undefined) {
      const storedAnswer = answers[currentQuestion];
      setSelectedAnswerIndex(storedAnswer.index);
      setIsCorrect(storedAnswer.isCorrect);
      setFinalized(true);
    } else {
      setSelectedAnswerIndex(null);
      setIsCorrect(false);
      setFinalized(false);
    }
  }, [currentQuestion, answers]);

  // Calcular total de acertos
  const calculateCorrectAnswers = () => {
    return Object.values(answers).filter((answer) => answer.isCorrect === true).length;
  };

  const correctAnswersCount = calculateCorrectAnswers();
  const isQuizComplete = Object.keys(answers).length === questions.length && currentQuestion === questions.length - 1;

  // Handler para reiniciar o quiz
  const handleRestart = () => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString("pt-BR") + " às " + now.toLocaleTimeString("pt-BR");

    // Registrar tentativa no histórico
    const attempt = {
      id: quizHistory.length + 1,
      timestamp: formattedDate,
      score: correctAnswersCount,
      total: questions.length,
    };

    const updatedHistory = [...quizHistory, attempt];
    setQuizHistory(updatedHistory);
    gravar(chaveHistorico, updatedHistory);

    // Limpar respostas do quiz atual
    remover(chaveRespostas);
    setAnswers({});

    // Resetar componente para início
    setCurrentQuestion(0);
    setSelectedAnswerIndex(null);
    setIsCorrect(false);
    setFinalized(false);
  };

  /** Escolher (clique, Espaço ou seta) só marca a opção; quem responde é o botão "Responder" (learn-tech#231).
      Antes, a resposta saía sozinha 1 s depois da 1ª marcação: uma seta já respondia, o foco caía no body e o
      resultado não era anunciado (R19 de UX do #230). */
  const handleAnswerSelect = (index) => {
    if (finalized) return;
    setSelectedAnswerIndex(index);
  };

  const handleResponder = () => {
    if (finalized || selectedAnswerIndex === null) return;
    const correta = Boolean(currentQ.options[selectedAnswerIndex]?.isCorrect);
    setIsCorrect(correta);
    setFinalized(true);
    setFocarResultado(true);
    const updatedAnswers = {
      ...answers,
      [currentQuestion]: { index: selectedAnswerIndex, isCorrect: correta },
    };
    setAnswers(updatedAnswers);
    gravar(chaveRespostas, updatedAnswers);
  };

  /* Depois de responder, o foco vai ao resultado em texto. Uma resposta restaurada do localStorage não puxa o foco. */
  useEffect(() => {
    if (focarResultado && finalized) {
      resultadoRef.current?.focus();
      setFocarResultado(false);
    }
  }, [focarResultado, finalized]);

  /* Troca de pergunta com o estado já certo no mesmo render: sem isso, o reset do useEffect chegava 1 quadro depois, e a
     pergunta nova aparecia com a escolha e o resultado da anterior (R19 da QA no #232). */
  const irPara = (indice) => {
    const guardada = answers[indice];
    setSelectedAnswerIndex(guardada ? guardada.index : null);
    setIsCorrect(guardada ? guardada.isCorrect : false);
    setFinalized(Boolean(guardada));
    setCurrentQuestion(indice);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) irPara(currentQuestion + 1);
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) irPara(currentQuestion - 1);
  };

  const currentQ = questions[currentQuestion];

  if (!currentQ) {
    return null;
  }

  return (
    <div className="w-full space-y-4">
      {/* Destino do link "Ir ao quiz": recebe o foco, e o leitor de tela lê o título. */}
      <h2
        id="quiz"
        tabIndex={-1}
        className="md:scroll-mt-2 text-lg text-neutral-800 font-semibold border-b pb-1 border-neutral-200 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-700 rounded-sm"
      >
        Teste o seu aprendizado
      </h2>
      <div className="w-full bg-neutral-100/40 border border-neutral-200 md:p-6 p-3 rounded-lg space-y-6">
        <div className="space-y-1.5 border-b pb-3 border-neutral-200">
          {/* Badge do módulo — só aparece se a questão tiver moduleId associado */}
          {currentQ.moduleId !== undefined && (
            <span className="inline-block text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-full px-2.5 py-0.5">
              Módulo {currentQ.moduleId}
            </span>
          )}
          <h3 id={idPergunta} className="text-lg text-neutral-800 font-semibold">
            {currentQuestion + 1} . {currentQ.question}
          </h3>
        </div>

        {/** Opções: rádios de verdade, fora da vista (sr-only) mas no Tab e no leitor de tela (learn-tech#229) */}
        <div role="radiogroup" aria-labelledby={idPergunta} className="space-y-2">
          {currentQ.options.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="radio"
                name="answer"
                id={`option-${index}`}
                className="sr-only peer"
                value={index}
                checked={selectedAnswerIndex === index}
                onChange={() => handleAnswerSelect(index)}
                disabled={finalized}
              />
              <label
                htmlFor={`option-${index}`}
                className={`inline-flex items-center w-full border rounded-lg p-3 cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-sky-700 peer-focus-visible:ring-offset-2 ${
                  selectedAnswerIndex === index
                    ? finalized
                      ? isCorrect
                        ? "border-green-500 bg-green-500/10 text-green-800"
                        : "border-red-500 bg-red-500/10 text-red-700"
                      : "border-sky-600 bg-sky-500/10 text-sky-800"
                    : "border-neutral-200 text-neutral-600"
                }
                ${finalized && selectedAnswerIndex !== index ? "bg-white !text-neutral-500 !cursor-not-allowed" : ""}
                `}
              >
                <div className="w-full flex items-center justify-between">
                  <span className="text-sm font-medium">{option.text}</span>
                  {selectedAnswerIndex === index && finalized && <span className="text-sm">{isCorrect ? <FaCheck /> : <FaXmark />}</span>}
                </div>
              </label>
            </div>
          ))}
        </div>

        {/** Responder: confirma a opção marcada. aria-disabled (e não disabled) para continuar no Tab e dizer por que não age. */}
        {!finalized && (
          <button
            type="button"
            onClick={handleResponder}
            aria-disabled={selectedAnswerIndex === null}
            className="bg-sky-700 text-neutral-50 py-2 px-4 rounded-lg shadow font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 aria-disabled:cursor-not-allowed aria-disabled:bg-neutral-200 aria-disabled:text-neutral-600"
          >
            Responder
          </button>
        )}

        {/** Resultado em texto, com a explicação: recebe o foco depois de responder (learn-tech#231) */}
        {finalized && (
          <div
            ref={resultadoRef}
            tabIndex={-1}
            className="space-y-3 outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-4 rounded-lg"
          >
            <p className={`text-sm font-semibold ${isCorrect ? "text-green-800" : "text-red-700"}`}>
              {isCorrect ? "Resposta certa." : "Resposta errada."}
            </p>
            {currentQ.explanation && (
              <div className="flex items-start gap-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 animate-in fade-in duration-300">
                <FaLightbulb className="text-amber-500 mt-0.5 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-amber-800 uppercase tracking-wide">Por que isso importa</p>
                  <p className="text-sm text-amber-900 leading-relaxed">{currentQ.explanation}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/** Botões e contador de questões */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <p className="text-base md:text-sm text-neutral-600">
            Questão {currentQuestion + 1} de {questions.length}
          </p>
          <div className="flex max-[16em]:flex-wrap items-center gap-4 md:w-fit w-full">
            <button
              className="md:w-fit w-1/2 max-[16em]:w-full bg-sky-700 text-neutral-50 py-2 px-4 rounded-lg shadow disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              disabled={currentQuestion === 0}
              onClick={handlePrevious}
            >
              Anterior
            </button>
            {isQuizComplete ? (
              <button
                className="md:w-fit w-1/2 max-[16em]:w-full bg-green-700 text-white py-2 px-4 rounded-lg shadow hover:bg-green-800 font-semibold"
                onClick={handleRestart}
              >
                🔄 Reiniciar Quiz
              </button>
            ) : (
              <button
                className="md:w-fit w-1/2 max-[16em]:w-full bg-sky-700 text-neutral-50 py-2 px-4 rounded-lg shadow disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                onClick={handleNext}
                disabled={currentQuestion === questions.length - 1}
              >
                Próxima
              </button>
            )}
          </div>
        </div>
      </div>

      {/** Placar Final - Aparece quando quiz está completo */}
      {isQuizComplete && (
        <div className="w-full bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 md:p-6 p-4 rounded-lg space-y-6">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-neutral-800">🎉 Quiz Concluído!</h2>
            <p className="text-lg font-semibold text-indigo-600">
              Você acertou {correctAnswersCount} de {questions.length} questões
            </p>
            <div className="w-full bg-neutral-300 rounded-full h-3">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${(correctAnswersCount / questions.length) * 100}%` }}
              />
            </div>
            <p className="text-sm text-neutral-600">{Math.round((correctAnswersCount / questions.length) * 100)}% de acurácia</p>
          </div>

          {/** Histórico de Tentativas */}
          <div className="space-y-3 border-t border-indigo-200 pt-6">
            <h3 className="text-lg font-semibold text-neutral-800">📋 Histórico de Tentativas</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {quizHistory.length === 0 ? (
                <p className="text-sm text-neutral-500 italic">Nenhuma tentativa registrada</p>
              ) : (
                quizHistory.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between bg-white rounded-lg p-3 border border-neutral-200 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-neutral-600">Tentativa {attempt.id}</span>
                      <span className="text-xs text-neutral-500">{attempt.timestamp}</span>
                    </div>
                    <span className="text-sm font-bold text-indigo-600">
                      {attempt.score}/{attempt.total} pontos
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

Quiz.propTypes = {
  questions: PropTypes.array,
  storageKey: PropTypes.string,
};
