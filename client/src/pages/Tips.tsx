import { ModuleHeader } from "../components/ModuleHeader";
import { AudioButton } from "../components/AudioButton";
import { Link } from "react-router-dom";

interface Tip {
  title: string;
  why: string;
  how: string[];
  example?: string;
}

const TIPS: Tip[] = [
  {
    title: "Aprende frases completas, no palabras sueltas",
    why: "El cerebro guarda bloques («chunks»), no piezas. Una palabra aislada (run) se olvida; una frase con ella («I run every morning») se queda porque viene con contexto.",
    how: [
      "Cada palabra nueva, guárdala dentro de una frase corta que puedas decir hoy.",
      "En tus flashcards, la respuesta debe ser la frase entera, no solo la traducción.",
      "Cambia un detalle de la frase y úsala en voz alta (hoy / mañana / con mi hermano).",
    ],
    example: "No: run = correr. Sí: «I run to work every day» (Corro al trabajo cada día).",
  },
  {
    title: "La regla del 80%: input comprensible",
    why: "Aprendes más rápido cuando entiendes casi todo (80–90%) y solo adivinas el resto. Si no entiendes nada, no hay ancla donde colgar lo nuevo; si entiendes el 100%, no hay nada nuevo que aprender.",
    how: [
      "Elige series infantiles, podcasts lentos y libros graduados de tu nivel +1.",
      "Lee primero en inglés; la traducción, solo al final para verificar.",
      "Subtítulos en inglés (nunca en español) si miras series.",
    ],
    example: "Peppa Pig con subtítulos en inglés vale más que una película adulta sin subtítulos para un A1.",
  },
  {
    title: "Repite en voz alta: la técnica shadowing",
    why: "Imitar el ritmo y la entonación de un hablante nativo entrena pronunciación, memoria muscular y velocidad de procesamiento a la vez.",
    how: [
      "Pon una frase de esta app (botón de audio) y escúchala.",
      "Repítela AL MISMO TIEMPO que suena, copiando la melodía.",
      "Tres repeticiones por frase, exagerando la entonación al principio.",
    ],
    example: "Escucha «I would like a coffee, please» y dilo pegado al audio, igualito.",
  },
  {
    title: "Habla contigo mismo (self-talk) desde el día 1",
    why: "Pensar en inglés mientras haces cosas convierte cada minuto en práctica de producción, sin necesitar un compañero.",
    how: [
      "Narra lo que haces: «I'm making coffee. I'm going to work.»",
      "Describe tu día cada noche en 5 frases en voz alta.",
      "Cuando no sepas decir algo, rodéalo («the thing for opening doors») y busca esa palabra después.",
    ],
    example: "«I'm hungry. I'll cook pasta with tomatoes» mientras cocinas: práctica gratuita diaria.",
  },
  {
    title: "La repetición espaciada: poco cada día, siempre",
    why: "La memoria decae de forma predecible: sin repaso pierdes ~50% en una hora. Repasar justo antes de olvidar (el sistema SRS de esta app) convierte memoria corta en larga con minutos al día.",
    how: [
      "Haz tu repaso diario aunque sea de 3 minutos: la constancia vence a la intensidad.",
      "Califica con honestidad en las flashcards: si dudas, es «Difícil» (repaso pronto).",
      "No acumules ignorancia: si fallas una tarjeta 3 veces, crea una frase más simple para ella.",
    ],
    example: "10 minutos diarios × 365 días = 60 horas de estudio… y tu racha lo hace imposible de saltar.",
  },
  {
    title: "Las preposiciones se aprenden con el cuerpo",
    why: "in/on/at no se memorizan con lógica: se sienten. «put the book ON the table» mientras lo haces graba la imagen correcta.",
    how: [
      "Practica con objetos reales: in = dentro, on = encima, at = punto.",
      "Asocia cada verbo frecuente con su preposición: depend on, listen to, wait for, interested in.",
      "Frases ficha: «I'm at home», «in the morning», «on Monday» — apréndelas como bloques.",
    ],
    example: "Chant: in June, on Friday, at 7 — zoom in → on → at.",
  },
  {
    title: "Piensa en patrones, no en reglas sueltas",
    why: "Los patrones «I would like…», «Do you want…?», «I'm going to…» cubren el 80% de la conversación diaria. Dominar 20 patrones vale más que 200 reglas a medias.",
    how: [
      "Aprende cada patrón con 3 frases propias.",
      "Cambia los huecos: patrón + tus palabras = frases infinitas correctas.",
      "En gramática, estudia primero la estructura con ejemplos, la explicación después.",
    ],
    example: "Patrón «I'm going to + verbo»: «I'm going to study», «…to travel», «…to call her».",
  },
  {
    title: "Los verbos irregulares en familia",
    why: "Muchos comparten patrón: sing/sang/sung, ring/rang/rung, swim/swam/swum. Agruparlos reduce 100 verbos a ~10 familias sonoras.",
    how: [
      "Estudia los irregulares del módulo Verbos en orden de frecuencia.",
      "Di el ritmo en voz alta: go–went–gone, như una canción (o es exactamente eso).",
      "Escríbelos en frases: ayer (past) y alguna vez (participle con have).",
    ],
    example: "«go – went – gone» al ritmo de una marcha: en una semana no lo olvidas.",
  },
  {
    title: "Escucha mucho antes de corregir gramática",
    why: "La gramática se asimila por exposición: tras cientos de ejemplos correctos, «suena mal» aparece como intuición. Corregir pronto la gramática solo crea miedo a hablar.",
    how: [
      "10 min de escucha al día (series subtituladas, podcasts, frases de esta app).",
      "Imita fragmentos que te gusten, palabra por palabra (shadowing).",
      "La gramática de esta app úsala para entender lo que oyes, no como tarea previa.",
    ],
    example: "Escucha «Could you help me, please?» 20 veces hoy: mañana lo dirás sin pensar la regla.",
  },
  {
    title: "Tu rutina de 20 minutos (copia y pega cada día)",
    why: "Una rutina corta y fija se vuelve hábito; los atracones de domingo no. Este plan usa exactamente las secciones de esta plataforma.",
    how: [
      "3 min — Repaso: vacía tu cola de repaso (sección Repaso).",
      "7 min — Lección nueva: una sesión corta de vocabulario o verbos.",
      "5 min — Gramática: un tema + sus ejemplos en voz alta.",
      "5 min — Cierre: plan diario o 1 ejercicio, y a mantener la racha.",
    ],
    example: "A la misma hora cada día + tu racha en el inicio = el hábito se mantiene solo.",
  },
];

export default function Tips() {
  return (
    <div>
      <ModuleHeader
        jpMark="★"
        eyebrow="Método · Aprender más rápido"
        title="Tips para aprender inglés"
        description="Nada de trucos mágicos: esto es lo que la ciencia del aprendizaje demuestra que funciona (y cómo hacerlo con lo que ya tienes en esta app, en 20 minutos al día)."
      >
        <div className="flex flex-wrap gap-2">
          <Link
            to="/daily-plan"
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-sm font-medium transition-all active:scale-[0.97]"
          >
            Abrir mi plan de hoy
          </Link>
          <Link
            to="/review"
            className="px-4 py-2 rounded-lg border border-border hover:border-border-strong text-sm text-text-primary transition-all active:scale-[0.97]"
          >
            Ir al repaso
          </Link>
        </div>
      </ModuleHeader>

      <div className="space-y-4 max-w-[820px]">
        {TIPS.map((tip, i) => (
          <article
            key={tip.title}
            className="bg-surface border border-border rounded-2xl shadow-card p-5 sm:p-6 animate-enter"
            style={{ animationDelay: `${Math.min(i * 40, 280)}ms` }}
          >
            <div className="flex items-start gap-3.5">
              <span className="w-9 h-9 rounded-full bg-accent-soft text-accent flex items-center justify-center text-sm font-bold tabular-nums shrink-0">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-medium text-text-primary">{tip.title}</h2>
                <p className="text-sm text-text-secondary mt-1.5 leading-relaxed">{tip.why}</p>
                <ul className="mt-3 space-y-1.5">
                  {tip.how.map((step, j) => (
                    <li key={j} className="flex gap-2 text-sm text-text-secondary leading-relaxed">
                      <span className="text-accent font-medium shrink-0">·</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
                {tip.example && (
                  <div className="mt-3.5 flex items-start justify-between gap-3 rounded-xl bg-bg-secondary border border-border px-3.5 py-2.5">
                    <p className="text-sm text-text-primary leading-relaxed">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-text-muted block mb-0.5">Ejemplo</span>
                      {tip.example}
                    </p>
                    <AudioButton text={tip.example.replace(/^[^:]*:\s*/, "")} />
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
        <p className="text-center text-sm text-text-muted py-4">
          La constancia de 20 minutos diarios supera a cualquier maratón de domingo. Tu racha está en Inicio.
        </p>
      </div>
    </div>
  );
}
