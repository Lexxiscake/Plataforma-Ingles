// Redacción corta con corrección guiada por patrones: requisitos del prompt,
// estructura objetivo, errores típicos con explicación y respuesta modelo.
import { useEffect, useMemo, useState } from "react";
import { PageSkeleton } from "../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../components/ModuleHeader";
import { AudioButton } from "../components/AudioButton";
import { IconCheck } from "../components/Icons";
import { listByModule, ContentItem } from "../services/contentService";
import { submitReview } from "../services/reviewService";

const LEVELS = ["all", "a1", "a2", "b1", "b2"] as const;

interface Finding {
  wrong: string;
  right: string;
  explanation: string;
}

const THIRD_PERSON_BASES = [
  "go", "do", "watch", "teach", "study", "play", "read", "write", "eat", "drink", "sleep", "work", "live",
  "speak", "like", "love", "want", "need", "know", "think", "run", "swim", "sing", "buy", "take", "make",
  "come", "see", "call", "help", "start", "finish", "visit", "travel", "cook", "clean", "try", "fly",
];
const PAST_FORMS: Record<string, string> = {
  go: "went", see: "saw", eat: "ate", buy: "bought", take: "took", come: "came", run: "ran", swim: "swam",
  sing: "sang", drink: "drank", write: "wrote", read: "read", speak: "spoke", drive: "drove", give: "gave",
  find: "found", leave: "left", begin: "began", sleep: "slept", meet: "met", sit: "sat", lose: "lost",
  pay: "paid", send: "sent", teach: "taught", bring: "brought", catch: "caught", choose: "chose", forget: "forgot",
};

function analyze(text: string): Finding[] {
  const findings: Finding[] = [];
  const trimmed = text.trim();
  if (!trimmed) return findings;

  if (!/^[A-ZÁÉÍÓÚÑ]/.test(trimmed)) {
    findings.push({ wrong: trimmed.slice(0, 24) + "…", right: "Empieza con mayúscula", explanation: "Toda oración en inglés comienza con mayúscula." });
  }
  if (!/[.!?]$/.test(trimmed)) {
    findings.push({ wrong: "…sin punto final", right: "Termina cada oración con . ! o ?", explanation: "El punto final marca el cierre; sin él la frase queda abierta." });
  }
  if (/\bi\b/.test(text)) {
    findings.push({ wrong: "i", right: "I", explanation: "El pronombre «yo» (I) siempre va en mayúscula en inglés." });
  }
  if (/ {2,}/.test(text)) {
    findings.push({ wrong: "doble espacio", right: "un espacio", explanation: "En inglés digital se usa un solo espacio entre palabras." });
  }
  for (const m of text.matchAll(/\b(a|an)\s+([a-z]+)/gi)) {
    const article = m[1].toLowerCase();
    const next = m[2].toLowerCase();
    const vowelSound = /^[aeiou]/.test(next) && !next.startsWith("uni") && !next.startsWith("one");
    if (article === "a" && vowelSound) {
      findings.push({ wrong: m[0], right: `an ${next}`, explanation: "Antes de sonido vocálico va «an»: an apple, an hour." });
    } else if (article === "an" && !vowelSound) {
      findings.push({ wrong: m[0], right: `a ${next}`, explanation: "Antes de sonido consonántico va «a»: an solo precede a vocal." });
    }
  }
  const thirdRe = new RegExp(`\\b(he|she|it)\\s+(${THIRD_PERSON_BASES.join("|")})\\b`, "gi");
  for (const m of text.matchAll(thirdRe)) {
    const verb = m[2];
    const fixed = /(s|x|z|ch|sh|o)$/.test(verb) ? `${verb}es` : /[^aeiou]y$/.test(verb) ? `${verb.slice(0, -1)}ies` : `${verb}s`;
    findings.push({
      wrong: m[0],
      right: `${m[1]} ${fixed}`,
      explanation: "Con he/she/it el presente simple lleva -s (o -es): she plays, he watches.",
    });
  }
  if (/\b(yesterday|last night|last week|last year)\b/i.test(text)) {
    for (const [base, past] of Object.entries(PAST_FORMS)) {
      if (new RegExp(`\\b${base}\\b`, "i").test(text) && !new RegExp(`\\b${past}\\b`, "i").test(text)) {
        findings.push({
          wrong: `…${base}… (con ayer)`,
          right: `…${past}…`,
          explanation: `Con «ayer/la semana pasada» el verbo va en pasado: ${base} → ${past}.`,
        });
      }
    }
  }
  if (/\bwill\s+to\b/i.test(text)) {
    findings.push({ wrong: "will to…", right: "will + verbo (sin «to»)", explanation: "Tras will nunca va «to»: will call, no will to call." });
  }
  if (/\bdid\s+to\b/i.test(text)) {
    findings.push({ wrong: "did to…", right: "did + verbo base", explanation: "Tras did el verbo va en su forma base, sin «to» y sin pasado." });
  }
  return findings.slice(0, 8);
}

export default function Writing() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [level, setLevel] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSelectedId(null);
    setText("");
    setSubmitted(false);
    listByModule("writing", level === "all" ? undefined : level)
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [level]);

  const selected = items.find((i) => i.id === selectedId) ?? null;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const findings = useMemo(() => analyze(text), [text]);

  const requirementChecks = useMemo(() => {
    if (!selected) return [];
    const lower = text.toLowerCase();
    const checks: { label: string; ok: boolean }[] = [
      { label: `Mínimo ${selected.content.minWords ?? 40} palabras (${wordCount})`, ok: wordCount >= (selected.content.minWords ?? 40) },
      ...((selected.content.mustUse as string[] | undefined) ?? []).map((w) => ({
        label: `Usa «${w}»`,
        ok: lower.includes(w.toLowerCase()),
      })),
    ];
    if (selected.content.targetRegex) {
      try {
        checks.push({
          label: `Estructura objetivo: ${selected.content.targetLabel ?? "estructura del tema"}`,
          ok: new RegExp(String(selected.content.targetRegex), "i").test(text),
        });
      } catch { /* regex inválida en datos: se ignora */ }
    }
    return checks;
  }, [selected, text, wordCount]);

  async function submit() {
    if (!selected || busy) return;
    setBusy(true);
    const reqOk = requirementChecks.filter((c) => c.ok).length;
    const ratio = requirementChecks.length ? reqOk / requirementChecks.length : 0;
    const quality = ratio >= 0.8 && findings.length <= 2 ? 5 : ratio >= 0.5 ? 3 : 0;
    try {
      await submitReview(selected.id, quality);
    } catch { /* best-effort */ } finally {
      setBusy(false);
      setSubmitted(true);
    }
  }

  if (loading) return <PageSkeleton rows={4} />;

  return (
    <div>
      <ModuleHeader
        jpMark="✎"
        eyebrow="Escritura guiada · A1–B2"
        title="Escribir en inglés"
        description="Redacciones cortas con andamiaje: usa las palabras y la estructura objetivo, y la corrección por patrones te muestra justo qué arreglar y por qué."
      >
        <LevelPills levels={LEVELS} value={level} onChange={setLevel} ariaLabel="Nivel MCER" />
      </ModuleHeader>

      {!selected ? (
        items.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-8">Todavía no hay prompts para este nivel.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2 stagger-children max-w-[860px]">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { setSelectedId(item.id); setText(""); setSubmitted(false); }}
                className="group text-left bg-surface border border-border rounded-2xl shadow-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated active:scale-[0.98]"
              >
                <span className="inline-block px-2 py-0.5 rounded-full bg-accent-soft text-accent text-[10px] font-bold uppercase mb-2">
                  {item.jlptLevel}
                </span>
                <span className="block text-base font-medium text-text-primary group-hover:text-accent transition-colors">
                  {item.content.title}
                </span>
                <span className="block text-xs text-text-muted mt-1 line-clamp-2">{item.content.promptEs}</span>
                <span className="block text-[11px] text-text-secondary mt-2">
                  Objetivo: {item.content.targetLabel} · Mín. {item.content.minWords} palabras
                </span>
              </button>
            ))}
          </div>
        )
      ) : (
        <div className="max-w-[680px] space-y-4 animate-enter">
          <button
            type="button"
            onClick={() => { setSelectedId(null); setSubmitted(false); }}
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            ← Otros prompts
          </button>

          <section className="bg-surface border border-border rounded-2xl shadow-card p-5 sm:p-6">
            <p className="text-[11px] uppercase tracking-[0.14em] text-text-muted mb-1">
              Prompt · {selected.jlptLevel.toUpperCase()}
            </p>
            <h2 className="text-lg font-medium text-text-primary mb-2">{selected.content.title}</h2>
            <p className="text-sm text-text-secondary leading-relaxed">{selected.content.promptEs}</p>
            {(selected.content.starters as string[] | undefined)?.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(selected.content.starters as string[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setText((t) => (t.trim() ? `${t.trimEnd()} ${s} ` : `${s} `))}
                    className="px-2.5 py-1.5 rounded-full bg-bg-secondary border border-border text-xs text-text-secondary hover:border-border-strong hover:text-text-primary transition-all active:scale-95"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <section className="bg-surface border border-border rounded-2xl shadow-card p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="writing-text" className="text-sm font-medium text-text-primary">
                Tu redacción
              </label>
              <span className="text-xs text-text-muted tabular-nums">{wordCount} palabras</span>
            </div>
            <textarea
              id="writing-text"
              value={text}
              onChange={(e) => { setText(e.target.value); setSubmitted(false); }}
              rows={8}
              placeholder="Escribe en inglés… (los chips de arriba insertan comienzos útiles)"
              className="w-full border border-border rounded-lg px-3.5 py-3 text-[15px] leading-relaxed outline-none focus:border-accent transition-colors resize-y min-h-[180px]"
            />

            {text.trim() && (
              <div className="mt-4 space-y-4 animate-enter">
                <div>
                  <h3 className="text-sm font-medium text-text-primary mb-2">Requisitos del prompt</h3>
                  <ul className="space-y-1.5">
                    {requirementChecks.map((c) => (
                      <li key={c.label} className={`flex items-center gap-2 text-sm ${c.ok ? "text-success" : "text-text-muted"}`}>
                        <span aria-hidden="true">{c.ok ? "✓" : "○"}</span> {c.label}
                      </li>
                    ))}
                  </ul>
                </div>

                {findings.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-text-primary mb-2">Corrección guiada por patrones</h3>
                    <div className="space-y-2">
                      {findings.map((f, i) => (
                        <div key={i} className="rounded-xl border border-border overflow-hidden text-sm">
                          <p className="bg-danger-soft text-danger px-3.5 py-2">{f.wrong}</p>
                          <p className="bg-success-soft text-success px-3.5 py-2 flex items-center gap-2">
                            <IconCheck size={14} /> {f.right}
                          </p>
                          <p className="bg-surface text-xs text-text-secondary px-3.5 py-2 leading-relaxed">{f.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {findings.length === 0 && wordCount >= 20 && (
                  <p className="flex items-center gap-2 rounded-lg bg-success-soft text-success px-3.5 py-2.5 text-sm font-medium">
                    <IconCheck size={15} /> Sin errores de patrón detectados. ¡Buen trabajo!
                  </p>
                )}

                {!submitted ? (
                  <button
                    type="button"
                    disabled={busy || wordCount < 10}
                    onClick={submit}
                    className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {busy ? "Guardando…" : "Entregar y registrar en mi repaso"}
                  </button>
                ) : (
                  <>
                    <p className="flex items-center justify-center gap-2 rounded-lg bg-success-soft text-success px-4 py-3 text-sm font-medium">
                      <IconCheck size={16} /> Redacción registrada: suma XP y vuelve en tu repaso espaciado.
                    </p>
                    {selected.content.modelAnswer && (
                      <div className="rounded-xl border border-border bg-bg-secondary px-4 py-3 animate-enter">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-1">
                          Respuesta modelo (un ejemplo correcto, no la única válida)
                        </p>
                        <p className="text-sm text-text-primary leading-relaxed">{String(selected.content.modelAnswer)}</p>
                        <div className="flex justify-end mt-1">
                          <AudioButton text={String(selected.content.modelAnswer)} />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
