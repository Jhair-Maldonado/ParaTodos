// Instrumento de la segunda ronda de pruebas.
// T1–T4 son idénticas a la ronda 1 (Avance 3) para poder comparar.
// T5 y T6 evalúan las funciones nuevas del producto final.
export const TASKS = [
  { id: 'T1', text: 'Quieres un polo de color negro. Encuéntralo y abre su información.', start: '/' },
  { id: 'T2', text: 'Busca una prenda roja en talla M que cueste menos de S/ 100.', start: '/' },
  { id: 'T3', text: 'En la «Chaqueta de Invierno», elige el color azul marino, identifica qué talla está agotada y agrega una talla disponible al carrito.', start: '/' },
  { id: 'T4', text: 'En el carrito, cambia la cantidad a 2, elimina un producto y luego recupéralo.', start: null },
  { id: 'T5', text: 'Pídele al asistente un vestido de menos de S/ 100 y agrégalo al carrito en talla M.', start: '/' },
  { id: 'T6', text: 'Averigua con la tienda de qué color es una prenda que tengas cerca y qué prenda del catálogo combina con ella.', start: '/' },
];

// Mismas afirmaciones que la ronda 1 (escala 1 a 5)
export const PERCEPTION = [
  'Me sentí seguro/a comprando sin ayuda de otra persona',
  'El diseño era estético y minimalista',
  'El sistema me mostraba claramente en qué paso estaba',
  'Los textos, íconos y botones eran fáciles de entender',
  'El tamaño de letra, íconos y botones fue adecuado',
  'El sistema fue fácil de usar',
  'Pude volver atrás, cancelar o corregir fácilmente',
  'El diseño se comportaba igual en todas las pantallas',
  'Los mensajes de error explicaban cómo solucionar el problema',
  'No tuve que memorizar información',
  'Las descripciones de color me dieron confianza',
  'El asistente me ayudó durante la compra',
];

// System Usability Scale (Brooke, 1996), versión en español
export const SUS = [
  'Creo que me gustaría usar este sistema con frecuencia.',
  'Encontré el sistema innecesariamente complejo.',
  'Pensé que el sistema era fácil de usar.',
  'Creo que necesitaría el apoyo de una persona técnica para poder usar este sistema.',
  'Encontré que las funciones del sistema estaban bien integradas.',
  'Pensé que había demasiada inconsistencia en el sistema.',
  'Imagino que la mayoría de las personas aprendería a usar este sistema muy rápido.',
  'Encontré el sistema muy difícil de usar.',
  'Me sentí muy seguro/a usando el sistema.',
  'Necesité aprender muchas cosas antes de poder usar este sistema.',
];

export const susScore = (answers) => {
  if (answers.length !== 10 || answers.some((a) => !a)) return null;
  const sum = answers.reduce((acc, a, i) => acc + (i % 2 === 0 ? a - 1 : 5 - a), 0);
  return sum * 2.5;
};

// Resultados de la ronda 1 (Avance 3, formulario en línea, 4 participantes) para comparar
export const ROUND1 = {
  participants: 4,
  ease: { T1: 4.0, T2: 4.0, T3: 4.0, T4: 4.0 },
  success: { T1: 100, T2: 100, T3: 100, T4: 100 },
  perception: [5.0, 5.0, 4.75, 4.75, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.25, 4.25],
};
