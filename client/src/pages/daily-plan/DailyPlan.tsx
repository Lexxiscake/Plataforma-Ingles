import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { getTodayPlan, submitPlanQuiz, DailyPlan as Plan, PlanItem } from "../../services/dailyPlanService";
import { getUserProfile } from "../../services/userService";
import { Modal } from "../../components/Modal";
import { AudioButton } from "../../components/AudioButton";
import { IconCheck } from "../../components/Icons";

const LEVELS = ["a1", "a2", "b1", "b2"] as const;

function itemFront(content: any): string {
  return content.word ?? content.letter ?? content.idiom ?? content.base ?? content.title ?? "?";
}

export default function DailyPlan() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("a1");

  // La meta guardada en Ajustes manda: el plan arranca en tu nivel objetivo.
  useEffect(() => {
    getUserProfile()
      .then((p) => {
        const g = p?.preferences?.goalLevel as string | undefined;
        if (g && (LEVELS as readonly string[]).includes(g)) setLevel(g as (typeof LEVELS)[number]);
      })
      .catch(() => {});
  }, []);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [peekItem, setPeekItem] = useState<PlanItem | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    setQuizMode(false);
    setResult(null);
    setQuizIndex(0);
    setAnswers({});
    getTodayPlan(level).then((p) => {
      setPlan(p);
      setLoading(false);
    });
  }, [level]);

  async function handleAnswer(option: string) {
    if (!plan) return;
    const q = plan.quizItems[quizIndex];
    const newAnswers = { ...answers, [q.itemId]: option };
    setAnswers(newAnswers);

    if (quizIndex < plan.quizItems.length - 1) {
      setQuizIndex((i) => i + 1);
    } else {
      const res = await submitPlanQuiz(plan.id, newAnswers);
      setResult(res);
      setPlan(res.plan);
    }
  }

  function handleBackToPlan() {
    setQuizMode(false);
    setResult(null);
    setQuizIndex(0);
    setAnswers({});
  }

  if (loading) return <PageSkeleton rows={4} />;
  if (!plan) return <p className="text-text-secondary text-sm">No se pudo cargar el plan.</p>;

  const totalItems = Object.values(plan.sections).reduce((sum, s) => sum + s.items.length, 0);

  if (result) {
    return (
      <div className="max-w-[420px] mx-auto bg-surface border border-border rounded-xl p-8 text-center shadow-card animate-enter">
        <p className="text-4xl font-medium text-text-primary tabular-nums mb-1">{result.score}%</p>
        <p className="text-sm text-text-secondary mb-3">
          {result.correct} de {result.total} correctas
        </p>
        {result.passed ? (
          <p className="text-sm text-success bg-success-soft rounded-md py-2 px-3 mb-6">
            Completado {result.xp ? `· +${result.xp.xpAwarded} XP` : ""}
          </p>
        ) : (
          <p className="text-sm text-danger bg-danger-soft rounded-md py-2 px-3 mb-6">
            Necesitas 70% para aprobar. Repasa los ítems e inténtalo de nuevo.
          </p>
        )}
        <button
          type="button"
          onClick={handleBackToPlan}
          className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors"
        >
          Volver al plan
        </button>
      </div>
    );
  }

  if (quizMode) {
    if (plan.quizItems.length === 0) {
      return (
        <div className="text-center py-16">
          <p className="text-sm text-text-muted mb-4">
            No hay suficiente contenido en este nivel para generar el cuestionario.
          </p>
          <button type="button" onClick={handleBackToPlan} className="text-sm text-accent underline">
            Volver
          </button>
        </div>
      );
    }

    const q = plan.quizItems[quizIndex];
    const pct = Math.round(((quizIndex + 1) / plan.quizItems.length) * 100);

    return (
      <div className="max-w-[480px] mx-auto animate-enter">
        <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
          <button type="button" onClick={handleBackToPlan} className="hover:text-text-primary">
            ← Salir
          </button>
          <span className="tabular-nums">
            {quizIndex + 1} / {plan.quizItems.length}
          </span>
        </div>
        <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden mb-5">
          <div className="h-full bg-accent rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>

        <div className="bg-surface border border-border rounded-xl p-7 shadow-card">
          <p className="text-lg text-text-primary mb-6 text-center">{q.question}</p>
          <div className="flex flex-col gap-2">
            {q.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(opt)}
                className="text-left px-4 py-3 rounded-lg border border-border text-sm text-text-primary hover:border-accent hover:bg-accent-soft transition-colors active:scale-[0.99]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium text-text-primary">Plan de hoy</h1>
          <p className="text-sm text-text-secondary mt-0.5 flex items-center gap-1.5">
            {plan.completed ? (
              <span className="inline-flex items-center gap-1 text-success font-medium">
                <IconCheck size={15} /> Completado ({plan.score}%)
              </span>
            ) : (
              `${totalItems} ítems seleccionados · pulsa cualquiera para repasarlo`
            )}
          </p>
        </div>

        <div className="flex gap-1">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                level === lvl ? "bg-accent text-accent-fg" : "bg-bg-tertiary text-text-secondary hover:text-text-primary"
              }`}
            >
              {lvl.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(plan.sections).map(([key, section]) => (
          <div key={key} className="bg-surface border border-border rounded-xl p-4 shadow-card">
            <p className="text-sm font-medium text-text-primary mb-3">
              {section.label} <span className="text-text-muted font-normal">({section.items.length})</span>
            </p>
            {section.items.length === 0 ? (
              <p className="text-xs text-text-muted">Sin ítems pendientes aquí.</p>
            ) : (
              <div className="flex gap-2 flex-wrap">
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPeekItem(item)}
                    className="bg-bg-primary border border-border hover:border-border-strong rounded-lg px-3.5 py-2 text-center min-w-[60px] transition-all hover:-translate-y-0.5"
                  >
                    <p className="text-lg font-jp text-text-primary">{itemFront(item.content)}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setQuizMode(true)}
        disabled={plan.quizItems.length === 0}
        className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors disabled:opacity-50 active:scale-[0.99]"
      >
        {plan.completed ? "Repetir cuestionario" : "Empezar cuestionario"}
      </button>

      <Modal open={!!peekItem} onClose={() => setPeekItem(null)} title="Vista previa" maxWidth="max-w-[400px]">
        {peekItem && (
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <p className="text-5xl font-jp text-text-primary">{itemFront(peekItem.content)}</p>
              <AudioButton text={peekItem.content.word ?? peekItem.content.exampleEn ?? itemFront(peekItem.content)} />
            </div>
            {peekItem.content.name && (
              <p className="text-sm text-text-secondary">se dice: {peekItem.content.name}</p>
            )}
            {(peekItem.content.meaning || peekItem.content.explanation) && (
              <p className="text-base text-text-primary">{peekItem.content.meaning ?? peekItem.content.explanation}</p>
            )}
            {peekItem.content.past && (
              <p className="text-xs text-text-muted tabular-nums">
                Pasado: {peekItem.content.past} · Participio: {peekItem.content.participle}
              </p>
            )}
            {peekItem.content.exampleEn && (
              <p className="text-xs text-text-muted italic">“{peekItem.content.exampleEn}”</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
