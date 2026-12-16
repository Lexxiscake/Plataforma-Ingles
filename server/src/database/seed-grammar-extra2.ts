import type { GrammarTopicSeed } from "./seed-grammar-a";

const T = (
  level: string,
  title: string,
  explanation: string,
  examples: GrammarTopicSeed["examples"],
  mistakes: GrammarTopicSeed["mistakes"],
  tip: string
): GrammarTopicSeed => ({ level, title, explanation, examples, mistakes, tip });

export const GRAMMAR_EXTRA2: GrammarTopicSeed[] = [
  T("a2", "All / None / Most con sustantivos",
    "all (todos), none (ninguno), most (la mayoría),half (la mitad) + of the / of + pronombre: all of the students, none of them. Con incontables: all of the water.",
    [
      { en: "None of the tickets are available.", es: "Ninguna entrada está disponible." },
      { en: "Most of the work is done.", es: "La mayor parte del trabajo está hecha." },
    ],
    [{ wrong: "All students are passed.", right: "All (of) the students passed.", explanation: "all + sustantivo directo o all of the…; el verbo concuerda con el sustantivo real." }],
    "all of + the/them/us; most of + the/it; none of + them/the. Nunca «all of students» sin artículo."),

  T("b1", "Preguntas indirectas con WH (repaso fino)",
    "Tras verbos como know, tell me, wonder: orden de afirmación. La palabra interrogativa hace de puente. «Can you tell me where she lives?» (no «where does she live» dentro).",
    [
      { en: "Do you know how much it costs?", es: "¿Sabes cuánto cuesta?" },
      { en: "Tell me why you are late.", es: "Dime por qué llegas tarde." },
    ],
    [{ wrong: "Tell me where does she live.", right: "Tell me where she lives.", explanation: "Dentro de la indirecta no hay inversión ni do auxiliar." }],
    "Si suena a pregunta ¿…? con orden invertido dentro, está mal: la indirecta es afirmación con WH pegado."),

  T("b2", "Pasiva con verbos de decir: It is said that…",
    "Para reportes sin fuente: It is said that… / It is believed that… + oración. Variante con sujeto: She is said to be rich (se dice que es rica). Muy de noticias y exámenes.",
    [
      { en: "It is said that the company is expanding.", es: "Se dice que la empresa se está expandiendo." },
      { en: "He is believed to be innocent.", es: "Se cree que es inocente." },
    ],
    [{ wrong: "It is said that he is rich yesterday.", right: "It was said that he was rich.", explanation: "El segundo verbo sigue el tiempo del «se dice»: ayer era «was said»." }],
    "It is said that + cláusula / Persona is said to + infinitivo: dos moldes, mismo significado."),

  T("b2", "Futuro perfecto y futuro continuo",
    "will have + participio (By June, I will have finished = para junio ya habré terminado). Futuro continuo: will be + -ing (This time tomorrow I'll be flying). El perfecto mira un punto futuro y mira hacia atrás.",
    [
      { en: "By next week, we will have moved house.", es: "Para la próxima semana ya nos habremos mudado." },
      { en: "Don't call at eight; I'll be sleeping.", es: "No llames a las ocho; estaré durmiendo." },
    ],
    [{ wrong: "By June I will finish my degree (si ya estará terminada)", right: "By June I will have finished my degree.", explanation: "«By + momento futuro» con acción ya completa en ese punto pide futuro perfecto." }],
    "By + fecha futura + will have = «para entonces ya…»: la señal más clara del futuro perfecto."),

  T("b2", "Wish con would y cláusulas de queja",
    "wish + would + verbo para quejas sobre situaciones que otros pueden cambiar: I wish you would listen. No va con hechos propios incontrolables (para eso: wish + pasado).",
    [
      { en: "I wish you would stop shouting.", es: "Ojalá dejaras de gritar." },
      { en: "She wishes she were more organized.", es: "Ella desearía ser más organizada." },
    ],
    [{ wrong: "She wishes she would be more organized.", right: "She wishes she were more organized.", explanation: "Características propias inmutables van con pasado simple (were), no con would." }],
    "would tras wish = petición de cambio a otro; pasado simple tras wish = deseo sobre uno mismo"),

  T("c1", "Subjuntivo tras suggest / insist / recommend",
    "Tras verbos de recomendación/exigencia (suggest, insist, recommend, demand) + that + sujeto + forma base (sin -s): I suggest that he be on time. Muy formal/estadounidense; en GB se oye también «should».",
    [
      { en: "The doctor suggested that she rest for a week.", es: "El médico sugirió que descansara una semana." },
      { en: "I recommend that he be examined immediately.", es: "Recomiendo que lo examinen de inmediato." },
    ],
    [{ wrong: "I suggest that he is on time.", right: "I suggest that he be on time / should be on time.", explanation: "Tras suggest que va forma base (be, go, have), no presente normal." }],
    "Verbos detonantes: suggest, recommend, insist, demand, propose, require + that + base."),

  T("c1", "Oraciones hendidas (cleft sentences)",
    "It was X that… / What … is … enfatizan un elemento: It was Ana who called (fue Ana quien llamó). What I need is a break (lo que necesito es un descanso). Clave en escritura B2/C1.",
    [
      { en: "It was the rain that ruined our picnic.", es: "Fue la lluvia lo que arruinó nuestro picnic." },
      { en: "What I really need is more practice.", es: "Lo que realmente necesito es más práctica." },
    ],
    [{ wrong: "Was Ana who called yesterday (orden roto)", right: "It was Ana who called yesterday.", explanation: "La hendida siempre empieza «It was…» o «What… is…»." }],
    "Si quieres subrayar UNA parte de la frase, métela en «It was ___ that…»."),

  T("c1", "Cláusulas de participio perfecto: Having done…",
    "Having + participio = acción anterior completada, versión elegante de «after…»: Having finished, she left. Alternativas: Having been warned, he was careful.",
    [
      { en: "Having read the instructions, I started the machine.", es: "Habiendo leído las instrucciones, encendí la máquina." },
      { en: "Having been warned twice, he finally stopped.", es: "Habiendo sido advertido dos veces, finalmente paró." },
    ],
    [{ wrong: "Having finished, the machine was started by me (sujeto distinto)", right: "Having finished reading, I started the machine.", explanation: "El sujeto de la principal debe ser quien hizo la primera acción." }],
    "Having done = «después de haber hecho»: mismo sujeto, acción anterior completada."),
];
