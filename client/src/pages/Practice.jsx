import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { ArrowLeft, Check, RotateCcw, Shuffle, X } from "lucide-react";
import { motion } from "motion/react";
import ModulePage from "../components/ModulePage";
import { fetchCurrentUser } from "../store/authSlice";
import {
  clearProgress,
  loadMcqs,
  readProgress,
  readScores,
  saveProgress,
  saveScore,
} from "../services/mcqService";

const LETTERS = ["A", "B", "C", "D"];
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

function ActionButton({
  children,
  onClick,
  secondary = false,
  disabled = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`btn ${secondary ? "btn-secondary" : "btn-primary"}`}
    >
      {children}
    </button>
  );
}

export default function Practice() {
  const dispatch = useDispatch();
  const [questions, setQuestions] = useState([]);
  const [screen, setScreen] = useState("categories");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [scores, setScores] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadMcqs(), readScores(), readProgress()])
      .then(([data, savedScores, progress]) => {
        if (!active) return;
        setQuestions(data);
        setScores(savedScores);
        if (progress?.screen === "quiz") {
          const restoredQuestions = (progress.questionIds || [])
            .map((id) => data.find((question) => question.id === id))
            .filter(Boolean);
          if (restoredQuestions.length) {
            const clampedIndex = Math.min(
              progress.questionIndex || 0,
              restoredQuestions.length - 1
            );
            setMode(progress.mode);
            setQuizQuestions(restoredQuestions);
            setQuestionIndex(clampedIndex);
            setAnswers(progress.answers || {});
            setSelectedAnswer(
              progress.answers?.[restoredQuestions[clampedIndex].id] || null
            );
            setScreen("quiz");
          }
        }
      })
      .catch((loadError) => active && setError(loadError.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const grouped = questions.reduce((accumulator, question) => {
      accumulator[question.category] =
        (accumulator[question.category] || 0) + 1;
      return accumulator;
    }, {});
    return Object.entries(grouped);
  }, [questions]);

  const currentQuestion = quizQuestions[questionIndex];
  const answeredCount = Object.keys(answers).length;

  const beginQuiz = (nextMode, selectedQuestions) => {
    const nextQuestions = selectedQuestions.length > 0 ? selectedQuestions : [];
    setMode(nextMode);
    setQuizQuestions(nextQuestions);
    setQuestionIndex(0);
    setAnswers({});
    setSelectedAnswer(null);
    setResult(null);
    setScreen("quiz");
    saveProgress({
      screen: "quiz",
      mode: nextMode,
      questionIds: nextQuestions.map((question) => question.id),
      questionIndex: 0,
      answers: {},
    });
  };

  const startCategory = (category) =>
    beginQuiz(
      category,
      shuffle(questions.filter((question) => question.category === category))
    );
  const startMixed = () =>
    beginQuiz("Mixed test", shuffle(questions).slice(0, 20));

  const chooseAnswer = (letter) => {
    if (selectedAnswer || !currentQuestion) return;
    setSelectedAnswer(letter);
    const nextAnswers = { ...answers, [currentQuestion.id]: letter };
    setAnswers(nextAnswers);
    saveProgress({
      screen: "quiz",
      mode,
      questionIds: quizQuestions.map((question) => question.id),
      questionIndex,
      answers: nextAnswers,
    });
  };

  const finishQuiz = async () => {
    const correct = quizQuestions.filter(
      (question) => answers[question.id] === question.answer
    ).length;
    const nextResult = {
      mode,
      questions: quizQuestions,
      answers,
      correct,
      total: quizQuestions.length,
      date: new Date().toISOString(),
    };
    setResult(nextResult);
    setScreen("results");

    try {
      await saveScore({
        mode,
        category: mode === "Mixed test" ? "Mixed" : mode,
        correct,
        total: quizQuestions.length,
        answers,
      });
      const latestScores = await readScores();
      setScores(latestScores);
      dispatch(fetchCurrentUser());
    } catch (saveError) {
      console.error("Unable to save quiz score:", saveError);
    }
  };

  const nextQuestion = () => {
    if (questionIndex === quizQuestions.length - 1) finishQuiz();
    else {
      const nextIndex = questionIndex + 1;
      setQuestionIndex(nextIndex);
      setSelectedAnswer(answers[quizQuestions[nextIndex].id] || null);
      saveProgress({
        screen: "quiz",
        mode,
        questionIds: quizQuestions.map((question) => question.id),
        questionIndex: nextIndex,
        answers,
      });
    }
  };

  const retry = () =>
    beginQuiz(
      result.mode,
      result.mode === "Mixed test"
        ? shuffle(questions).slice(0, 20)
        : shuffle(
            questions.filter((question) => question.category === result.mode)
          )
    );
  const retryWrong = () =>
    beginQuiz(
      "Wrong questions",
      shuffle(
        result.questions.filter(
          (question) => result.answers[question.id] !== question.answer
        )
      )
    );

  if (loading) {
    return (
      <ModulePage
        title="Practice MCQs"
        description="Build confidence with placement-focused questions."
      >
        <StatusMessage>Loading practice questions...</StatusMessage>
      </ModulePage>
    );
  }

  if (error) {
    return (
      <ModulePage
        title="Practice MCQs"
        description="Build confidence with placement-focused questions."
      >
        <StatusMessage error={error}>
          <ActionButton onClick={() => window.location.reload()}>
            Try again
          </ActionButton>
        </StatusMessage>
      </ModulePage>
    );
  }

  if (screen === "quiz" && currentQuestion) {
    const progressPercent = ((questionIndex + 1) / quizQuestions.length) * 100;
    return (
      <ModulePage
        title={mode}
        description="Choose an answer to get instant feedback."
      >
        <section
          className="mt-6 max-w-[820px] mx-auto"
          aria-label="Practice quiz"
        >
          <div className="flex items-center justify-between gap-4 mb-3 text-[12px] text-zinc-500">
            <span>
              Question {questionIndex + 1} / {quizQuestions.length}
            </span>
            <span>{answeredCount} answered</span>
          </div>
          <div
            className="progress-container mb-6"
            aria-label={`${Math.round(progressPercent)}% complete`}
          >
            <div
              className="progress-bar"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <motion.article
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="card shadow-2xs"
          >
            <span className="badge">{currentQuestion.category}</span>
            <h2 className="mt-5 mb-7 text-[clamp(22px,4vw,32px)] leading-[1.35] text-zinc-950">
              {currentQuestion.question}
            </h2>
            <div
              className="grid gap-3"
              role="radiogroup"
              aria-label="Answer options"
            >
              {currentQuestion.options.map((option, index) => {
                const letter = LETTERS[index];
                const isCorrect = letter === currentQuestion.answer;
                const isSelected = letter === selectedAnswer;
                const feedbackClass = selectedAnswer
                  ? isCorrect
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-medium"
                    : isSelected
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-zinc-200 bg-zinc-50 text-zinc-400"
                  : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950";
                return (
                  <button
                    key={letter}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`flex min-h-[58px] items-center gap-3 rounded-[9px] border px-4 text-left transition-colors ${feedbackClass}`}
                    onClick={() => chooseAnswer(letter)}
                    disabled={Boolean(selectedAnswer)}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-xs font-semibold">
                      {selectedAnswer && isCorrect ? (
                        <Check size={15} />
                      ) : selectedAnswer && isSelected && !isCorrect ? (
                        <X size={15} />
                      ) : (
                        letter
                      )}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
            {selectedAnswer && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-5">
                <p
                  className={
                    selectedAnswer === currentQuestion.answer
                      ? "text-emerald-700 font-medium"
                      : "text-zinc-600"
                  }
                >
                  {selectedAnswer === currentQuestion.answer
                    ? "Correct answer."
                    : `Not quite. The correct answer is ${currentQuestion.answer}: ${currentQuestion.answerText}`}
                </p>
                <ActionButton onClick={nextQuestion}>
                  {questionIndex === quizQuestions.length - 1
                    ? "See results"
                    : "Next question"}
                </ActionButton>
              </div>
            )}
          </motion.article>
          <button
            type="button"
            className="mt-5 inline-flex items-center gap-2 text-[12px] text-zinc-500 hover:text-zinc-950"
            onClick={() => {
              clearProgress();
              setScreen("categories");
            }}
          >
            <ArrowLeft size={14} /> Exit quiz
          </button>
        </section>
      </ModulePage>
    );
  }

  if (screen === "results" && result) {
    return (
      <Results
        result={result}
        onRetry={retry}
        onRetryWrong={retryWrong}
        onHome={() => setScreen("categories")}
      />
    );
  }

  return (
    <ModulePage
      title="Practice MCQs"
      eyebrow="PRACTICE"
      description="Build speed, accuracy and confidence with placement-focused questions."
    >
      <section className="mt-6" aria-labelledby="practice-heading">
        <div className="mb-[18px]">
          <h2
            id="practice-heading"
            className="m-0 text-zinc-950 text-[22px] tracking-[-0.03em]"
          >
            Choose a practice set
          </h2>
          <p className="mt-[6px] text-zinc-500 text-[13px]">
            Select a category or take a 20-question mixed test.
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[14px]">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16 }}
            className="card text-left shadow-2xs hover:border-zinc-300 hover:bg-zinc-50/70"
            onClick={startMixed}
          >
            <span className="mb-4 grid h-10 w-10 place-items-center rounded-[10px] border border-zinc-200 bg-zinc-100 text-zinc-900">
              <Shuffle size={18} />
            </span>
            <h3 className="card-title">Mixed test</h3>
            <p className="card-description">
              20 random questions from every category.
            </p>
            <span className="mt-5 block text-[12px] font-medium text-zinc-500">
              Start test →
            </span>
          </motion.button>
          {categories.map(([category, count]) => (
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="card text-left shadow-2xs hover:border-zinc-300 hover:bg-zinc-50/70"
              key={category}
              onClick={() => startCategory(category)}
            >
              <span className="badge">{count} questions</span>
              <h3 className="card-title mt-4">{category}</h3>
              <p className="card-description">Focused placement practice.</p>
              <span className="mt-5 block text-[12px] font-medium text-zinc-500">
                Start practice →
              </span>
            </motion.button>
          ))}
        </div>
      </section>
      {scores.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-[18px] text-[22px] text-zinc-950 tracking-[-0.03em]">
            Recent scores
          </h2>
          <div className="grid gap-2">
            {scores.slice(0, 3).map((score, index) => (
              <div
                className="flex items-center justify-between gap-4 rounded-[10px] border border-zinc-200 bg-white px-[18px] py-4 text-[13px] shadow-2xs"
                key={`${score.date}-${index}`}
              >
                <span className="text-zinc-600">{score.mode}</span>
                <strong className="text-zinc-950">
                  {score.correct} / {score.total}{" "}
                  <span className="ml-2 text-zinc-500 font-normal">
                    {Math.round((score.correct / score.total) * 100)}%
                  </span>
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}
    </ModulePage>
  );
}

function StatusMessage({ children, error }) {
  return (
    <div className="mt-6 grid min-h-[180px] place-items-center rounded-[14px] border border-zinc-200 bg-white p-6 text-center shadow-2xs">
      <div>
        <p className={error ? "text-red-700" : "text-zinc-500"}>
          {error || children}
        </p>
        {error && <div className="mt-5">{children}</div>}
      </div>
    </div>
  );
}

function Results({ result, onRetry, onRetryWrong, onHome }) {
  const breakdown = Object.entries(
    result.questions.reduce((accumulator, question) => {
      const category = question.category;
      accumulator[category] ||= { total: 0, correct: 0 };
      accumulator[category].total += 1;
      if (result.answers[question.id] === question.answer)
        accumulator[category].correct += 1;
      return accumulator;
    }, {})
  );
  const wrong = result.questions.filter(
    (question) => result.answers[question.id] !== question.answer
  );
  const percentage = result.total
    ? Math.round((result.correct / result.total) * 100)
    : 0;

  return (
    <ModulePage
      title="Your results"
      eyebrow="PRACTICE RESULTS"
      description={`${result.mode} · Completed ${new Date(
        result.date
      ).toLocaleDateString()}`}
    >
      <section className="mt-6 grid gap-[14px] lg:grid-cols-[0.8fr_1.2fr]">
        <div className="card shadow-2xs">
          <span className="text-[11px] font-bold tracking-[0.16em] text-zinc-400">
            YOUR SCORE
          </span>
          <div className="my-3 text-[clamp(48px,8vw,76px)] font-semibold tracking-[-0.07em] text-zinc-950">
            {result.correct}
            <span className="text-zinc-300">/{result.total}</span>
          </div>
          <p className="text-zinc-600">{percentage}% accuracy</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <ActionButton onClick={onRetry}>
              <RotateCcw size={15} /> Retry
            </ActionButton>
            {wrong.length > 0 && (
              <ActionButton secondary onClick={onRetryWrong}>
                Retry wrong ({wrong.length})
              </ActionButton>
            )}
            <ActionButton secondary onClick={onHome}>
              All practice sets
            </ActionButton>
          </div>
        </div>
        <div className="card shadow-2xs">
          <h2 className="mb-5 text-[22px] text-zinc-950">Category breakdown</h2>
          <div className="grid gap-4">
            {breakdown.map(([category, values]) => (
              <div key={category}>
                <div className="mb-2 flex justify-between gap-4 text-[12px]">
                  <span className="text-zinc-600">{category}</span>
                  <strong className="text-zinc-950">
                    {values.correct} / {values.total}
                  </strong>
                </div>
                <div className="progress-container">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${(values.correct / values.total) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mt-6">
        <h2 className="mb-[18px] text-[22px] text-zinc-950">
          Questions to review{" "}
          <span className="text-zinc-400">({wrong.length})</span>
        </h2>
        {wrong.length === 0 ? (
          <div className="card flex items-center gap-3 text-emerald-700 bg-emerald-50 border-emerald-200">
            <Check size={18} /> Perfect score — nothing to review.
          </div>
        ) : (
          <div className="grid gap-3">
            {wrong.map((question) => (
              <article className="card shadow-2xs" key={question.id}>
                <p className="mb-3 font-medium text-zinc-950">
                  {question.question}
                </p>
                <p className="text-[13px] text-zinc-500">
                  Your answer: {result.answers[question.id] || "Not answered"}
                </p>
                <p className="text-[13px] font-medium text-emerald-700">
                  Correct answer: {question.answer} — {question.answerText}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </ModulePage>
  );
}
