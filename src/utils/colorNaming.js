// Nombra el color de una muestra RGB buscando el más cercano en el espacio CIELAB,
// que se aproxima a cómo percibimos las diferencias de color.
import { familyOf } from './colors';

const REFERENCE = [
  ['Negro', '#1b1b1d'], ['Gris oscuro', '#4a4d52'], ['Gris', '#8a8f96'], ['Gris claro', '#c4c7cc'], ['Blanco', '#f4f4f2'],
  ['Crema', '#efe4c6'], ['Beige', '#d6c3a0'], ['Caqui', '#b9a679'], ['Marrón camel', '#b07f4a'], ['Marrón', '#6b4426'], ['Marrón oscuro', '#3e2717'],
  ['Rojo', '#c62828'], ['Rojo burdeos', '#6e1a28'], ['Rosado', '#e98aa6'], ['Rosa pastel', '#f2c1cd'], ['Fucsia', '#c2187a'],
  ['Naranja', '#e8731f'], ['Coral', '#f0806a'], ['Amarillo', '#f2d230'], ['Amarillo mostaza', '#c99a1c'],
  ['Verde claro', '#9ccc65'], ['Verde', '#2e8b3e'], ['Verde oliva', '#5b6b2f'], ['Verde oscuro', '#1f4d2b'], ['Verde agua', '#4fb3a6'],
  ['Celeste', '#8fc8ec'], ['Azul claro', '#6f9fd8'], ['Azul', '#2f5fc4'], ['Azul denim', '#3b5f8f'], ['Azul marino', '#1c2b5a'],
  ['Morado', '#6a3d9a'], ['Lila', '#b8a0d9'],
];

const toLab = ([r, g, b]) => {
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
};
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const REF_LAB = REFERENCE.map(([name, hex]) => ({ name, hex, lab: toLab(hexToRgb(hex)) }));

export const nameColor = (rgb) => {
  const lab = toLab(rgb);
  let best = REF_LAB[0]; let bestD = Infinity;
  for (const ref of REF_LAB) {
    const d = (lab[0] - ref.lab[0]) ** 2 + (lab[1] - ref.lab[1]) ** 2 + (lab[2] - ref.lab[2]) ** 2;
    if (d < bestD) { bestD = d; best = ref; }
  }
  return { name: best.name, hex: best.hex, family: familyOf(best.name), confident: bestD < 900 };
};

// Promedio robusto de una zona de la imagen: descarta el 20 % más claro y más oscuro (brillos y sombras)
export const sampleRegion = (ctx, x, y, size) => {
  const { data } = ctx.getImageData(x, y, size, size);
  const px = [];
  for (let i = 0; i < data.length; i += 4) px.push([data[i], data[i + 1], data[i + 2]]);
  px.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
  const cut = Math.floor(px.length * 0.2);
  const mid = px.slice(cut, px.length - cut);
  return [0, 1, 2].map((k) => Math.round(mid.reduce((s, p) => s + p[k], 0) / mid.length));
};

// Combinaciones por familia de color
export const FAMILY_MATCHES = {
  Negro: ['Blanco', 'Gris', 'Rojo', 'Azul', 'Amarillo'],
  Blanco: ['Negro', 'Azul', 'Gris', 'Rojo', 'Verde', 'Marrón y beige'],
  Gris: ['Negro', 'Blanco', 'Azul', 'Rojo', 'Rosado y morado'],
  Azul: ['Blanco', 'Gris', 'Marrón y beige', 'Rojo', 'Amarillo'],
  Rojo: ['Negro', 'Blanco', 'Azul', 'Gris'],
  Verde: ['Blanco', 'Negro', 'Marrón y beige', 'Azul'],
  Amarillo: ['Azul', 'Gris', 'Blanco', 'Negro'],
  'Marrón y beige': ['Blanco', 'Azul', 'Negro', 'Verde'],
  'Rosado y morado': ['Blanco', 'Gris', 'Azul'],
  Naranja: ['Azul', 'Blanco', 'Negro'],
  Otros: ['Blanco', 'Negro', 'Gris'],
};
