import { beforeEach, describe, expect, it } from 'vitest';
import useCartStore from './cartStore';

const camisa = { id: 1, name: 'Camisa Oxford', price: 50 };
const variant = (colorText, selectedSize) => ({ ...camisa, colorText, selectedSize });

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isDrawerOpen: false });
  });

  it('la misma variante suma cantidad en lugar de duplicarse', () => {
    const { addItem } = useCartStore.getState();
    addItem(variant('Azul', 'M'));
    addItem(variant('Azul', 'M'));

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('otro color o talla del mismo producto es un ítem distinto', () => {
    const { addItem } = useCartStore.getState();
    addItem(variant('Azul', 'M'));
    addItem(variant('Negro', 'L'));

    expect(useCartStore.getState().items.map((i) => i.cartItemId)).toEqual(['1-Azul-M', '1-Negro-L']);
  });

  it('abre el carrito al agregar un producto', () => {
    useCartStore.getState().addItem(variant('Azul', 'M'));
    expect(useCartStore.getState().isDrawerOpen).toBe(true);
  });

  it('calcula el total con las cantidades', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(variant('Azul', 'M'));
    updateQuantity('1-Azul-M', 3);
    expect(useCartStore.getState().getTotal()).toBe(150);
  });

  it('no permite cantidades menores a 1', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(variant('Azul', 'M'));
    updateQuantity('1-Azul-M', 0);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('deshacer reinserta el ítem en su posición original', () => {
    const { addItem, removeItem, restoreItem } = useCartStore.getState();
    addItem(variant('Azul', 'M'));
    addItem(variant('Negro', 'L'));
    addItem(variant('Blanco', 'S'));

    const removed = useCartStore.getState().items[1];
    removeItem(removed.cartItemId);
    restoreItem(removed, 1);

    expect(useCartStore.getState().items.map((i) => i.colorText)).toEqual(['Azul', 'Negro', 'Blanco']);
  });
});
