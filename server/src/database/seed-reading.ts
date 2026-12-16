// Lecturas graduadas cortas con comprensión (estilo Duolingo Stories).
export interface ReadingSeed {
  slug: string;
  title: string;
  level: string;
  paragraphs: string[];
  translations: string[];
  questions: { text: string; options: string[]; correctIndex: number }[];
}

export const READING_SEED_EN: ReadingSeed[] = [
  {
    slug: "reading-maria-market",
    title: "María en el Mercado",
    level: "a2",
    paragraphs: [
      "Every Saturday, María goes to the central market with her little brother, Tomás. She carries a big bag because she needs fruit, bread, and cheese for the week.",
      "First, they buy tomatoes and oranges. Tomás eats one orange while they walk. Then María chooses a kilo of rice and a bottle of milk.",
      "At the flower shop, Tomás sees yellow flowers. \"For Grandma,\" he says. María smiles and buys a small bouquet. On the way home, they sing together.",
    ],
    translations: [
      "Cada sábado, María va al mercado central con su hermano pequeño, Tomás. Lleva una bolsa grande porque necesita fruta, pan y queso para la semana.",
      "Primero compran tomates y naranjas. Tomás come una naranja mientras caminan. Luego María elige un kilo de arroz y una botella de leche.",
      "En la florería, Tomás ve flores amarillas. «Para la abuela», dice. María sonríe y compra un ramo pequeño. De camino a casa, cantan juntos.",
    ],
    questions: [
      { text: "¿Por qué María lleva una bolsa grande?", options: ["Porque necesita fruta, pan y queso", "Porque va de viaje", "Porque carga libros", "Porque hace ejercicio"], correctIndex: 0 },
      { text: "¿Qué come Tomás mientras caminan?", options: ["Una manzana", "Un tomate", "Una naranja", "Pan"], correctIndex: 2 },
      { text: "¿Para quién son las flores amarillas?", options: ["Para María", "Para la abuela", "Para el vendedor", "Para Tomás"], correctIndex: 1 },
    ],
  },
  {
    slug: "reading-arctic-train",
    title: "El Tren del Norte",
    level: "b1",
    paragraphs: [
      "The night train left the station at eleven, exactly when the first snow began to fall. Daniel had booked a blanket, a thermos of tea, and the window seat he always prefers on long journeys.",
      "By midnight the fields were white and the sky had cleared. Stars reflected on the frozen river below. Daniel read for an hour, then wrote three lines in his travel notebook: «Silence, snow, and motion — the perfect combination.»",
      "At dawn, the train slowed beside a small village. Daniel packed his bag, thanked the conductor, and stepped into the cold, bright morning with a strange feeling: he had traveled all night and arrived rested.",
    ],
    translations: [
      "El tren nocturno salió de la estación a las once, justo cuando empezó a caer la primera nieve. Daniel había reservado una manta, un termo de té y el asiento de ventanilla que siempre prefiere en los viajes largos.",
      "A medianoche los campos estaban blancos y el cielo despejado. Las estrellas se reflejaban en el río helado. Daniel leyó una hora y luego escribió tres líneas en su cuaderno de viaje: «Silencio, nieve y movimiento: la combinación perfecta».",
      "Al amanecer, el tren aminoró junto a un pueblo pequeño. Daniel empacó su bolsa, agradeció al conductor y salió a la mañana fría y brillante con una sensación extraña: había viajado toda la noche y llegó descansado.",
    ],
    questions: [
      { text: "¿Qué había reservado Daniel?", options: ["Un compartimento entero", "Una manta, té y el asiento de ventanilla", "Dos billetes de avión", "Un coche con conductor"], correctIndex: 1 },
      { text: "¿Qué escribió en su cuaderno?", options: ["La lista de precios del tren", "Una queja sobre el frío", "«Silencio, nieve y movimiento»", "Su dirección de casa"], correctIndex: 2 },
      { text: "¿Cómo llegó a su destino?", options: ["Cansado y con frío", "Descansado", "De mal humor", "Perdido"], correctIndex: 1 },
    ],
  },
  {
    slug: "reading-remote-office",
    title: "La Oficina en Casa",
    level: "b2",
    paragraphs: [
      "When the company announced that remote work would become permanent, Lucía expected silence, concentration, and savings on her daily commute. The first month delivered two of the three: the commute vanished, yet concentration proved harder to protect than she had imagined.",
      "Her solution was embarrassingly simple. She reserved the small room by the balcony as an office, set fixed hours (eight to four), and put a red cup on the desk while working — a signal to her family that she was «in a meeting with the world». Productivity returned within a week.",
      "«Working from home doesn't mean being available at home,» she told a new colleague. «It means deciding where work ends. The commute used to decide for me; now I decide.»",
    ],
    translations: [
      "Cuando la empresa anunció que el trabajo remoto sería permanente, Lucía esperaba silencio, concentración y ahorro en su desplazamiento diario. El primer mes cumplió dos de tres: el desplazamiento desapareció, pero proteger la concentración resultó más difícil de lo imaginado.",
      "Su solución fue vergonzosamente simple. Reservó la habitación pequeña junto al balcón como oficina, fijó horarios (de ocho a cuatro) y ponía una taza roja en el escritorio mientras trabajaba: una señal para su familia de que estaba «en una reunión con el mundo». La productividad volvió en una semana.",
      "«Trabajar desde casa no significa estar disponible en casa», le dijo a una nueva colega. «Significa decidir dónde termina el trabajo. El desplazamiento solía decidir por mí; ahora decido yo».",
    ],
    questions: [
      { text: "¿Qué dos beneficios obtuvo al principio?", options: ["Más salario y menos horas", "Sin desplazamiento y ahorro", "Silencio total y vacaciones", "Un ascenso y un equipo nuevo"], correctIndex: 1 },
      { text: "¿Qué señal usaba para su familia?", options: ["Cerrar la puerta con llave", "Una taza roja en el escritorio", "Apagar el teléfono", "Una luz encendida"], correctIndex: 1 },
      { text: "¿Cuál es la idea principal de su frase final?", options: ["El trabajo remoto es más fácil", "El horario lo decide el jefe", "Hay que poner límites al trabajo en casa", "La oficina siempre es mejor"], correctIndex: 2 },
    ],
  },
  {
    slug: "reading-city-garden",
    title: "El Jardín del Barrio",
    level: "b1",
    paragraphs: [
      "The empty lot behind the school had been full of trash for years. Last spring, a biology teacher named Ana proposed turning it into a community garden. Thirty families signed up in the first week.",
      "Each family received a small plot. They planted tomatoes, peppers, and herbs, and built a meeting table from old wood. Children watered the plants after lunch while their grandparents taught them the names of every vegetable in Spanish and English.",
      "By autumn, the garden had produced so much food that the neighborhood opened a tiny Saturday market. Ana likes to say the garden changed more than the land: «Before, neighbors were strangers. Now they share seeds, recipes, and news.»",
    ],
    translations: [
      "El lote vacío detrás de la escuela había estado lleno de basura durante años. La primavera pasada, una profesora de biología llamada Ana propuso convertirlo en un jardín comunitario. Treinta familias se inscribieron la primera semana.",
      "Cada familia recibió una parcela pequeña. Plantaron tomates, pimientos y hierbas, y construyeron una mesa de reunión con madera vieja. Los niños regaban las plantas después del almuerzo mientras sus abuelos les enseñaban los nombres de cada verdura en español e inglés.",
      "Para otoño, el jardín había producido tanta comida que el barrio abrió un pequeño mercado los sábados. A Ana le gusta decir que el jardín cambió más que la tierra: «Antes, los vecinos eran desconocidos. Ahora comparten semillas, recetas y noticias».",
    ],
    questions: [
      { text: "¿Qué había en el lote antes del jardín?", options: ["Un parque infantil", "Basura durante años", "Un estacionamiento", "Un río pequeño"], correctIndex: 1 },
      { text: "¿Quiénes enseñaban los nombres de las verduras?", options: ["Los profesores de inglés", "Los niños", "Los abuelos", "Ana solamente"], correctIndex: 2 },
      { text: "¿Qué cambió además de la tierra según Ana?", options: ["El precio de las verduras", "La relación entre vecinos", "El horario de la escuela", "El clima del barrio"], correctIndex: 1 },
    ],
  },
];
