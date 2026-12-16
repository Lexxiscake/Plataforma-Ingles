import type { GrammarTopicSeed } from "./seed-grammar-a";

const T = (
  level: string,
  title: string,
  explanation: string,
  examples: GrammarTopicSeed["examples"],
  mistakes: GrammarTopicSeed["mistakes"],
  tip: string
): GrammarTopicSeed => ({ level, title, explanation, examples, mistakes, tip });

export const GRAMMAR_EXTRA: GrammarTopicSeed[] = [
  T("a1", "Fechas, días y la hora",
    "Días y fechas: on Monday, on June 5. Meses/años: in June, in 2025. Momentos: at night, at midday. La hora: It's seven o'clock / half past seven (7:30) / quarter past (7:15) / quarter to (6:45).",
    [
      { en: "My birthday is on June 5th.", es: "Mi cumpleaños es el 5 de junio." },
      { en: "It's half past seven.", es: "Son las siete y media." },
      { en: "The meeting is at midday.", es: "La reunión es al mediodía." },
    ],
    [{ wrong: "My birthday is in June 5.", right: "My birthday is on June 5.", explanation: "Con día concreto del mes va on, no in." }],
    "Escala: in (mes/año) → on (día/fecha) → at (hora/momento)."),

  T("a1", "Números ordinales y años",
    "first, second, third… (1º, 2º, 3º). Los años se leen en dos bloques: 2025 = twenty twenty-five; 1999 = nineteen ninety-nine. Fechas: June 5th (en EE. UU. mes primero) o 5th June (GB).",
    [
      { en: "This is my second visit to Tokyo.", es: "Esta es mi segunda visita a Tokio." },
      { en: "She was born in nineteen ninety-eight.", es: "Ella nació en 1998." },
    ],
    [{ wrong: "the twenty-five of June", right: "June twenty-fifth", explanation: "En fechas se usa ordinal: June 5th, no «25 of June»." }],
    "Ordinales irregulares a memorizar: one→first, two→second, three→third, five→fifth, twelve→twelfth."),

  T("a2", "Cuantificadores: all / most / some / any / no / every",
    "all (todos), most (la mayoría), some (algunos, afirmativo), any (alguno, pregunta/negativo), no (ninguno), every (cada). Con incontables: all the water, some advice. No precedes directamente al sustantivo: no students.",
    [
      { en: "All students passed the exam.", es: "Todos los estudiantes aprobaron el examen." },
      { en: "There is no milk in the fridge.", es: "No hay leche en la nevera." },
    ],
    [{ wrong: "I don't have some money.", right: "I don't have any money.", explanation: "En negativo se usa any, no some." }],
    "some = afirmación («hay algo»), any = pregunta/negación («¿hay algo?» / «no hay nada»)."),

  T("a2", "Propósito con to: «para…»",
    "Para expresar propósito: verbo + to + verbo (I study to pass). También tras sustantivos: a place to live. En negativo de propósito: so as not to / in order not to (formal).",
    [
      { en: "I save money to buy a car.", es: "Ahorro para comprar un coche." },
      { en: "We moved to learn English faster.", es: "Nos mudamos para aprender inglés más rápido." },
    ],
    [{ wrong: "I study for learn English.", right: "I study to learn English.", explanation: "Antes de un verbo de propósito va to, no for." }],
    "for + sustantivo (for money) vs to + verbo (to earn money): la pieza siguiente decide."),

  T("a2", "So / Such: «tan… que…»",
    "so + adjetivo (so tired that…), such + sustantivo (such a good day that…). Con «that» expresan consecuencia: tan X que Y.",
    [
      { en: "It was such a good movie that I cried.", es: "Era una película tan buena que lloré." },
      { en: "He was so tired that he fell asleep.", es: "Estaba tan cansado que se quedó dormido." },
    ],
    [{ wrong: "It was so a good day.", right: "It was such a good day.", explanation: "Con sustantivo va such; so solo va con adjetivo suelto." }],
    "such + a/an + adjetivo + sustantivo: such a beautiful place."),

  T("a2", "Preguntas en todos los tiempos",
    "La pregunta invierte el auxiliar del tiempo: presente do/does, pasado did, continuo is/are, perfecto have/has, futuro will. WH + auxiliar + sujeto + verbo base.",
    [
      { en: "Did you see the movie last night?", es: "¿Viste la película anoche?" },
      { en: "Have you ever been to Japan?", es: "¿Alguna vez has estado en Japón?" },
      { en: "What will you do tomorrow?", es: "¿Qué harás mañana?" },
    ],
    [{ wrong: "Did you went there?", right: "Did you go there?", explanation: "Tras did el verbo vuelve al infinitivo: did go, no did went." }],
    "Localiza el auxiliar de la afirmación y ponlo delante: «Have you…?» sale directo de «you have…»."),

  T("a2", "Comparaciones con as…as y adverbios comparativos",
    "Igualdad: as + adjetivo + as (as tall as me). Adverbios: más rápido = faster (run faster); irregulares: well→better, badly→worse. Con «than» compara acciones.",
    [
      { en: "My sister is as tall as me.", es: "Mi hermana es tan alta como yo." },
      { en: "He runs faster than his brother.", es: "Él corre más rápido que su hermano." },
    ],
    [{ wrong: "She is as more intelligent as me.", right: "She is as intelligent as me.", explanation: "Entre los dos as no cabe «more»: la igualdad no se compara." }],
    "as…as = igualdad perfecta; than = diferencia. No los mezcles."),

  T("b1", "Preguntas indirectas",
    "Pregunta dentro de una frase: «Do you know where the station is?» — el orden vuelve a ser de afirmación (sujeto + verbo), sin invertir. Con if/whether cuando la respuesta es sí/no.",
    [
      { en: "Can you tell me where the bank is?", es: "¿Puedes decirme dónde está el banco?" },
      { en: "I wonder if she likes pizza.", es: "Me pregunto si le gusta la pizza." },
    ],
    [{ wrong: "Do you know where is the bank?", right: "Do you know where the bank is?", explanation: "Tras la palabra interrogativa, orden normal: sujeto antes del verbo." }],
    "Indirecta = afirmación disfrazada de pregunta: «she is» se queda «she is»."),

  T("b1", "Causativo pasivo: have/get something done",
    "Para servicios externos: have/get + objeto + participio (I got my hair cut = me corté el pelo en la peluquería). La persona que «hace» es un tercero.",
    [
      { en: "I had my car repaired yesterday.", es: "Me repararon el coche ayer." },
      { en: "She gets her nails done every month.", es: "Ella se hace las uñas cada mes." },
    ],
    [{ wrong: "I cut my hair yesterday (en la peluquería context)", right: "I had my hair cut yesterday.", explanation: "«Corté mi pelo» suena a que lo hiciste tú mismo con tijeras." }],
    "have something done = «hago que me lo hagan»: pregunta ¿quién lo hizo realmente?"),

  T("b1", "Wish + pasado simple",
    "wish expresa deseo irreal presente: I wish I had a car (ojalá tuviera coche), I wish she were here. Estructura: wish + pasado simple / were (para be, todas las personas).",
    [
      { en: "I wish I spoke perfect English.", es: "Ojalá hablara inglés perfecto." },
      { en: "I wish I were taller.", es: "Ojalá fuera más alto." },
    ],
    [{ wrong: "I wish I have more money.", right: "I wish I had more money.", explanation: "Tras wish el verbo retrocede un tiempo: presente→pasado." }],
    "wish mira a lo que NO es: por eso usa pasado con significado de presente."),

  T("b1", "Enlaces de secuencia y resultado",
    "Para ordenar ideas en textos orales/escritos: First/Then/After that/Finally (secuencia), Therefore/As a result (consecuencia), However (contraste, formal), Actually (en realidad).",
    [
      { en: "First, wash the rice. Then, add water.", es: "Primero lava el arroz. Luego agrega agua." },
      { en: "It rained; therefore, we stayed home.", es: "Llovió; por lo tanto, nos quedamos en casa." },
    ],
    [{ wrong: "First, then, after that, finally at the end…", right: "First… Then… Finally…", explanation: "Uno o dos conectores bastan: saturar suena a lista escolar." }],
    "However y Therefore llevan punto/coma alrededor en escritura formal: «…; however, …»."),

  T("b1", "Énfasis con do/did",
    "do/did antes del verbo para enfatizar o contradecir: I do like it! (¡sí que me gusta!), I did tell you! (¡te lo dije!). Solo en afirmativas de presente/pasado simple.",
    [
      { en: "I do understand you!", es: "¡Sí que te entiendo!" },
      { en: "He did call you yesterday.", es: "Sí que te llamó ayer." },
    ],
    [{ wrong: "I do am happy.", right: "I am happy. / I do like it.", explanation: "do va con verbos léxicos, no con be (que ya lleva su auxiliar)." }],
    "do enfático = «sí que…» en español: perfecta para defender una afirmación."),

  T("b2", "Condicionales mixtos",
    "Mezcla de tiempos: condición pasada + resultado presente (If you had studied, you would be ready now) o condición presente + resultado pasado (If I were braver, I would have spoken).",
    [
      { en: "If you had listened, you would know the answer now.", es: "Si hubieras escuchado, ahora sabrías la respuesta." },
      { en: "If I were more confident, I would have applied.", es: "Si fuera más seguro, habría postulado." },
    ],
    [{ wrong: "If you had studied, you would pass yesterday.", right: "If you had studied, you would have passed.", explanation: "El resultado debe concordar con el tiempo de la condición." }],
    "Mira el tiempo de cada lado por separado: cada cláusula lleva su propio «reloj»."),

  T("b2", "Inversión enfática inicial",
    "Al empezar con palabras negativas o restrictivas, se invierte sujeto y auxiliar: Never have I seen…, Rarely does she call, Only after lunch did we leave. Muy formal/escrito.",
    [
      { en: "Never have I felt so proud.", es: "Nunca me he sentido tan orgulloso." },
      { en: "Only then did I understand.", es: "Solo entonces entendí." },
    ],
    [{ wrong: "Never I have felt so proud.", right: "Never have I felt so proud.", explanation: "Tras Never/Only/Rarely iniciales, el auxiliar va antes del sujeto." }],
    "Si la frase empieza con «nunca/solo/rara vez», invierte como en pregunta."),

  T("b2", "Cláusulas de participio",
    "Participle clauses abrevian: Walking home, I saw an accident (= While I was walking home…). Con perfecto: Having finished, she left. Esenciales en escritura B2.",
    [
      { en: "Walking home, I saw an accident.", es: "Caminando a casa, vi un accidente." },
      { en: "Having finished my homework, I went out.", es: "Habiendo terminado mi tarea, salí." },
    ],
    [{ wrong: "Walking home, the accident was seen by me (sujeto distinto)", right: "Walking home, I saw an accident.", explanation: "El sujeto de la cláusula de participio debe ser el mismo que el de la principal." }],
    "El -ing inicial comparte sujeto con la oración principal. Si cambia el sujeto, usa «while»."),
];
