import { PHOTO_CANDIDATES } from './photoCandidates';

// Foto elegida por prenda (índice dentro de PHOTO_CANDIDATES), después de revisar
// en /revision-fotos que su tono coincide con el color principal. Vacío = sin foto.
export const PRODUCT_PHOTOS = {};

const PREVIEW_KEY = 'paratodos-revision-fotos';

// Selección guardada en este navegador desde la página de revisión (vista previa)
export const readReviewPicks = () => {
  try { return JSON.parse(localStorage.getItem(PREVIEW_KEY) || '{}'); } catch { return {}; }
};
export const saveReviewPicks = (picks) => {
  try { localStorage.setItem(PREVIEW_KEY, JSON.stringify(picks)); } catch { /* sin almacenamiento */ }
};

export const photoFor = (productId) => {
  const picks = { ...PRODUCT_PHOTOS, ...readReviewPicks() };
  const idx = picks[productId];
  if (idx === undefined || idx === null) return null;
  return PHOTO_CANDIDATES[productId]?.[idx] || null;
};
