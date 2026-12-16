import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { saveAnswer, submitExam } from "../../services/examService";

export default function ExamActive() {
  const location = useLocation();
  const navigate = useNavigate();
  const startData = location.state as any;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!startData) {
    return <p className="text-sm text-text-muted">No hay examen activo. Vuelve al catálogo.</p>;
  }

  const questions = startData.sections.flatMap((s: any) => s.questions);

  async function handleAnswer(questionId: string, answer: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    await saveAnswer(startData.attemptId, questionId, answer);
  }

  async function handleSubmit() {
    setSubmitting(true);
    const result = await submitExam(startData.attemptId);
    navigate(`/exams/results/${startData.attemptId}`, { state: result });
  }

  return (
    <div className="max-w-[600px] mx-auto">
      <h1 className="text-lg font-medium text-text-primary mb-4">{startData.exam.title}</h1>
      {questions.map((q: any) => (
        <div key={q.id} className="bg-surface border border-border rounded-lg p-4 mb-3">
          <p className="text-sm text-text-primary mb-3">{q.questionContent.text}</p>
          <div className="flex flex-col gap-2">
            {q.questionContent.options?.map((opt: string) => (
              <button
                key={opt}
                onClick={() => handleAnswer(q.id, opt)}
                className={`text-left px-3 py-2 rounded-md border text-sm ${
                  answers[q.id] === opt ? "border-text-primary bg-bg-tertiary" : "border-border text-text-secondary"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full py-2 bg-text-primary text-bg-primary rounded-md text-sm disabled:opacity-50"
      >
        {submitting ? "Enviando..." : "Enviar examen"}
      </button>
    </div>
  );
}
