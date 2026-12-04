// Fotos reales de prendas (Clothing Dataset de Alexey Grigorev, licencia CC0: dominio público).
// Cada foto se eligió a ojo para que el tono coincida con el color de la variante.
// Si una variante no tiene foto, la tienda muestra la vista 3D o la ilustración con el color exacto.
export const PHOTO_SOURCE = {
  name: 'Clothing Dataset (CC0)',
  url: 'https://github.com/alexeygrigorev/clothing-dataset',
};

const PHOTOS = {
  1: { 'Azul cielo': '1-azul-cielo.jpg', 'Blanco': '1-blanco.jpg', 'Negro': '1-negro.jpg' },
  2: { 'Rojo burdeos': '2-rojo-burdeos.jpg', 'Azul marino': '2-azul-marino.jpg' },
  3: { 'Verde oliva': '3-verde-oliva.jpg', 'Caqui': '3-caqui.jpg', 'Negro': '3-negro.jpg' },
  4: { 'Amarillo mostaza': '4-amarillo-mostaza.jpg', 'Blanco': '4-blanco.jpg' },
  5: { 'Gris carbón': '5-gris-carbon.jpg' },
  6: { 'Negro': '6-negro.jpg' },
  7: { 'Azul denim': '7-azul-denim.jpg', 'Azul claro': '7-azul-claro.jpg' },
  9: { 'Gris claro': '9-gris-claro.jpg', 'Negro': '9-negro.jpg' },
  10: { 'Verde oliva': '10-verde-oliva.jpg' },
  11: { 'Negro': '11-negro.jpg', 'Azul marino': '11-azul-marino.jpg' },
  12: { 'Blanco': '12-blanco.jpg', 'Negro': '12-negro.jpg' },
  13: { 'Azul marino': '13-azul-marino.jpg', 'Rojo burdeos': '13-rojo-burdeos.jpg' },
  14: { 'Celeste': '14-celeste.jpg' },
  15: { 'Beige': '15-beige.jpg', 'Gris oscuro': '15-gris-oscuro.jpg' },
  16: { 'Blanco': '16-blanco.jpg', 'Celeste': '16-celeste.jpg' },
  17: { 'Gris': '17-gris.jpg', 'Negro': '17-negro.jpg' },
  18: { 'Negro': '18-negro.jpg', 'Marrón': '18-marron.jpg' },
  19: { 'Rojo': '19-rojo.jpg', 'Negro': '19-negro.jpg' },
  20: { 'Crema': '20-crema.jpg' },
  21: { 'Azul medio': '21-azul-medio.jpg' },
  22: { 'Gris oscuro': '22-gris-oscuro.jpg', 'Negro': '22-negro.jpg' },
  23: { 'Rosa pastel': '23-rosa-pastel.jpg', 'Blanco': '23-blanco.jpg' },
  25: { 'Negro': '25-negro.jpg', 'Blanco': '25-blanco.jpg' },
  26: { 'Lila': '26-lila.jpg', 'Gris claro': '26-gris-claro.jpg' },
  27: { 'Azul denim': '27-azul-denim.jpg', 'Celeste': '27-celeste.jpg' },
  28: { 'Rojo': '28-rojo.jpg', 'Verde botella': '28-verde-botella.jpg' },
  29: { 'Caqui': '29-caqui.jpg', 'Negro': '29-negro.jpg', 'Verde oliva': '29-verde-oliva.jpg' },
  30: { 'Gris oscuro': '30-gris-oscuro.jpg', 'Azul marino': '30-azul-marino.jpg' },
  31: { 'Negro': '31-negro.jpg', 'Crema': '31-crema.jpg' },
  32: { 'Azul marino': '32-azul-marino.jpg', 'Rojo burdeos': '32-rojo-burdeos.jpg' },
  33: { 'Celeste': '33-celeste.jpg', 'Beige': '33-beige.jpg' },
  34: { 'Marrón camel': '34-marron-camel.jpg', 'Gris': '34-gris.jpg' },
  35: { 'Azul medio': '35-azul-medio.jpg', 'Negro': '35-negro.jpg' },
  36: { 'Amarillo mostaza': '36-amarillo-mostaza.jpg', 'Azul marino': '36-azul-marino.jpg' },
  37: { 'Gris oscuro': '37-gris-oscuro.jpg' },
  38: { 'Verde oliva': '38-verde-oliva.jpg' },
  39: { 'Turquesa': '39-turquesa.jpg', 'Gris claro': '39-gris-claro.jpg', 'Negro': '39-negro.jpg' },
  40: { 'Azul marino': '40-azul-marino.jpg', 'Rojo burdeos': '40-rojo-burdeos.jpg' },
  41: { 'Crema': '41-crema.jpg', 'Verde botella': '41-verde-botella.jpg' },
  42: { 'Coral': '42-coral.jpg', 'Gris': '42-gris.jpg' },
  43: { 'Verde oliva': '43-verde-oliva.jpg', 'Negro': '43-negro.jpg', 'Rosa pastel': '43-rosa-pastel.jpg' },
  44: { 'Marrón': '44-marron.jpg', 'Azul marino': '44-azul-marino.jpg' },
  45: { 'Beige': '45-beige.jpg', 'Blanco': '45-blanco.jpg' },
  46: { 'Caqui': '46-caqui.jpg', 'Negro': '46-negro.jpg' },
  47: { 'Negro': '47-negro.jpg', 'Rojo': '47-rojo.jpg' },
};

// Versión recortada (sin fondo) y su silueta, para mostrar la foto real en 3D
export const photo3dFor = (productId, colorName) => {
  const file = PHOTOS[productId]?.[colorName];
  return file ? `${import.meta.env.BASE_URL}fotos/3d/${file.replace('.jpg', '')}` : null;
};

export const photoFor = (productId, colorName) => {
  const file = PHOTOS[productId]?.[colorName];
  return file ? `${import.meta.env.BASE_URL}fotos/${file}` : null;
};
