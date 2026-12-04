// "Rojo burdeos" → "rojo-burdeos"; "Gris carbón" → "gris-carbon"
export const slug = (s) => s
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
