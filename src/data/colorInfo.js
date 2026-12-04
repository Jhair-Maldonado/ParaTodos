// Información de cada color del catálogo:
// - hex: el tono que se usa en las ilustraciones de las prendas
// - description: el color explicado con palabras y referencias cotidianas
// - goesWith: familias de color con las que combina (reglas clásicas de vestuario)
// Responde al resultado más bajo de la prueba del Avance 3:
// "Las descripciones de color me dieron confianza" (4,25 / 5).

export const COLOR_INFO = {
  'Azul cielo': { hex: '#8ec5f0', description: 'Azul claro y suave, como el cielo de un día despejado.', goesWith: ['Blanco', 'Gris', 'Azul', 'Marrón y beige'] },
  'Blanco': { hex: '#ffffff', description: 'Blanco puro, sin tonos amarillos ni grises.', goesWith: ['Negro', 'Azul', 'Gris', 'Rojo', 'Verde', 'Marrón y beige'] },
  'Blanco nieve': { hex: '#fafafa', description: 'Blanco muy limpio y brillante.', goesWith: ['Negro', 'Azul', 'Rojo', 'Gris'] },
  'Negro': { hex: '#1e1f24', description: 'Negro intenso. Es el color más oscuro.', goesWith: ['Blanco', 'Gris', 'Rojo', 'Azul', 'Amarillo', 'Marrón y beige'] },
  'Rojo burdeos': { hex: '#7a1e2c', description: 'Rojo oscuro con un toque de vino tinto. Más apagado que el rojo vivo.', goesWith: ['Azul', 'Gris', 'Blanco', 'Marrón y beige', 'Negro'] },
  'Azul marino': { hex: '#1c2b5a', description: 'Azul muy oscuro, casi negro. Se distingue del negro a la luz del día.', goesWith: ['Blanco', 'Gris', 'Rojo', 'Marrón y beige', 'Amarillo'] },
  'Verde oliva': { hex: '#5b6b2f', description: 'Verde apagado y terroso, como las aceitunas verdes. Puede confundirse con marrón.', goesWith: ['Blanco', 'Negro', 'Marrón y beige', 'Azul'] },
  'Caqui': { hex: '#c8b48a', description: 'Beige con un toque verdoso, como el uniforme de safari.', goesWith: ['Blanco', 'Azul', 'Negro', 'Verde'] },
  'Amarillo mostaza': { hex: '#d9a21b', description: 'Amarillo oscuro y cálido, como la mostaza. Menos brillante que el amarillo limón.', goesWith: ['Azul', 'Gris', 'Blanco', 'Negro'] },
  'Gris carbón': { hex: '#3a3d42', description: 'Gris muy oscuro, cercano al negro.', goesWith: ['Blanco', 'Azul', 'Rojo', 'Amarillo'] },
  'Marrón camel': { hex: '#b98a55', description: 'Marrón claro y cálido, como el pelaje de un camello.', goesWith: ['Blanco', 'Negro', 'Azul', 'Gris'] },
  'Azul denim': { hex: '#3b5f8f', description: 'Azul mezclilla clásico, de intensidad media.', goesWith: ['Blanco', 'Negro', 'Gris', 'Rojo', 'Marrón y beige', 'Amarillo'] },
  'Azul claro': { hex: '#7fa8d8', description: 'Azul suave, entre celeste y azul medio.', goesWith: ['Blanco', 'Gris', 'Azul', 'Marrón y beige'] },
  'Rojo festivo': { hex: '#c8202f', description: 'Rojo vivo y brillante, muy llamativo.', goesWith: ['Blanco', 'Negro', 'Azul', 'Gris'] },
  'Gris claro': { hex: '#b9bdc2', description: 'Gris suave, entre blanco y gris medio.', goesWith: ['Negro', 'Azul', 'Rojo', 'Rosado y morado'] },
  'Celeste': { hex: '#9ccdeb', description: 'Azul muy claro y luminoso.', goesWith: ['Blanco', 'Azul', 'Gris', 'Marrón y beige'] },
  'Beige': { hex: '#d9c7a7', description: 'Color arena claro, entre blanco y marrón.', goesWith: ['Blanco', 'Azul', 'Marrón y beige', 'Negro'] },
  'Gris oscuro': { hex: '#55595f', description: 'Gris intenso, más claro que el negro.', goesWith: ['Blanco', 'Azul', 'Rojo', 'Negro'] },
  'Gris': { hex: '#8a8f96', description: 'Gris medio, neutro.', goesWith: ['Blanco', 'Negro', 'Azul', 'Rojo', 'Rosado y morado'] },
  'Marrón': { hex: '#6b4426', description: 'Marrón oscuro, como el chocolate o el cuero.', goesWith: ['Blanco', 'Azul', 'Marrón y beige', 'Verde'] },
  'Rojo': { hex: '#c62828', description: 'Rojo intenso, el rojo clásico.', goesWith: ['Negro', 'Blanco', 'Azul', 'Gris'] },
  'Crema': { hex: '#f1e6c8', description: 'Blanco cálido con un toque amarillo, como la crema de leche.', goesWith: ['Marrón y beige', 'Azul', 'Verde', 'Negro'] },
  'Azul medio': { hex: '#4a79c2', description: 'Azul de intensidad media, ni claro ni oscuro.', goesWith: ['Blanco', 'Gris', 'Marrón y beige', 'Negro'] },
  'Rosa pastel': { hex: '#f2b8c6', description: 'Rosado claro y suave.', goesWith: ['Blanco', 'Gris', 'Azul', 'Marrón y beige'] },
  'Verde botella': { hex: '#1f5b3a', description: 'Verde oscuro e intenso, como el vidrio de una botella. Más oscuro que el verde oliva.', goesWith: ['Blanco', 'Marrón y beige', 'Gris', 'Negro'] },
  'Lila': { hex: '#b8a0d9', description: 'Morado claro y suave, como la flor de la lavanda.', goesWith: ['Blanco', 'Gris', 'Azul'] },
  'Coral': { hex: '#f0806a', description: 'Naranja rosado y cálido, entre el rosado y el naranja.', goesWith: ['Blanco', 'Azul', 'Marrón y beige'] },
  'Terracota': { hex: '#b5532e', description: 'Naranja tostado y terroso, como una maceta de barro.', goesWith: ['Blanco', 'Marrón y beige', 'Verde', 'Azul'] },
  'Turquesa': { hex: '#2fb3a6', description: 'Azul verdoso brillante, como el agua del mar en la orilla.', goesWith: ['Blanco', 'Gris', 'Marrón y beige', 'Negro'] },
  'Blanco y Azul': { hex: '#ffffff', stripe: '#3b5f8f', description: 'Rayas horizontales de blanco y azul mezclilla.', goesWith: ['Azul', 'Blanco', 'Marrón y beige', 'Rojo'] },
};

export const colorInfo = (name) =>
  COLOR_INFO[name] || { hex: '#9aa1ad', description: name, goesWith: ['Blanco', 'Negro'] };

// Para colores claros el contorno de la ilustración se oscurece, y viceversa
export const isLight = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};
