// Temas de gramática B1–B2: perfección, pasiva, condicionales avanzadas y estilo.
import type { GrammarTopicSeed } from "./seed-grammar-a";

const T = (
  level: string,
  title: string,
  explanation: string,
  examples: GrammarTopicSeed["examples"],
  mistakes: GrammarTopicSeed["mistakes"],
  tip: string
): GrammarTopicSeed => ({ level, title, explanation, examples, mistakes, tip });

export const GRAMMAR_B: GrammarTopicSeed[] = [
  T("b1", "Presente perfecto: have/has + participio",
    "Conexión pasado–presente: experiencias (I have been to Japan), algo recién terminado con resultado ahora (I have lost my keys), o algo que empezó antes y sigue (She has lived here since 2020). Señales: ever, never, already, just, yet, since, for.",
    [
      { en: "I have never eaten sushi.", es: "Nunca he comido sushi." },
      { en: "He has just arrived.", es: "Él acaba de llegar." },
      { en: "We have known each other since childhood.", es: "Nos conocemos desde la infancia." },
    ],
    [{ wrong: "I have seen him yesterday.", right: "I saw him yesterday.", explanation: "Con momento cerrado (yesterday, last night) va pasado simple, nunca perfecto." }],
    "¿Hay un momento exacto en el pasado? Simple. ¿Sin decir cuándo, importa el resultado? Perfecto."),

  T("b1", "For / Since: duración",
    "for + período cuánto dura (for two years, for a week). since + punto de inicio (since 2020, since Monday, since I was a child). Se usan sobre todo con presente perfecto.",
    [
      { en: "I have studied English for three years.", es: "He estudiado inglés durante tres años." },
      { en: "She has been happy since she moved here.", es: "Ella ha estado feliz desde que se mudó aquí." },
    ],
    [{ wrong: "I live here since 2020.", right: "I've lived here since 2020.", explanation: "Con since (acción que continúa) el verbo va en presente perfecto." }],
    "for responde «¿cuánto?»; since responde «¿desde cuándo?»."),

  T("b1", "Pasiva: be + participio (presente y pasado)",
    "Cuando importa la acción o el objeto, no quién la hace: The house was built in 1990. Presente: is made. Pasado: was made. Futuro: will be made. Solo funciona con verbos transitivos.",
    [
      { en: "This phone is made in China.", es: "Este teléfono está hecho en China." },
      { en: "My car was stolen last night.", es: "Mi coche fue robado anoche." },
      { en: "The letter will be sent tomorrow.", es: "La carta será enviada mañana." },
    ],
    [{ wrong: "The house built in 1990.", right: "The house was built in 1990.", explanation: "La pasiva siempre lleva be: was built, no solo built." }],
    "Pasiva = quién recibe la acción + be + participio. Si no sabes quién lo hizo, probablemente sea pasiva."),

  T("b1", "Oraciones de relativo: who / which / that / where",
    "who = personas (sujeto u objeto), which = cosas, that = personas o cosas (informal, muy común), where = lugares. En objetos puedes omitirlo: the book (that) I bought.",
    [
      { en: "The woman who called you is my aunt.", es: "La mujer que te llamó es mi tía." },
      { en: "This is the restaurant which serves great pasta.", es: "Este es el restaurante que sirve pasta buenísima." },
      { en: "That's the park where we met.", es: "Ese es el parque donde nos conocimos." },
    ],
    [{ wrong: "The man which lives here is nice.", right: "The man who lives here is nice.", explanation: "Con personas va who/that, nunca which." }],
    "El relativo va pegado al sustantivo: «people who...», «things which...» — nunca al inicio de la oración."),

  T("b1", "Gerundio vs infinitivo (introducción)",
    "verbos + -ing (enjoy, finish, avoid, suggest) vs verbos + to (want, hope, decide, promise). Make/let/have (causativo) + infinitivo sin to: She made me laugh.",
    [
      { en: "I enjoy reading in the evening.", es: "Disfruto leer en la tarde." },
      { en: "I hope to travel next year.", es: "Espero viajar el año próximo." },
      { en: "She made me laugh a lot.", es: "Ella me hizo reír mucho." },
    ],
    [{ wrong: "I want that you come.", right: "I want you to come.", explanation: "Want + persona + to + verbo, nunca that directo." }],
    "Memoriza las dos listas como «verbos de -ing» y «verbos de to»: decide, hope, want, plan, offer van con to."),

  T("b1", "Used to: hábitos pasados que ya no ocurren",
    "used to + verbo = solía hacer (y ya no). did/didn't use to para preguntas y negación. Be used to + -ing/nombre = estar acostumbrado a algo presente.",
    [
      { en: "I used to smoke, but I quit.", es: "Solía fumar, pero lo dejé." },
      { en: "Did you use to play outside?", es: "¿Solías jugar afuera?" },
      { en: "I'm used to waking up early.", es: "Estoy acostumbrado a despertar temprano." },
    ],
    [{ wrong: "I didn't used to like coffee.", right: "I didn't use to like coffee.", explanation: "Con didn't, used pierde la d: use to." }],
    "used to (pasado abandonado) ≠ be used to (costumbre actual): «I'm used to it» = ya me acostumbré."),

  T("b1", "Too / Enough",
    "too + adjetivo = «demasiado» (problema): too hot, too expensive. adjetivo + enough = «suficiente»: old enough. Demasiado + sustantivo: too many (+contable) / too much (+incontable).",
    [
      { en: "This bag is too heavy for me.", es: "Esta bolsa es demasiado pesada para mí." },
      { en: "She is old enough to drive.", es: "Ella tiene edad suficiente para conducir." },
    ],
    [{ wrong: "He is enough tall to play.", right: "He is tall enough to play.", explanation: "Enough va DESPUÉS del adjetivo: tall enough." }],
    "«too» es problema, «enough» es solución: too young to drive / old enough to drive."),

  T("b1", "Phrasal verbs esenciales (idea general)",
    "Verbos con partícula (put off, run into, bring up): el significado no se deduce sumando partes. Aprende cada phrasal con su ejemplo completo y su colocación (separable o no): turn it off (objeto en medio) vs look after it (nunca en medio).",
    [
      { en: "Please turn the music down.", es: "Baja la música, por favor." },
      { en: "Look after your little brother.", es: "Cuida a tu hermanito." },
    ],
    [{ wrong: "Turn off it right now.", right: "Turn it off right now.", explanation: "Con pronombres, el objeto va en medio: turn it off, never turn off it." }],
    "Con it/them/mine el objeto SIEMPRE va en medio en phrasals separables."),

  T("b2", "Presente perfecto continuo: have been + -ing",
    "Duración de una acción hasta ahora (con énfasis en el proceso): I have been studying for hours. Señal típica: for/since con actividades. Contraste: have done (resultado) vs have been doing (proceso en curso).",
    [
      { en: "She has been working here since 2015.", es: "Ella ha estado trabajando aquí desde 2015." },
      { en: "Look at your hands — you have been gardening!", es: "Mira tus manos: ¡has estado en el jardín!" },
    ],
    [{ wrong: "I have been knowing him for years.", right: "I have known him for years.", explanation: "Know/like/love/believe no van en continuo, tampoco en perfecto continuo." }],
    "¿Ves el resultado/proceso aún «humeando»? Perfecto continuo: «I've been running» explica tu respiración agitada ahora."),

  T("b2", "Pasado perfecto: had + participio",
    "Antecedente de otro pasado: acción anterior a otra acción pasada (When I arrived, the movie had started). Es el «antes del antes».",
    [
      { en: "I had finished when she called.", es: "Ya había terminado cuando ella llamó." },
      { en: "He was hungry because he hadn't eaten lunch.", es: "Tenía hambre porque no había almorzado." },
    ],
    [{ wrong: "After I ate, I had watched TV.", right: "After I had eaten, I watched TV.", explanation: "Lo primero en el tiempo lleva had, aunque aparezca después en la frase." }],
    "Dos pasados: el más antiguo lleva had. Es como un flashback dentro del pasado."),

  T("b2", "Segundo y tercer condicional",
    "Segundo (irreal presente): if + pasado simple, would + verbo (If I were rich, I would travel). Were para todas las personas con be. Tercero (irreal pasado): if + had + participio, would have + participio (If you had studied, you would have passed).",
    [
      { en: "If I were you, I'd accept the offer.", es: "Si fuera tú, aceptaría la oferta." },
      { en: "If she had left earlier, she wouldn't have missed the train.", es: "Si hubiera salido antes, no habría perdido el tren." },
    ],
    [{ wrong: "If I would have money, I travel.", right: "If I had money, I would travel.", explanation: "En la cláusula con if NUNCA va would." }],
    "Segundo condicional = soñar despierto; tercero = llorar sobre la leche derramada (imposible cambiarlo)."),

  T("b2", "Discurso reportado: decir lo que otro dijo",
    "Backshift: presente→pasado, pasado→pasado perfecto, will→would al reportar. say to someone vs tell someone (tell siempre lleva persona). Cambian también los adverbios: today→that day, now→then, tomorrow→the next day.",
    [
      { en: "He said (that) he was tired.", es: "Él dijo que estaba cansado." },
      { en: "She told me she would help.", es: "Ella me dijo que ayudaría." },
      { en: "«I will call you tomorrow» → He said he would call me the next day.", es: "«Te llamaré mañana» → Dijo que me llamaría al día siguiente." },
    ],
    [{ wrong: "She said me that she was busy.", right: "She told me that she was busy.", explanation: "Said no lleva persona detrás; con persona usa told: told me." }],
    "Tell + persona, say sin persona (o say to + persona). «He told me» ✓ / «He said me» ✗."),

  T("b2", "Gerundio e infinitivo: diferencias de significado",
    "Algunos verbos cambian de sentido: stop doing (dejar de hacer) ≠ stop to do (parar para hacer otra cosa); remember doing (recuerdo del pasado) ≠ remember to do (pendiente); try doing (experimentar) ≠ try to do (intentar con esfuerzo).",
    [
      { en: "Stop talking and listen!", es: "¡Deja de hablar y escucha!" },
      { en: "I stopped to buy milk.", es: "Paré a comprar leche." },
      { en: "Try adding a little salt.", es: "Prueba agregando un poco de sal." },
    ],
    [{ wrong: "I remember to meet him in 2019.", right: "I remember meeting him in 2019.", explanation: "Recuerdo de algo ya vivido = -ing; tarea pendiente = to." }],
    "Pregúntate: ¿ya pasó (recuerdo) o está por venir (pendiente)? Pasado→-ing, futuro→to."),

  T("b2", "Modales de deducción: must have / can't have",
    "Para concluir sobre el pasado: must have + participio (seguro que sí), can't have + participio (seguro que no). Podría ser: may/might have.",
    [
      { en: "He must have forgotten his keys.", es: "Seguro que olvidó sus llaves." },
      { en: "She can't have seen the message — she always replies.", es: "Seguro que no vio el mensaje: siempre responde." },
    ],
    [{ wrong: "He must be forgotten his keys.", right: "He must have forgotten his keys.", explanation: "Deducción pasada exige have + participio." }],
    "must = «seguro que sí», can't = «seguro que no». Son la versión detective de los modales."),

  T("b2", "Conectores formales: however / although / despite",
    "Formal para textos y exámenes: However (sin embargo, con punto/coma), Although + oración, Despite + sustantivo/gerundio (sin «of»: despite the rain, NO despite of).",
    [
      { en: "The hotel was nice. However, the food was bad.", es: "El hotel era bonito. Sin embargo, la comida era mala." },
      { en: "Although it was expensive, we bought it.", es: "Aunque era caro, lo compramos." },
      { en: "Despite the rain, we went hiking.", es: "A pesar de la lluvia, fuimos de caminata." },
    ],
    [{ wrong: "Despite of the rain, we went.", right: "Despite the rain, we went.", explanation: "Despite nunca lleva «of» detrás." }],
    "Despite + cosa (noun/-ing); although + oración completa. Elige según lo que sigue."),

  T("b2", "Question tags y especulación educada",
    "Question tags: coletillas (…, isn't it? / …, don't you?) que confirman algo. Especulación: seem/appear + to (She seems to be tired), it seems (that)... para opiniones cuidadosas en textos formales.",
    [
      { en: "You live here, don't you?", es: "Vives aquí, ¿verdad?" },
      { en: "It seems that the company is growing.", es: "Parece que la empresa está creciendo." },
      { en: "He doesn't smoke, does he?", es: "Él no fuma, ¿cierto?" },
    ],
    [{ wrong: "You live here, isn't it?", right: "You live here, don't you?", explanation: "La coletilla repite el auxiliar de la frase (do), no siempre is." }],
    "La coletilla «espeja» la oración: afirmativa→tag negativo y viceversa."),
];
