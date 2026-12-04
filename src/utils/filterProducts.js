import { DEFAULT_FILTERS } from '../constants/catalog';
import { productFamilies } from './colors';
import { matchesSearch } from './search';

const hasSizeAvailable = (product, size) =>
  product.sizes.some((s) => s.name === size && s.available !== false);

export const filterProducts = (products, filters = {}, search = '') => {
  const { color, category, size, price, rating } = { ...DEFAULT_FILTERS, ...filters };

  return products.filter(
    (p) =>
      (color === DEFAULT_FILTERS.color || productFamilies(p).includes(color)) &&
      (category === DEFAULT_FILTERS.category || p.category === category) &&
      (size === DEFAULT_FILTERS.size || hasSizeAvailable(p, size)) &&
      (price === DEFAULT_FILTERS.price || p.price <= price) &&
      p.rating >= rating &&
      matchesSearch(p, search),
  );
};
