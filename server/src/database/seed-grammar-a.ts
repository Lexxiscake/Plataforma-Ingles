// Temas de gramática A1–A2: explicación en español, ejemplos y errores típicos.
export interface GrammarTopicSeed {
  level: string;
  title: string;
  explanation: string;
  examples: { en: string; es: string }[];
  mistakes: { wrong: string; right: string; explanation: string }[];
  tip: string;
}

const T = (
  level: string,
  title: string,
  explanation: string,
  examples: GrammarTopicSeed["examples"],
  mistakes: GrammarTopicSeed["mistakes"],
  tip: string
): GrammarTopicSeed => ({ level, title, explanation, examples, mistakes, tip });

export const GRAMMAR_A: GrammarTopicSeed[] = [
  T("a1", "El verbo BE: am / is / are",
    "«Ser/estar» en presente: I am, you/he/she/it is, we/you/they are. En negativo: am not, isn't, aren't. Pregunta: invierte el verbo (Are you ready?).",
    [
      { en: "I am a student.", es: "Soy estudiante." },
      { en: "She is my friend.", es: "Ella es mi amiga." },
      { en: "They are at home.", es: "Ellos están en casa." },
    ],
    [{ wrong: "I is happy.", right: "I am happy.", explanation: "Con I siempre va am, nunca is." }],
    "Truco: aprende bloques completos: I am, he is, they are. Nunca traduzcas palabra por palabra."),

  T("a1", "Artículos: a / an / the",
    "a/an = «un/una» (algo no específico): a dog, an apple (an antes de sonido vocálico). the = «el/la/los/las» cuando es algo concreto o único: the sun, the book on the table. Sin artículo: cosas en general (I like dogs).",
    [
      { en: "I need a pen.", es: "Necesito un bolígrafo." },
      { en: "She eats an orange.", es: "Ella come una naranja." },
      { en: "The sun is hot today.", es: "El sol está caliente hoy." },
    ],
    [{ wrong: "I am teacher.", right: "I am a teacher.", explanation: "Profesiones llevan a/an: a teacher, an engineer." }],
    "An va por el SONIDO, no la letra: an hour (la h no suena), a university (suena «yu»)."),

  T("a1", "Pronombres personales y posesivos",
    "Sujeto: I, you, he, she, it, we, they. Objeto: me, you, him, her, it, us, them. Posesivos: my, your, his, her, its, our, their. Posesivos independientes: mine, yours, his, hers, ours, theirs.",
    [
      { en: "Give it to me, please.", es: "Dámelo a mí, por favor." },
      { en: "Her car is red. That car is hers.", es: "Su coche (de ella) es rojo. Ese coche es de ella." },
      { en: "Our house is big.", es: "Nuestra casa es grande." },
    ],
    [{ wrong: "Me is a student.", right: "I am a student.", explanation: "Al inicio de frase (sujeto) va I, no me." }],
    "Ojo: 'its' (sin apóstrofe) = suyo (de una cosa); «it's» = it is (eso es)."),

  T("a1", "Presente simple: hábitos y rutinas",
    "Acciones habituales o verdades generales. Sujeto: verbo tal cual (I work). Tercera persona (he/she/it): agrega -s (she works). Negativo: don't/doesn't + verbo. Pregunta: Do/Does + sujeto + verbo.",
    [
      { en: "I get up at seven.", es: "Me levanto a las siete." },
      { en: "He plays football on Sundays.", es: "Él juega fútbol los domingos." },
      { en: "Do you speak English?", es: "¿Hablas inglés?" },
    ],
    [{ wrong: "She don't like coffee.", right: "She doesn't like coffee.", explanation: "Con he/she/it el auxiliar es doesn't, y el verbo pierde la -s: doesn't like." }],
    "La -s de tercera persona es tu mejor amiga: escúchala y ya suenas natural."),

  T("a1", "Adverbios de frecuencia",
    "Indican cuánto a menudo: always (100%), usually (80%), often (60%), sometimes (40%), rarely (20%), never (0%). Van ANTES del verbo principal: I always study. Con BE van después: I am always busy.",
    [
      { en: "I usually drink coffee in the morning.", es: "Normalmente bebo café en la mañana." },
      { en: "She never eats meat.", es: "Ella nunca come carne." },
      { en: "Are you often tired?", es: "¿Estás cansado a menudo?" },
    ],
    [{ wrong: "I study always English.", right: "I always study English.", explanation: "El adverbio va antes del verbo (salvo con be)." }],
    "Imagínales como un termómetro: always = 100%, never = 0%."),

  T("a1", "This / That / These / Those y demostrativos",
    "this = esto (cerca, singular), that = eso (lejos, singular), these = estos (cerca, plural), those = esos (lejos, plural).",
    [
      { en: "This book is mine.", es: "Este libro es mío." },
      { en: "Those shoes are expensive.", es: "Esos zapatos son caros." },
    ],
    [{ wrong: "These book is new.", right: "This book is new.", explanation: "These lleva plural: these books." }],
    "Señala y di la frase completa: «this book», «those books» — así evitas mezclarlos."),

  T("a1", "There is / There are: «hay»",
    "Para decir que algo existe: There is + singular, There are + plural. Negativo: there isn't / there aren't. Se abrevia there's.",
    [
      { en: "There is a park near my house.", es: "Hay un parque cerca de mi casa." },
      { en: "There are two dogs in the yard.", es: "Hay dos perros en el patio." },
    ],
    [{ wrong: "There is two chairs.", right: "There are two chairs.", explanation: "Con plural siempre are." }],
    "Para existencia usa there is/are; para posesión usa have/has: I have a car (yo poseo), there is a car (hay un coche)."),

  T("a1", "Preguntas WH",
    "what (qué), who (quién), where (dónde), when (cuándo), why (por qué), how (cómo), how many/much (cuánto), which (cuál). Estructura: WH + auxiliar + sujeto + verbo. En respuestas «why» es típico «because».",
    [
      { en: "Where do you live?", es: "¿Dónde vives?" },
      { en: "Why are you late? — Because the bus was slow.", es: "¿Por qué llegas tarde? — Porque el autobús fue lento." },
      { en: "How many brothers do you have?", es: "¿Cuántos hermanos tienes?" },
    ],
    [{ wrong: "Where you live?", right: "Where do you live?", explanation: "Falta el auxiliar do en presente." }],
    "How + adjetivo: how old (edad), how tall (altura), how far (distancia), how long (duración)."),

  T("a1", "Can / Can't: habilidad y permiso",
    "Can + verbo en infinitivo para habilidad (I can swim), permiso (Can I go?) y posibilidad. Negativo: can't / cannot. Pregunta: Can + sujeto + verbo.",
    [
      { en: "She can speak three languages.", es: "Ella puede hablar tres idiomas." },
      { en: "Can I open the window?", es: "¿Puedo abrir la ventana?" },
    ],
    [{ wrong: "He can swims.", right: "He can swim.", explanation: "Tras can, el verbo va sin -s ni -ing." }],
    "Can nunca cambia con la persona: can, can, can para todos (a diferencia de does)."),

  T("a1", "Imperativos: órdenes y consejos",
    "Usa la forma base del verbo para dar órdenes, instrucciones y consejos amables: Sit down. Listen! Pide con please. Negativo: Don't + verbo.",
    [
      { en: "Please close the door.", es: "Por favor cierra la puerta." },
      { en: "Don't be late.", es: "No llegues tarde." },
    ],
    [{ wrong: "Don't to run.", right: "Don't run.", explanation: "Tras don't va el verbo directo, sin «to»." }],
    "Suaviza cualquier imperativo con please y suena cortés, no mandón."),

  T("a1", "Contables e incontables: a / some / any, much / many",
    "Contable (una manzana) vs incontable (agua, dinero, información). Afirmativo: some (some water). Pregunta/negativo: any (any water?). many + contables, much + incontables. Cantidad pequeña: a little/a few.",
    [
      { en: "I need some bread.", es: "Necesito un poco de pan." },
      { en: "How many friends do you have?", es: "¿Cuántos amigos tienes?" },
      { en: "There isn't much time.", es: "No queda mucho tiempo." },
    ],
    [{ wrong: "I need some moneys.", right: "I need some money.", explanation: "Money es incontable: nunca lleva -s ni «a»." }],
    "Clásicos incontables sin plural: water, money, information, advice, homework."),

  T("a1", "Preposiciones de lugar: in / on / at",
    "in = dentro (in the box, in Madrid), on = encima/superficie (on the table, on Monday), at = punto exacto (at home, at school, at 7 o'clock).",
    [
      { en: "The book is on the table.", es: "El libro está sobre la mesa." },
      { en: "She is at school now.", es: "Ella está en la escuela ahora." },
      { en: "I live in a small village.", es: "Vivo en un pueblo pequeño." },
    ],
    [{ wrong: "I'm at home in Monday.", right: "I'm at home on Monday.", explanation: "Días: on Monday. Lugares cerrados grandes: in Madrid." }],
    "Regla rápida: in = encierro, on = superficie/día, at = punto/hora."),

  T("a2", "Presente continuo vs presente simple",
    "Continuo (am/is/are + -ing): acción ahora o temporal. Simple: rutina o verdad. Señales: now/right now/look! → continuo; usually/every day → simple.",
    [
      { en: "Look! It is raining now.", es: "¡Mira! Está lloviendo ahora." },
      { en: "It rains a lot in winter.", es: "Llueve mucho en invierno." },
    ],
    [{ wrong: "I am knowing the answer.", right: "I know the answer.", explanation: "Know, like, want, believe NO van en continuo: son estados, no acciones." }],
    "Si puedes decir «ahora mismo haciendo», probablemente va en continuo."),

  T("a2", "Pasado simple regular: -ed",
    "Acciones terminadas en el pasado con marcador (yesterday, last night, in 2020). Verbos regulares: +ed (worked), -e→+d (lived), consonante+y→ied (studied), CVC→dobla (stopped). Negativo/pregunta: did/didn't + verbo base.",
    [
      { en: "We watched a movie last night.", es: "Anoche vimos una película." },
      { en: "She didn't call me yesterday.", es: "Ella no me llamó ayer." },
      { en: "Did you study for the exam?", es: "¿Estudiaste para el examen?" },
    ],
    [{ wrong: "Did you went home?", right: "Did you go home?", explanation: "Did ya marca el pasado: el verbo vuelve a su forma base." }],
    "El pasado de los irregulares se memoriza por bloques (go→went, see→saw) con flashcards: esta app lo hace por ti."),

  T("a2", "Pasado continuo: was/were + -ing",
    "Acción en progreso en un momento del pasado, típicamente interrumpida por una acción corta en pasado simple: I was cooking when he called.",
    [
      { en: "At 8 pm last night, we were eating dinner.", es: "Anoche a las 8 estábamos cenando." },
      { en: "The phone rang while I was showering.", es: "El teléfono sonó mientras me bañaba." },
    ],
    [{ wrong: "When I was child, I was playing outside every day.", right: "When I was a child, I played outside every day.", explanation: "Hábito pasado repetido = pasado simple, no continuo." }],
    "Frame: fondo largo (continuo) + interrupción corta (simple): was reading ... the phone rang."),

  T("a2", "Futuro: will vs going to",
    "will: decisiones en el momento, promesas, predicciones. going to: planes ya decididos e intenciones. Present continuous también sirve para planes fijos (I'm meeting Ana at 5).",
    [
      { en: "Watch out! You will fall!", es: "¡Cuidado! ¡Te vas a caer!" },
      { en: "We are going to travel in July.", es: "Vamos a viajar en julio." },
      { en: "I've decided: I will call her now.", es: "Ya decidí: la llamaré ahora." },
    ],
    [{ wrong: "I will to call you later.", right: "I will call you later.", explanation: "Tras will nunca va «to»." }],
    "¿Decisión tomada AHORA? will. ¿Plan de antes? going to."),

  T("a2", "Condicional cero y primero (if)",
    "if + presente, presente = verdades generales (If you heat ice, it melts). if + presente, will + verbo = futuro probable (If it rains, we will stay home).",
    [
      { en: "If you heat water, it boils.", es: "Si calientas agua, hierve." },
      { en: "If I have time, I will call you.", es: "Si tengo tiempo, te llamaré." },
    ],
    [{ wrong: "If it will rain, we stay home.", right: "If it rains, we will stay home.", explanation: "Después de if va presente, nunca will." }],
    "En la cláusula con if jamás va will: es la señal más famosa de error en esta estructura."),

  T("a2", "Comparativos y superlativos",
    "Adjetivo corto: +er / the +est (bigger, the biggest). Adjetivo largo: more/most (more beautiful). Irregulares: good→better→best, bad→worse→worst. Compara con than.",
    [
      { en: "My brother is taller than me.", es: "Mi hermano es más alto que yo." },
      { en: "This is the best day of my life.", es: "Este es el mejor día de mi vida." },
    ],
    [{ wrong: "She is more taller than me.", right: "She is taller than me.", explanation: "Nunca more + -er a la vez: una sola marca." }],
    "Después de than, en inglés informal basta «than me» (más natural que «than I am» en conversación)."),

  T("a2", "Modales de obligación y consejo: must / have to / should",
    "must: obligación fuerte (leyes, normas). have to: obligación externa/necesidad. should: consejo. Negativos con matiz: mustn't = prohibido; don't have to = no es necesario.",
    [
      { en: "You must stop when the light is red.", es: "Debes parar con la luz roja." },
      { en: "I have to work tomorrow.", es: "Tengo que trabajar mañana." },
      { en: "You shouldn't drive so fast.", es: "No deberías conducir tan rápido." },
    ],
    [{ wrong: "You mustn't worry, it's optional.", right: "You don't have to worry, it's optional.", explanation: "mustn't prohíbe; don't have to solo dice «no es necesario»." }],
    "Should es el «deberías» amable perfecto para dar consejos sin sonar mandón."),

  T("a2", "Preposiciones de tiempo: in / on / at",
    "in: meses, años, estaciones, mañanas/tardes (in June, in 2020, in the morning). on: días y fechas (on Monday, on June 5). at: horas y momentos puntuales (at 7, at night, at midday).",
    [
      { en: "We met in 2019.", es: "Nos conocimos en 2019." },
      { en: "The class is on Friday at 10.", es: "La clase es el viernes a las 10." },
      { en: "I study at night.", es: "Estudio de noche." },
    ],
    [{ wrong: "See you in Monday.", right: "See you on Monday.", explanation: "Los días de la semana siempre llevan on." }],
    "Escala de zoom: in (amplio) → on (día) → at (punto). «in the morning» es la excepción memorizada."),

  T("a2", "Conectores básicos: and / but / so / because",
    "and suma, but contrasta, so = consecuencia («por eso»), because = causa («porque»). because + oración completa; so va antes de la consecuencia.",
    [
      { en: "I was tired, so I went to bed early.", es: "Estaba cansado, así que me acosté temprano." },
      { en: "She stayed home because she was sick.", es: "Se quedó en casa porque estaba enferma." },
    ],
    [{ wrong: "Because I was tired, so I slept.", right: "Because I was tired, I slept.", explanation: "Because y so no van juntos: elige causa o consecuencia." }],
    "Truco: so mira hacia adelante (resultado), because mira hacia atrás (causa)."),
];
