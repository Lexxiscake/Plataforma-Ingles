// Prompts de redacción corta con corrección guiada por patrones.
export interface WritingSeed {
  slug: string;
  level: string;
  title: string;
  promptEs: string;
  mustUse: string[];
  starters: string[];
  minWords: number;
  targetLabel: string;
  targetRegex: string;
}

export const WRITING_SEED_EN: WritingSeed[] = [
  {
    slug: "writing-my-day-a1",
    level: "a1",
    title: "Mi rutina diaria",
    promptEs: "Describe tu día típico: a qué hora te despiertas, qué haces en la mañana, en la tarde y en la noche. Usa el presente simple.",
    mustUse: ["wake up", "work", "eat", "sleep"],
    starters: ["Every day I wake up at...", "In the morning I...", "In the evening I..."],
    minWords: 40,
    targetLabel: "Presente simple (rutinas)",
    targetRegex: "\\b(wake|work|eat|sleep|study|read|go|cook)\\b",
  },
  {
    slug: "writing-my-weekend-a1",
    level: "a1",
    title: "Mi fin de semana",
    promptEs: "Cuenta qué haces normalmente el fin de semana y qué te gusta hacer con tu familia o amigos.",
    mustUse: ["weekend", "family", "like", "friend"],
    starters: ["On weekends I usually...", "I like to...", "My family and I..."],
    minWords: 40,
    targetLabel: "Presente simple + like to",
    targetRegex: "\\blike\\b",
  },
  {
    slug: "writing-last-holiday-a2",
    level: "a2",
    title: "Mis últimas vacaciones",
    promptEs: "Narra tus últimas vacaciones en pasado: dónde fuiste, qué hiciste y cómo fue el clima. Usa el pasado simple.",
    mustUse: ["went", "saw", "ate", "weather"],
    starters: ["Last year I went to...", "The weather was...", "We ate..."],
    minWords: 60,
    targetLabel: "Pasado simple",
    targetRegex: "\\b(went|saw|ate|visited|enjoyed|was|were|had)\\b",
  },
  {
    slug: "writing-plans-a2",
    level: "a2",
    title: "Mis planes futuros",
    promptEs: "Escribe tres planes para el próximo año usando «going to» y uno con «will» (decisión espontánea).",
    mustUse: ["going to", "travel", "learn", "will"],
    starters: ["Next year I'm going to...", "I will also...", "In the future I want to..."],
    minWords: 50,
    targetLabel: "going to / will",
    targetRegex: "\\bgoing to\\b",
  },
  {
    slug: "writing-experience-b1",
    level: "b1",
    title: "Una experiencia inolvidable",
    promptEs: "Describe una experiencia que tuviste alguna vez (viaje, concierto, examen). Usa presente perfecto para la experiencia y pasado simple para los detalles.",
    mustUse: ["have", "first", "because", "never or ever"],
    starters: ["I have never...", "The first time I...", "It happened because..."],
    minWords: 80,
    targetLabel: "Presente perfecto (experiencias)",
    targetRegex: "\\bhave\\s+(never|ever|been|done|seen|had)\\b|\\bhas\\s+(never|ever)\\b",
  },
  {
    slug: "writing-compare-b1",
    level: "b1",
    title: "Mi ciudad y otra ciudad",
    promptEs: "Compara tu ciudad con otra que conozcas: tamaño, gente, comida y vida nocturna. Usa comparativos y superlativos.",
    mustUse: ["bigger", "more", "than", "most"],
    starters: ["My city is bigger than...", "People here are more...", "The best part is..."],
    minWords: 70,
    targetLabel: "Comparativos",
    targetRegex: "\\b(bigger|smaller|more|less|better|worse|than)\\b",
  },
  {
    slug: "writing-opinion-b2",
    level: "b2",
    title: "¿Trabajo remoto o presencial?",
    promptEs: "Da tu opinión sobre el trabajo remoto con argumentos a favor y en contra, usando conectores formales (however, therefore, although) y una condición (if…).",
    mustUse: ["however", "although", "therefore", "if"],
    starters: ["In my opinion, remote work...", "Although it saves time,...", "Therefore, companies should..."],
    minWords: 100,
    targetLabel: "Conectores formales + condicional",
    targetRegex: "\\b(however|although|therefore)\\b",
  },
  {
    slug: "writing-change-b2",
    level: "b2",
    title: "Un cambio importante en tu vida",
    promptEs: "Describe un cambio importante que viviste y cómo te afectó, usando pasado continuo para el contexto y perfecto para el resultado actual.",
    mustUse: ["changed", "because", "since", "have"],
    starters: ["My life changed when...", "While I was...", "Since then I have..."],
    minWords: 90,
    targetLabel: "Pasado continuo + perfecto",
    targetRegex: "\\b(was|were)\\s+\\w+ing\\b",
  },
];

// Respuesta modelo por prompt (un ejemplo correcto, no la única respuesta válida)
export const WRITING_MODEL_ANSWERS: Record<string, string> = {
  "writing-my-day-a1":
    "Every day I wake up at six. I take a shower and eat bread and eggs for breakfast. I work from nine to five. In the evening I read a book and I sleep at eleven.",
  "writing-my-weekend-a1":
    "On weekends I usually stay home with my family. I like to cook pasta and watch a movie with my friends. My sister plays football and I read in the park.",
  "writing-last-holiday-a2":
    "Last year I went to the beach with my family. The weather was sunny and hot. We swam in the sea, ate fish, and visited a small village. It was the best holiday of my life.",
  "writing-plans-a2":
    "Next year I'm going to travel to Japan and learn Japanese. I will also save money for a new computer. I'm going to study English every day because I want a better job.",
  "writing-experience-b1":
    "I have never flown in an airplane before last summer. The first time I traveled, I was very nervous because I had never left my country. Since then I have traveled to three countries and I have never forgotten that feeling.",
  "writing-compare-b1":
    "My city is bigger and noisier than the small town where I was born. People here are more hurried, but the food is better. The most beautiful part of my city is the old square in spring.",
  "writing-opinion-b2":
    "Although remote work saves commuting time, it can be lonely. However, many companies have discovered that workers are more productive at home. Therefore, I believe a hybrid model is the best option.",
  "writing-change-b2":
    "My life changed when I started working nights. While I was sleeping during the day, my friends were awake, and I missed everything. Since then I have organized my schedule better and I have felt healthier.",
};
