import { useLocation, Link } from "react-router-dom";

export default function ExamResults() {
  const location = useLocation();
  const result = location.state as any;

  if (!result) return <p className="text-sm text-text-muted">No hay resultados disponibles.</p>;

  return (
    <div className="max-w-[440px] mx-auto text-center">
      <p className="text-3xl font-medium text-text-primary mb-2">{result.attempt.score}%</p>
      <p className="text-sm text-text-secondary mb-6">
        {result.xp ? `+${result.xp.xpAwarded} XP ganados` : "Sin XP (test de nivel u otro tipo sin recompensa)"}
      </p>
      <div className="text-left bg-surface border border-border rounded-lg p-4 mb-4">
        {Object.entries(result.sectionScores).map(([name, score]: [string, any]) => (
          <div key={name} className="flex justify-between text-sm py-1">
            <span className="text-text-secondary">{name}</span>
            <span className="text-text-primary">{score.correct}/{score.total}</span>
          </div>
        ))}
      </div>
      <Link to="/exams" className="text-sm text-text-secondary underline">Volver al catálogo</Link>
    </div>
  );
}
