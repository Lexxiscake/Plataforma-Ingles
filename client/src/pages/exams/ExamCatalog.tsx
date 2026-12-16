import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { useNavigate } from "react-router-dom";
import { listExams, startExam } from "../../services/examService";

export default function ExamCatalog() {
  const navigate = useNavigate();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listExams().then((data) => {
      setExams(data);
      setLoading(false);
    });
  }, []);

  async function handleStart(examId: string) {
    const result = await startExam(examId);
    navigate(`/exams/active/${result.attemptId}`, { state: result });
  }

  if (loading) return <PageSkeleton rows={4} />;

  return (
    <div>
      <h1 className="text-xl font-medium text-text-primary mb-1">Exámenes</h1>
      <p className="text-sm text-text-secondary mb-6">
        {exams.length > 0 ? `${exams.length} exámenes disponibles` : "Aún no hay exámenes sembrados como contenido real."}
      </p>
      <div className="grid grid-cols-3 gap-3">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-surface border border-border rounded-lg p-4">
            <p className="text-sm font-medium text-text-primary mb-1">{exam.title}</p>
            <p className="text-xs text-text-muted mb-3">{exam.durationMinutes} min · {exam.examType}</p>
            <button
              onClick={() => handleStart(exam.id)}
              className="w-full py-1.5 bg-text-primary text-bg-primary rounded-md text-xs"
            >
              Iniciar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
