// "Cerebro" del asistente de compra.
// Es una simulación por reglas (técnica del Mago de Oz): interpreta frases comunes en español
// sin servidor ni modelo de lenguaje. Devuelve una respuesta y una lista de acciones
// que el componente del asistente ejecuta (navegar, filtrar, agregar al carrito, etc.).
import { allProducts } from '../data/products';
import { colorInfo } from '../data/colorInfo';
import { familyOf } from './colors';
import { normalize } from './search';

const CATEGORY_WORDS = [
  ['Polos', ['polo', 'polos', 'camiseta', 'camisetas', 'remera', 'polito']],
  ['Camisas', ['camisa', 'camisas', 'blusa', 'blusas']],
  ['Pantalones', ['pantalon', 'pantalones', 'jean', 'jeans', 'buzo', 'chino']],
  ['Shorts', ['short', 'shorts', 'bermuda', 'bermudas']],
  ['Vestidos', ['vestido', 'vestidos']],
  ['Faldas', ['falda', 'faldas']],
  ['Chompas', ['chompa', 'chompas', 'sueter', 'sueteres', 'jersey']],
  ['Poleras', ['polera', 'poleras', 'capucha', 'hoodie', 'sudadera']],
  ['Casacas', ['casaca', 'casacas', 'chaqueta', 'chaquetas', 'chamarra']],
  ['Abrigos', ['abrigo', 'abrigos', 'sobretodo']],
  ['Accesorios', ['gorra', 'gorras', 'bufanda', 'bufandas', 'accesorio', 'accesorios']],
];

const COLOR_WORDS = [
  ['Negro', ['negro', 'negra', 'negros', 'negras', 'oscuro']],
  ['Blanco', ['blanco', 'blanca', 'blancos', 'blancas', 'crema']],
  ['Gris', ['gris', 'grises', 'plomo']],
  ['Azul', ['azul', 'azules', 'celeste', 'celestes', 'marino', 'denim']],
  ['Rojo', ['rojo', 'roja', 'rojos', 'rojas', 'burdeos', 'vino', 'guinda']],
  ['Verde', ['verde', 'verdes', 'oliva']],
  ['Amarillo', ['amarillo', 'amarilla', 'mostaza']],
  ['Marrón y beige', ['marron', 'cafe', 'beige', 'camel', 'caqui', 'marrones']],
  ['Rosado y morado', ['rosa', 'rosado', 'rosada', 'morado', 'lila', 'fucsia']],
];

const SIZE_WORDS = { s: 'S', chica: 'S', pequena: 'S', m: 'M', mediana: 'M', mediano: 'M', l: 'L', grande: 'L', xl: 'XL', extragrande: 'XL' };

const has = (words, list) => list.some((w) => words.includes(w));
const andList = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`);
const phrase = (text, list) => list.some((p) => text.includes(p));

export const EXAMPLES = [
  'Quiero un polo negro talla M',
  'Muéstrame vestidos de menos de 100 soles',
  '¿Con qué combina este color?',
  '¿Qué tengo en mi carrito?',
  'Pon la letra más grande',
  '¿Cómo compro?',
];

export const parseSearch = (text) => {
  const t = normalize(text);
  const words = t.split(/[^a-z0-9]+/).filter(Boolean);
  const category = CATEGORY_WORDS.find(([, w]) => has(words, w))?.[0];
  const color = COLOR_WORDS.find(([, w]) => has(words, w))?.[0];
  let size;
  const tallaMatch = t.match(/talla\s+(xl|s|m|l|chica|mediana|mediano|grande|pequena|extragrande)\b/);
  if (tallaMatch) size = SIZE_WORDS[tallaMatch[1]];
  const priceMatch = t.match(/(menos de|hasta|maximo|no mas de|por debajo de)\s*s?\/?\s*(\d+)/);
  let price;
  if (priceMatch) {
    const n = Number(priceMatch[2]);
    price = [25, 50, 100].find((v) => n <= v) || 0;
  } else if (has(words, ['barato', 'barata', 'baratos', 'baratas', 'economico', 'economica'])) price = 50;
  return { category, color, size, price };
};

const catalogUrl = ({ category, color, size, price }) => {
  const q = new URLSearchParams();
  if (color) q.set('color', color);
  if (category) q.set('tipo', category);
  if (size) q.set('talla', size);
  if (price) q.set('precio', price);
  return `/catalog?${q.toString()}`;
};

const countMatches = ({ category, color, size, price }) => allProducts.filter((p) =>
  (!category || p.category === category) &&
  (!color || (p.colors || []).some((c) => familyOf(c.name) === color || (c.name.includes(' y ') && c.name.toLowerCase().includes(color.toLowerCase())))) &&
  (!size || p.sizes.some((s) => s.name === size && s.available !== false)) &&
  (!price || p.price <= price)
);

const describeFilters = ({ category, color, size, price }) => [
  category ? category.toLowerCase() : 'prendas',
  color && `de color ${color.toLowerCase()}`,
  size && `en talla ${size}`,
  price && `de hasta ${price} soles`,
].filter(Boolean).join(' ');

/**
 * @param {string} text  Lo que la persona dijo o escribió
 * @param {object} env   { context, cart: { items, total }, a11y }
 * @returns {{ reply: string, actions: Array<object>, chips?: string[] }}
 */
export const think = (text, env = {}) => {
  const t = normalize(text);
  const words = t.split(/[^a-z0-9]+/).filter(Boolean);
  const ctx = env.context;
  const product = ctx?.type === 'product' ? ctx.product : null;

  if (!t) return { reply: '', actions: [] };

  // --- Saludo y ayuda
  if (has(words, ['hola', 'buenas', 'buenos']) && words.length <= 3) {
    return { reply: 'Hola. Puedo buscar prendas por color, talla y precio, contarte cómo es un color, llevarte al carrito o ajustar la página. ¿Qué necesitas?', actions: [], chips: EXAMPLES.slice(0, 3) };
  }
  if (phrase(t, ['como compro', 'como funciona', 'guia', 'tutorial', 'paso a paso', 'no entiendo', 'ensename'])) {
    return { reply: 'Te muestro la guía de 6 pasos para comprar. Puedes salir cuando quieras con Escape.', actions: [{ type: 'tour' }] };
  }
  if (phrase(t, ['que puedes hacer', 'ayuda', 'que haces', 'opciones'])) {
    return { reply: 'Puedes pedirme cosas como estas:', actions: [], chips: EXAMPLES };
  }

  // --- Ajustes de accesibilidad
  if (phrase(t, ['letra mas grande', 'texto mas grande', 'agranda', 'no veo bien', 'aumenta la letra', 'zoom'])) {
    const next = Math.min((env.a11y?.fontScale || 1) + 0.25, 1.75);
    return { reply: `Listo, el texto ahora está al ${Math.round(next * 100)} %.`, actions: [{ type: 'a11y', change: { fontScale: next } }] };
  }
  if (phrase(t, ['letra mas pequena', 'texto mas pequeno', 'reduce la letra', 'achica'])) {
    const next = Math.max((env.a11y?.fontScale || 1) - 0.25, 1);
    return { reply: `Listo, el texto ahora está al ${Math.round(next * 100)} %.`, actions: [{ type: 'a11y', change: { fontScale: next } }] };
  }
  if (phrase(t, ['alto contraste', 'mas contraste', 'modo oscuro', 'fondo negro'])) {
    return { reply: env.a11y?.highContrast ? 'Desactivé el alto contraste.' : 'Activé el alto contraste: fondo negro y texto blanco.', actions: [{ type: 'a11y', change: { highContrast: !env.a11y?.highContrast } }] };
  }
  if (phrase(t, ['lee en voz alta', 'leer en voz alta', 'hablame', 'activa la voz', 'lee todo'])) {
    return { reply: 'Activé la lectura en voz alta. Te leeré los resultados y las confirmaciones.', actions: [{ type: 'a11y', change: { voiceFeedback: true } }] };
  }
  if (phrase(t, ['daltonismo', 'daltonico', 'daltonica', 'no distingo'])) {
    return { reply: 'Te abro el panel de accesibilidad. En «Ajuste para daltonismo» elige tu tipo. El nombre escrito de cada color siempre es el real.', actions: [{ type: 'openA11y' }] };
  }

  // --- Navegación
  if (phrase(t, ['pagar', 'finalizar compra', 'terminar compra', 'checkout'])) {
    if (!env.cart?.items?.length) return { reply: 'Tu carrito está vacío. Primero elige una prenda. ¿Qué buscas?', actions: [], chips: EXAMPLES.slice(0, 2) };
    return { reply: `Vamos al pago. Total de productos: S/ ${env.cart.total.toFixed(2)} más S/ 10 de envío.`, actions: [{ type: 'navigate', to: '/checkout' }] };
  }
  if (phrase(t, ['que tengo en el carrito', 'que hay en el carrito', 'mi carrito', 'cuanto llevo', 'cuanto es el total', 'total'])) {
    const items = env.cart?.items || [];
    if (!items.length) return { reply: 'Tu carrito está vacío.', actions: [] };
    const list = items.map((i) => `${i.quantity} ${i.name}, ${i.colorText}, talla ${i.selectedSize}`).join('; ');
    return { reply: `Tienes ${items.length === 1 ? 'una prenda' : `${items.length} prendas`}: ${list}. Total: S/ ${env.cart.total.toFixed(2)}.`, actions: [{ type: 'openCart' }] };
  }
  if (phrase(t, ['ir al carrito', 'abre el carrito', 'abrir carrito', 'ver carrito'])) {
    return { reply: 'Abro tu carrito.', actions: [{ type: 'openCart' }] };
  }
  if (has(words, ['camara']) || (!product && phrase(t, ['que color es esto', 'de que color es mi', 'identificar color', 'reconocer color']))) {
    return { reply: 'Abro el identificador de color. Apunta la cámara a una prenda y te diré su color en voz alta.', actions: [{ type: 'navigate', to: '/color' }] };
  }
  if (phrase(t, ['ir al inicio', 'volver al inicio', 'pagina principal'])) {
    return { reply: 'Te llevo al inicio.', actions: [{ type: 'navigate', to: '/' }] };
  }

  // --- Preguntas sobre la prenda que se está viendo
  if (product) {
    const color = ctx.selectedColor?.name || product.colorText;
    if (phrase(t, ['combina', 'combinar', 'con que me lo pongo', 'que me pongo'])) {
      const info = colorInfo(color);
      return { reply: `El ${color.toLowerCase()} combina con ${andList(info.goesWith).toLowerCase()}. Debajo de la descripción te dejé prendas que combinan.`, actions: [{ type: 'scroll', id: 'combina' }] };
    }
    if (phrase(t, ['que color', 'de que color', 'como es el color', 'describe el color', 'que colores'])) {
      const others = product.colors.filter((c) => c.name !== color).map((c) => c.name);
      return { reply: `Elegiste ${color}: ${colorInfo(color).description}${others.length ? ` También viene en ${andList(others).toLowerCase()}.` : ''}`, actions: [] };
    }
    if (phrase(t, ['que tallas', 'tallas hay', 'talla queda', 'tallas quedan', 'agotad', 'disponible'])) {
      const av = product.sizes.filter((s) => s.available !== false).map((s) => s.name);
      const out = product.sizes.filter((s) => s.available === false).map((s) => s.name);
      return { reply: `Hay tallas ${andList(av)}.${out.length ? ` La talla ${andList(out)} está agotada.` : ' Ninguna está agotada.'}`, actions: [] };
    }
    const sizeMatch = t.match(/\b(?:talla\s+)?(xl|s|m|l)\b/);
    if (phrase(t, ['agrega', 'agregalo', 'agregala', 'añade', 'anade', 'lo quiero', 'la quiero', 'comprar', 'compralo', 'llevo']) || (t.startsWith('talla') && sizeMatch)) {
      const name = sizeMatch && SIZE_WORDS[sizeMatch[1]] ? SIZE_WORDS[sizeMatch[1]] : ctx.selectedSize?.name;
      if (!name) return { reply: `¿En qué talla? Quedan ${product.sizes.filter((s) => s.available !== false).map((s) => s.name).join(', ')}.`, actions: [], chips: product.sizes.filter((s) => s.available !== false).map((s) => `Agrégalo en talla ${s.name}`) };
      const exists = product.sizes.find((s) => s.name === name);
      if (!exists) return { reply: `Esta prenda no viene en talla ${name}.`, actions: [] };
      if (exists.available === false) return { reply: `La talla ${name} está agotada. Quedan ${product.sizes.filter((s) => s.available !== false).map((s) => s.name).join(', ')}.`, actions: [] };
      return { reply: `Agregué ${product.name}, ${color}, talla ${name} a tu carrito. ¿Quieres pagar o seguir viendo?`, actions: [{ type: 'addToCart', size: name }], chips: ['Llévame a pagar', '¿Con qué combina?'] };
    }
    if (phrase(t, ['precio', 'cuanto cuesta', 'cuanto vale'])) {
      return { reply: `${product.name} cuesta S/ ${product.price.toFixed(2)}.`, actions: [] };
    }
    if (phrase(t, ['describe', 'describela', 'describelo', 'que es esto', 'leeme'])) {
      return { reply: `${product.name}, en ${color}. ${product.description || ''} Cuesta S/ ${product.price.toFixed(2)}.`, actions: [] };
    }
  }

  // --- Búsqueda con filtros en lenguaje natural
  const filters = parseSearch(text);
  if (filters.category || filters.color || filters.size || filters.price) {
    const found = countMatches(filters);
    if (found.length === 0) {
      // Se relajan las condiciones de a poco para ofrecer una alternativa real
      const relaxed = { ...filters, size: undefined, price: undefined };
      const alt = countMatches(relaxed).length;
      if (alt) {
        return { reply: `No tengo ${describeFilters(filters)}. Sí tengo ${alt} ${describeFilters(relaxed)} en otras tallas o precios; te las muestro.`, actions: [{ type: 'navigate', to: catalogUrl(relaxed) }] };
      }
      if (filters.category) {
        const colors = [...new Set(allProducts.filter((p) => p.category === filters.category).flatMap((p) => p.colors.map((c) => familyOf(c.name))))];
        return { reply: `No tengo ${describeFilters(filters)}. Las ${filters.category.toLowerCase()} vienen en ${andList(colors).toLowerCase()}; te las muestro.`, actions: [{ type: 'navigate', to: catalogUrl({ category: filters.category }) }] };
      }
      return { reply: `No tengo ${describeFilters(filters)}. Prueba con otro color o tipo de prenda.`, actions: [] };
    }
    const nameOf = (p) => {
      if (!filters.color || familyOf(p.colorText) === filters.color) return p.name;
      const c = p.colors.find((x) => familyOf(x.name) === filters.color);
      return c ? `${p.name} (viene en ${c.name.toLowerCase()})` : p.name;
    };
    const names = andList(found.slice(0, 3).map(nameOf));
    return {
      reply: `Encontré ${found.length} ${found.length === 1 ? 'opción' : 'opciones'}: ${describeFilters(filters)}. ${found.length <= 3 ? names : `Por ejemplo: ${names}`}. Te las muestro en el catálogo.`,
      actions: [{ type: 'navigate', to: catalogUrl(filters) }],
    };
  }

  // --- Búsqueda libre como último recurso
  if (words.length <= 4 && !phrase(t, ['por que', 'quien', 'cuando'])) {
    return { reply: `Busco «${text.trim()}» en el catálogo.`, actions: [{ type: 'navigate', to: `/catalog?search=${encodeURIComponent(text.trim())}` }] };
  }

  return {
    reply: 'No entendí bien. Puedes decirme el tipo de prenda, el color y la talla, por ejemplo: «quiero un polo negro talla M».',
    actions: [],
    chips: EXAMPLES.slice(0, 3),
  };
};
