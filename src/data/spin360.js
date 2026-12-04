import SETS from './spin360.json';
import { slug } from '../utils/slug';

// Fotos reales de 360°: cada prenda fotografiada mientras gira (la foto 1 es el frente).
// spin360.json lo genera scripts/fotos360.mjs a partir de las fotos del equipo:
// { "2-rojo-burdeos": 12, ... } → número de fotos de esa prenda en ese color.
export const spinKey = (productId, colorName) => `${productId}-${slug(colorName)}`;

export const spinFor = (productId, colorName) => {
  const key = spinKey(productId, colorName);
  const n = SETS[key];
  if (!n) return null;
  return Array.from({ length: n }, (_, i) => `${import.meta.env.BASE_URL}fotos/360/${key}/${String(i + 1).padStart(2, '0')}.webp`);
};
