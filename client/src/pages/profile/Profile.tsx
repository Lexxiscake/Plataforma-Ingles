// Perfil — GAMIFICATION.md §4: catálogo de insignias, obtenidas y bloqueadas con criterio visible.
import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiClient";
import { getUserHeatmap } from "../../services/userService";

const BADGE_CATALOG: { id: string; name: string; criteria: string }[] = [
  { id: "first_lesson", name: "Primer paso", criteria: "Completa tu primera lección" },
  { id: "alphabet_master", name: "Maestro del Alfabeto", criteria: "Domina el 100% del abecedario" },
  { id: "words_100", name: "Cien palabras", criteria: "Domina 100 palabras distintas" },
  { id: "verbs_50", name: "Cincuenta verbos", criteria: "Domina 50 verbos irregulares" },
  { id: "vocab_500", name: "Vocabulario en marcha", criteria: "300 palabras dominadas" },
  { id: "level_b2", name: "Nivel B2 alcanzado", criteria: "Domina 20 palabras de nivel B2" },
  { id: "streak_7", name: "Una semana constante", criteria: "7 días de racha" },
  { id: "streak_30", name: "Un mes de hábito", criteria: "30 días de racha" },
  { id: "streak_100", name: "Cien días", criteria: "100 días de racha" },
  { id: "exam_first_pass", name: "Primer simulador superado", criteria: "Aprueba un simulador completo" },
  { id: "exam_perfect", name: "Puntaje perfecto", criteria: "100% en cualquier examen" },
];

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [heatmap, setHeatmap] = useState<{ date: string; itemsStudied: number }[]>([]);

  useEffect(() => {
    apiFetch("/gamification/profile").then((r) => r.json()).then(setProfile);
    getUserHeatmap(90).then(setHeatmap);
  }, []);

  const earnedIds = new Set((profile?.achievements ?? []).map((a: any) => a.badgeId));

  return (
    <div>
      <h1 className="text-xl font-medium text-text-primary mb-1">Perfil</h1>
      <p className="text-sm text-text-secondary mb-6">
        Nivel {profile?.level ?? "—"} · {profile?.xpTotal ?? "—"} XP · racha {profile?.streakCount ?? "—"} días
      </p>

      <div className="bg-surface border border-border rounded-lg p-4 mb-4">
        <p className="text-sm font-medium text-text-primary mb-3">
          Insignias — {earnedIds.size} de {BADGE_CATALOG.length}
        </p>
        <div className="grid grid-cols-4 gap-2">
          {BADGE_CATALOG.map((badge) => {
            const earned = earnedIds.has(badge.id);
            return (
              <div
                key={badge.id}
                title={badge.criteria}
                className={`rounded-lg p-3 text-center border ${
                  earned ? "bg-green-50 border-green-200" : "bg-bg-tertiary border-border opacity-50"
                }`}
              >
                <p className={`text-xl mb-1 ${earned ? "" : "grayscale"}`}>🏅</p>
                <p className="text-[10px] text-text-primary leading-tight">{badge.name}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-4">
        <p className="text-sm font-medium text-text-primary mb-2">Actividad reciente</p>
        {heatmap.length > 0 ? (
          <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
            {heatmap.map((d) => (
              <div key={d.date} className="flex justify-between text-xs text-text-secondary">
                <span>{d.date}</span>
                <span>{d.itemsStudied} ítems</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted">Sin actividad registrada todavía.</p>
        )}
      </div>
    </div>
  );
}
