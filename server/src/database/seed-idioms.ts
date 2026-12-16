// Expresiones reales, idioms y phrasal verbs por nivel: lo que suena "de verdad"
// en inglés y nunca se aprende palabra por palabra.
export interface IdiomSeed {
  idiom: string;
  meaning: string; // significado en español (natural, no literal)
  exampleEn: string;
  exampleEs: string;
  level: string;
  categoryLabel: string;
}

const I = (
  idiom: string,
  meaning: string,
  exampleEn: string,
  exampleEs: string,
  level: string,
  categoryLabel = "Expresiones"
): IdiomSeed => ({ idiom, meaning, exampleEn, exampleEs, level, categoryLabel });

export const IDIOM_SEED: IdiomSeed[] = [
  // A1 — supervivencia diaria
  I("How are you?", "Hola, ¿cómo estás? (saludo, no solo pregunta)", "Hi! How are you today?", "¡Hola! ¿Cómo estás hoy?", "a1", "Saludos"),
  I("See you later", "Hasta luego (despedida informal)", "See you later, Ana!", "¡Hasta luego, Ana!", "a1", "Saludos"),
  I("You're welcome", "De nada (respuesta a 'thank you')", "You're welcome. Call me anytime.", "De nada. Llámame cuando quieras.", "a1", "Cortesía"),
  I("Take care", "Cuídate (despedida amable)", "Take care and drive safely.", "Cuídate y maneja con cuidado.", "a1", "Saludos"),
  I("Good luck!", "¡Buena suerte!", "Good luck on your exam!", "¡Buena suerte en tu examen!", "a1", "Cortesía"),
  I("Wake up", "Despertarse / despertar a alguien (phrasal verb)", "I wake up at seven every day.", "Me despierto a las siete cada día.", "a1", "Phrasal verbs"),
  I("Hurry up", "Apurarse / darse prisa", "Hurry up, we are late!", "¡Apúrate, llegamos tarde!", "a1", "Phrasal verbs"),
  I("Look at me", "Mírame", "Look at me when I am talking to you.", "Mírame cuando te hablo.", "a1", "Phrasal verbs"),
  I("Turn on / Turn off", "Encender / apagar (luz, aparato)", "Turn off the light, please.", "Apaga la luz, por favor.", "a1", "Phrasal verbs"),
  I("By the way", "Por cierto (cambia de tema)", "By the way, I love your jacket.", "Por cierto, me encanta tu chaqueta.", "a1", "Conversación"),

  // A2
  I("Break a leg", "¡Mucha suerte! (dicho antes de actuar en público)", "Break a leg on stage tonight!", "¡Mucha suerte esta noche en el escenario!", "a2", "Modismos"),
  I("It's raining cats and dogs", "Está lloviendo a cántaros (expresión clásica)", "Take an umbrella, it's raining cats and dogs.", "Lleva paraguas, está lloviendo a cántaros.", "a2", "Modismos"),
  I("Piece of cake", "Pan comido (algo muy fácil)", "The exam was a piece of cake.", "El examen fue pan comido.", "a2", "Modismos"),
  I("Give up", "Rendirse / dejar un hábito", "Never give up on your dreams.", "Nunca renuncies a tus sueños.", "a2", "Phrasal verbs"),
  I("Find out", "Descubrir / enterarse de algo", "I found out the truth yesterday.", "Ayer descubrí la verdad.", "a2", "Phrasal verbs"),
  I("Look forward to", "Esperar con ganas algo futuro", "I look forward to seeing you soon.", "Espero con ganas verte pronto.", "a2", "Phrasal verbs"),
  I("Take care of", "Cuidar de alguien o algo", "She takes care of her grandmother.", "Ella cuida a su abuela.", "a2", "Phrasal verbs"),
  I("Once in a while", "De vez en cuando", "Once in a while, we eat pizza.", "De vez en cuando comemos pizza.", "a2", "Conversación"),
  I("Come on!", "¡Vamos! / ¡Anda ya! (ánimo o incredulidad)", "Come on, you can do it!", "¡Vamos, tú puedes!", "a2", "Conversación"),
  I("Never mind", "No importa / déjalo", "Never mind, I can do it myself.", "No importa, puedo hacerlo yo solo.", "a2", "Conversación"),

  // B1
  I("Hit the books", "Ponerse a estudiar en serio", "It's time to hit the books for the final exam.", "Es hora de ponerse a estudiar para el examen final.", "b1", "Modismos"),
  I("Under the weather", "Sentirse mal / indispuesto", "I feel a bit under the weather today.", "Hoy me siento un poco indispuesto.", "b1", "Modismos"),
  I("Put off", "Posponer / aplazar", "Don't put off your homework again.", "No pospongas tu tarea otra vez.", "b1", "Phrasal verbs"),
  I("Run into", "Encontrarse con alguien por casualidad", "I ran into an old friend at the airport.", "Me encontré con un viejo amigo en el aeropuerto.", "b1", "Phrasal verbs"),
  I("Bring up", "Mencionar un tema / criar (a un niño)", "She brought up a good point in the meeting.", "Ella mencionó un buen punto en la reunión.", "b1", "Phrasal verbs"),
  I("Once in a blue moon", "Muy rara vez (literalmente 'una vez en luna azul')", "We eat out once in a blue moon.", "Salimos a comer fuera muy rara vez.", "b1", "Modismos"),
  I("Speak of the devil", "Hablando del rey de Roma (cuando aparece quien era nombrado)", "Speak of the devil — we were just talking about you!", "Hablando del rey de Roma: ¡justo hablábamos de ti!", "b1", "Modismos"),
  I("Get over", "Superar (una enfermedad, una ruptura, un problema)", "It took me a month to get over the flu.", "Me tomó un mes superar la gripe.", "b1", "Phrasal verbs"),
  I("In the long run", "A la larga / con el tiempo", "In the long run, practice always wins.", "A la larga, la práctica siempre gana.", "b1", "Conversación"),
  I("Make a long story short", "En resumen (resumiendo)", "Make a long story short: we missed the bus.", "En resumen: perdimos el autobús.", "b1", "Conversación"),

  // B2
  I("Bite the bullet", "Aguantar y afrontar algo desagradable", "I hate dentists, but I'll bite the bullet and go.", "Odio a los dentistas, pero aguantaré y iré.", "b2", "Modismos"),
  I("The ball is in your court", "La decisión es tuya / te toca a ti", "I've done my part; the ball is in your court.", "Ya hice mi parte; la decisión es tuya.", "b2", "Modismos"),
  I("Contain yourself / pull yourself together", "Controlarse / tranquilizarse y seguir", "Pull yourself together and finish the report.", "Tranquilízate y termina el informe.", "b2", "Phrasal verbs"),
  I("Come up with", "Idear / inventar una idea o solución", "She came up with a brilliant idea.", "Ella ideó una idea brillante.", "b2", "Phrasal verbs"),
  I("Be meant to be", "Estar destinado a ser / suceder", "This opportunity was meant to be.", "Esta oportunidad estaba destinada a suceder.", "b2", "Conversación"),
  I("In a nutshell", "En pocas palabras / en resumen", "In a nutshell, the plan is too expensive.", "En pocas palabras: el plan es demasiado caro.", "b2", "Conversación"),
  I("Cut corners", "Recortar gastos / hacer algo a medias por ahorrar", "We can't cut corners on safety.", "No podemos ahorrar en seguridad.", "b2", "Modismos"),
  I("Hit the ground running", "Empezar con energía y sin tropiezos", "New employees hit the ground running after training.", "Los nuevos empleados empiezan con energía tras la capacitación.", "b2", "Modismos"),
];
