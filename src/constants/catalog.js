// Valor de cada filtro cuando no está aplicado. El precio 0 significa "cualquier precio".
export const DEFAULT_FILTERS = { color: 'Todos', category: 'Todas', size: 'Todas', price: 0, rating: 0 };

// Nombre de cada filtro en la URL (en español, porque el usuario la puede ver y compartir).
export const FILTER_PARAMS = {
  color: 'color',
  category: 'tipo',
  size: 'talla',
  price: 'precio',
  rating: 'calificacion',
};

export const SIZES = ['Todas', 'S', 'M', 'L', 'XL'];
export const PRICE_LIMITS = [25, 50, 100];
