// Diálogos de comprensión auditiva: dos hablantes, audio por línea y pregunta.
export interface DialogueSeed {
  slug: string;
  level: string;
  title: string;
  lines: { speaker: string; text: string; translation: string }[];
  question: string;
  options: string[];
  correctIndex: number;
}

export const DIALOGUES_EN: DialogueSeed[] = [
  {
    slug: "dialogue-restaurant",
    level: "a2",
    title: "En el restaurante",
    lines: [
      { speaker: "Mesero", text: "Good evening. Are you ready to order?", translation: "Buenas noches. ¿Están listos para pedir?" },
      { speaker: "Cliente", text: "Yes, I would like the grilled chicken, please. And a glass of water.", translation: "Sí, quisiera el pollo a la parrilla, por favor. Y un vaso de agua." },
      { speaker: "Mesero", text: "Would you like anything to start?", translation: "¿Gustas algo para empezar?" },
      { speaker: "Cliente", text: "No, thanks. Just the chicken. How long will it take?", translation: "No, gracias. Solo el pollo. ¿Cuánto tardará?" },
    ],
    question: "¿Qué pidió el cliente para beber?",
    options: ["Un café", "Un vaso de agua", "Una cerveza", "Nada"],
    correctIndex: 1,
  },
  {
    slug: "dialogue-doctor",
    level: "b1",
    title: "En el médico",
    lines: [
      { speaker: "Doctor", text: "Good morning. What seems to be the problem?", translation: "Buenos días. ¿Cuál parece ser el problema?" },
      { speaker: "Paciente", text: "I've had a cough for three days, and I feel tired all the time.", translation: "He tenido tos durante tres días y me siento cansado todo el tiempo." },
      { speaker: "Doctor", text: "Let me check your temperature... You have a slight fever. I'll prescribe some medicine.", translation: "Déjame revisar tu temperatura… Tienes una fiebre leve. Te recetaré medicina." },
      { speaker: "Paciente", text: "Should I rest at home?", translation: "¿Debo descansar en casa?" },
      { speaker: "Doctor", text: "Yes, rest for two days and take your medicine twice a day.", translation: "Sí, descansa dos días y toma tu medicina dos veces al día." },
    ],
    question: "Según el doctor, ¿qué debe hacer el paciente?",
    options: ["Trabajar desde casa", "Descansar dos días y tomar medicina dos veces al día", "Hacer ejercicio", "Beber solo agua"],
    correctIndex: 1,
  },
  {
    slug: "dialogue-train-station",
    level: "a2",
    title: "En la estación",
    lines: [
      { speaker: "Viajero", text: "Excuse me, where is platform three?", translation: "Disculpe, ¿dónde está el andén tres?" },
      { speaker: "Empleado", text: "Platform three is at the end of this corridor, on the left.", translation: "El andén tres está al final de este pasillo, a la izquierda." },
      { speaker: "Viajero", text: "And when does the train to the airport leave?", translation: "¿Y a qué hora sale el tren al aeropuerto?" },
      { speaker: "Empleado", text: "It leaves in ten minutes. Hurry up!", translation: "Sale en diez minutos. ¡Apúrese!" },
    ],
    question: "¿Cuándo sale el tren al aeropuerto?",
    options: ["En una hora", "En diez minutos", "Mañana", "Ya partió"],
    correctIndex: 1,
  },
  {
    slug: "dialogue-phone-call",
    level: "b1",
    title: "Una llamada al hotel",
    lines: [
      { speaker: "Recepcionista", text: "Hotel Andes, good afternoon. How can I help you?", translation: "Hotel Andes, buenas tardes. ¿En qué puedo ayudarle?" },
      { speaker: "Huésped", text: "Hello, I have a reservation for tonight under the name Rivera. I will arrive at nine.", translation: "Hola, tengo una reserva para esta noche a nombre de Rivera. Llegaré a las nueve." },
      { speaker: "Recepcionista", text: "Perfect. Would you like a room with a window facing the sea?", translation: "Perfecto. ¿Quiere una habitación con ventana hacia el mar?" },
      { speaker: "Huésped", text: "Yes, please. And is breakfast included?", translation: "Sí, por favor. ¿El desayuno está incluido?" },
      { speaker: "Recepcionista", text: "Yes, it is. Breakfast is served from seven to ten.", translation: "Sí. El desayuno se sirve de siete a diez." },
    ],
    question: "¿A qué hora se sirve el desayuno?",
    options: ["De seis a nueve", "De siete a diez", "De ocho a once", "Todo el día"],
    correctIndex: 1,
  },
  {
    slug: "dialogue-job-interview",
    level: "b2",
    title: "La entrevista",
    lines: [
      { speaker: "Gerente", text: "Tell me about yourself. What is your experience?", translation: "Cuénteme sobre usted. ¿Cuál es su experiencia?" },
      { speaker: "Candidata", text: "I have worked in customer service for five years, and for the last two I have led a small team.", translation: "He trabajado en servicio al cliente durante cinco años y en los últimos dos he liderado un equipo pequeño." },
      { speaker: "Gerente", text: "Interesting. Why do you want to change jobs?", translation: "Interesante. ¿Por qué quiere cambiar de trabajo?" },
      { speaker: "Candidata", text: "I am looking for a new challenge, and your company is expanding abroad, which really excites me.", translation: "Busco un nuevo desafío, y su empresa se está expandiendo al extranjero, lo cual me entusiasma mucho." },
      { speaker: "Gerente", text: "We will contact you next week. Thank you for coming.", translation: "La contactaremos la próxima semana. Gracias por venir." },
    ],
    question: "¿Por qué quiere cambiar de trabajo la candidata?",
    options: ["Porque gana poco", "Porque busca un nuevo desafío", "Porque no le gusta su jefe", "Porque se muda de ciudad"],
    correctIndex: 1,
  },
  {
    slug: "dialogue-school",
    level: "b1",
    title: "La profesora y el padre",
    lines: [
      { speaker: "Profesora", text: "Thank you for coming, Mr. López. Your daughter is doing very well in mathematics.", translation: "Gracias por venir, Sr. López. Su hija va muy bien en matemáticas." },
      { speaker: "Padre", text: "That's good to hear. But her English grades went down this month.", translation: "Me alegra oír eso. Pero sus notas de inglés bajaron este mes." },
      { speaker: "Profesora", text: "She needs to practice more at home. Twenty minutes of reading a day would help a lot.", translation: "Necesita practicar más en casa. Veinte minutos de lectura al día ayudarían mucho." },
      { speaker: "Padre", text: "I will read with her every evening from now on.", translation: "Leeré con ella cada noche a partir de ahora." },
      { speaker: "Profesora", text: "Perfect. That is exactly what she needs.", translation: "Perfecto. Eso es exactamente lo que necesita." },
    ],
    question: "¿Qué consejo da la profesora al padre?",
    options: ["Cambiarla de escuela", "Que lea con ella 20 minutos al día", "Que contrate un profesor privado", "Que estudie menos matemáticas"],
    correctIndex: 1,
  },
];
