// Alfabeto inglés: nombre de la letra (guía simple), palabra ejemplo y su traducción.
export interface AlphabetSeed {
  letter: string;
  name: string; // cómo suena el nombre de la letra, escrito simple
  exampleWord: string;
  meaning: string; // traducción de exampleWord
  exampleEn: string;
  exampleEs: string;
}

const A = (
  letter: string,
  name: string,
  exampleWord: string,
  meaning: string,
  exampleEn: string,
  exampleEs: string
): AlphabetSeed => ({ letter, name, exampleWord, meaning, exampleEn, exampleEs });

export const ALPHABET_SEED: AlphabetSeed[] = [
  A("A", "ei", "apple", "manzana", "I eat an apple every day.", "Como una manzana cada día."),
  A("B", "bi", "book", "libro", "This book is very interesting.", "Este libro es muy interesante."),
  A("C", "si", "cat", "gato", "The cat is sleeping.", "El gato está durmiendo."),
  A("D", "di", "dog", "perro", "My dog loves to run.", "A mi perro le encanta correr."),
  A("E", "i", "egg", "huevo", "I need two eggs for breakfast.", "Necesito dos huevos para desayunar."),
  A("F", "ef", "fish", "pez / pescado", "We eat fish on Fridays.", "Comemos pescado los viernes."),
  A("G", "yi", "garden", "jardín", "There are flowers in the garden.", "Hay flores en el jardín."),
  A("H", "eich", "house", "casa", "My house is near the park.", "Mi casa está cerca del parque."),
  A("I", "ai", "ice cream", "helado", "She loves ice cream.", "A ella le encanta el helado."),
  A("J", "yei", "job", "trabajo", "He has a new job.", "Él tiene un trabajo nuevo."),
  A("K", "kei", "key", "llave", "I lost my key.", "Perdí mi llave."),
  A("L", "el", "love", "amor / encantar", "I love music.", "Me encanta la música."),
  A("M", "em", "moon", "luna", "The moon is full tonight.", "La luna está llena esta noche."),
  A("N", "en", "name", "nombre", "My name is Ana.", "Mi nombre es Ana."),
  A("O", "ou", "orange", "naranja", "An orange a day is healthy.", "Una naranja al día es saludable."),
  A("P", "pi", "park", "parque", "We walk in the park.", "Caminamos en el parque."),
  A("Q", "kiu", "queen", "reina", "The queen lives in a palace.", "La reina vive en un palacio."),
  A("R", "ar", "river", "río", "The river is very long.", "El río es muy largo."),
  A("S", "es", "sun", "sol", "The sun is shining today.", "El sol brilla hoy."),
  A("T", "ti", "tree", "árbol", "There is a tree in my garden.", "Hay un árbol en mi jardín."),
  A("U", "iu", "umbrella", "paraguas", "Take an umbrella, it is raining.", "Lleva un paraguas, está lloviendo."),
  A("V", "vi", "valley", "valle", "The valley is green and quiet.", "El valle es verde y tranquilo."),
  A("W", "dabliu", "water", "agua", "I drink water every morning.", "Bebo agua cada mañana."),
  A("X", "eks", "box", "caja", "Put the books in a box.", "Pon los libros en una caja."),
  A("Y", "uai", "yellow", "amarillo", "Her dress is yellow.", "Su vestido es amarillo."),
  A("Z", "zi", "zoo", "zoológico", "We visited the zoo last Sunday.", "Visitamos el zoológico el domingo pasado."),
];
