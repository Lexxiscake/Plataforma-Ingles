// Módulo Ejercicios — rondas de opción múltiple por módulo y nivel MCER.
import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { listExercisesByModule, submitExercise, ExerciseItem } from "../../services/exerciseService";

const LEVELS = ["a1", "a2", "b1", "b2"] as const;
const MODULES = [
  { value: "vocabulary", label: "Vocabulario" },
  { value: "verb", label: "Pasados irregulares" },
  { value: "grammar", label: "Gramática" },
];

type Feedback = { correct: boolean; xpAwarded?: number } | null;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Exercises() {
  const [module, setModule] = useState("vocabulary");
  const [level, setLevel] = useState<(typeof LEVELS)[number] | "all">("all");
  const [queue, setQueue] = useState<ExerciseItem[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [attempts, setAttempts] = useState(1);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(0);
  const [started, setStarted] = useState(false);

  async function loadExercises() {
    setLoading(true);
    const data = await listExercisesByModule(module, level === "all" ? undefined : level);
    setQueue(shuffle(data));
    setCompleted(0);
    setLoading(false);
    setStarted(true);
  }

  useEffect(() => {
    setStarted(false);
  }, [module, level]);

  const current = queue[0];

  function correctAnswerOf(ex: ExerciseItem): string {
    if (ex.config.correctIndex !== undefined) return ex.config.options[ex.config.correctIndex];
    return ex.config.correctAnswer ?? "";
  }

  async function handleAnswer(option: string) {
    if (!current || feedback) return;
    setSelectedOption(option);
    const isCorrect = option === correctAnswerOf(current);
    const result = await submitExercise(current.id, isCorrect, attempts);
    setFeedback({ correct: isCorrect, xpAwarded: result.srsResult?.xp?.xpAwarded });
    if (!isCorrect) setAttempts((a) => a + 1);
  }

  function handleNext() {
    setQueue((q) => q.slice(1));
    setSelectedOption(null);
    setFeedback(null);
    setAttempts(1);
    if (feedback?.correct !== false) setCompleted((c) => c + 1);
  }

  if (!started) {
    return (
      <div className="max-w-[420px] mx-auto">
        <h1 className="text-xl font-medium text-text-primary mb-4">Ejercicios</h1>
        <select
          value={module}
          onChange={(e) => setModule(e.target.value)}
          className="w-full border border-border rounded-md px-3 py-2 mb-2 text-sm"
        >
          {MODULES.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
        <div className="flex gap-1 mb-3 flex-wrap">
          <button
            onClick={() => setLevel("all")}
            className={`px-3 py-1 rounded-md text-xs ${level === "all" ? "bg-text-primary text-bg-primary" : "bg-bg-tertiary text-text-secondary"}`}
          >
            Todos
          </button>
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevel(lvl)}
              className={`px-3 py-1 rounded-md text-xs ${level === lvl ? "bg-text-primary text-bg-primary" : "bg-bg-tertiary text-text-secondary"}`}
            >
              {lvl.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          onClick={loadExercises}
          className="w-full py-2 bg-text-primary text-bg-primary rounded-md text-sm"
        >
          Empezar ronda
        </button>
      </div>
    );
  }

  if (loading) return <PageSkeleton rows={4} />;

  if (!current) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-text-primary mb-1">
          {queue.length === 0 && completed === 0 ? "No hay ejercicios con este filtro." : "Sesión completada 🎉"}
        </p>
        <p className="text-sm text-text-secondary mb-4">Respondiste {completed} ejercicios correctamente.</p>
        <button onClick={() => setStarted(false)} className="px-4 py-2 bg-text-primary text-bg-primary rounded-md text-sm">
          Elegir otra ronda
        </button>
      </div>
    );
  }

  const correctAnswer = correctAnswerOf(current);

  return (
    <div className="max-w-[480px] mx-auto">
      <p className="text-sm text-text-secondary mb-6">{queue.length} ejercicios restantes</p>
      <div className="bg-surface border border-border rounded-xl p-8">
        <p className="text-lg text-text-primary mb-6 text-center">{current.config.question}</p>
        <div className="flex flex-col gap-2">
          {current.config.options.map((opt) => {
            const isSelected = selectedOption === opt;
            const isCorrectOpt = opt === correctAnswer;
            let style = "border-border text-text-primary";
            if (feedback && isCorrectOpt) style = "border-success bg-success-soft text-success font-medium";
            else if (feedback && isSelected && !isCorrectOpt) style = "border-danger bg-danger-soft text-danger";
            return (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                disabled={!!feedback}
                className={`text-left px-4 py-2.5 rounded-md border text-sm ${style} disabled:cursor-default`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {feedback && (
          <div className="mt-5 text-center">
            <p className={`text-sm font-medium mb-2 ${feedback.correct ? "text-success" : "text-danger"}`}>
              {feedback.correct ? `¡Correcto!${feedback.xpAwarded ? ` +${feedback.xpAwarded} XP` : ""}` : "Incorrecto, intenta de nuevo o continúa."}
            </p>
            <p className="text-xs text-text-secondary leading-relaxed mb-4">
              {(current.config as any).explanation
                ? String((current.config as any).explanation)
                : feedback.correct
                  ? "Fijado: repítelo en voz alta una vez y seguirá en tu repaso espaciado."
                  : `La respuesta correcta era: «${correctAnswer}». Queda registrada para repasarla pronto.`}
            </p>
            <button onClick={handleNext} className="px-4 py-2 bg-text-primary text-bg-primary rounded-md text-sm">
              {feedback.correct ? "Siguiente" : "Continuar"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
