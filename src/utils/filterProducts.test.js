import { describe, expect, it } from 'vitest';
import { filterProducts } from './filterProducts';

const products = [
  {
    id: 1, name: 'Camisa Oxford', category: 'Camisas', colorText: 'Azul cielo', price: 49.99, rating: 4.8,
    colors: [{ name: 'Azul cielo' }, { name: 'Negro' }],
    sizes: [{ name: 'M', available: true }, { name: 'XL', available: false }],
  },
  {
    id: 2, name: 'Pantalón Chino', category: 'Pantalones', colorText: 'Beige', price: 59.9, rating: 4.2,
    colors: [{ name: 'Beige' }],
    sizes: [{ name: 'M', available: true }, { name: 'L', available: true }],
  },
  {
    id: 3, name: 'Polo Básico', category: 'Polos', colorText: 'Rojo', price: 19.9, rating: 4.6,
    colors: [{ name: 'Rojo' }],
    sizes: [{ name: 'XL', available: true }],
  },
];

const ids = (list) => list.map((p) => p.id);

describe('filterProducts', () => {
  it('sin filtros devuelve todo el catálogo', () => {
    expect(ids(filterProducts(products))).toEqual([1, 2, 3]);
  });

  it('filtra por tipo de prenda', () => {
    expect(ids(filterProducts(products, { category: 'Pantalones' }))).toEqual([2]);
  });

  it('el filtro de color incluye los colores secundarios de cada prenda', () => {
    expect(ids(filterProducts(products, { color: 'Negro' }))).toEqual([1]);
  });

  it('una talla agotada no cuenta como disponible', () => {
    expect(ids(filterProducts(products, { size: 'XL' }))).toEqual([3]);
  });

  it('precio 0 significa "cualquier precio"', () => {
    expect(ids(filterProducts(products, { price: 0 }))).toEqual([1, 2, 3]);
    expect(ids(filterProducts(products, { price: 50 }))).toEqual([1, 3]);
  });

  it('filtra por calificación mínima', () => {
    expect(ids(filterProducts(products, { rating: 4.5 }))).toEqual([1, 3]);
  });

  it('la búsqueda ignora tildes, mayúsculas y plurales', () => {
    expect(ids(filterProducts(products, {}, 'PANTALONES'))).toEqual([2]);
    expect(ids(filterProducts(products, {}, 'camisa negro'))).toEqual([1]);
  });

  it('combina filtros y búsqueda', () => {
    expect(filterProducts(products, { category: 'Camisas' }, 'polo')).toEqual([]);
  });
});
