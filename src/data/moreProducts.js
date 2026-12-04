// Ampliación del catálogo (pedido en la prueba de usuarios del Avance 3: «agregar más prendas»).
// Mismo formato que products.js; los colores usan nombres descritos en colorInfo.js.
const C = {
  'Negro': 'bg-gray-900', 'Blanco': 'bg-white border border-gray-300', 'Gris': 'bg-gray-400', 'Gris claro': 'bg-gray-300',
  'Gris oscuro': 'bg-gray-600', 'Azul marino': 'bg-blue-900', 'Azul denim': 'bg-blue-700', 'Celeste': 'bg-sky-300',
  'Azul medio': 'bg-blue-500', 'Rojo': 'bg-red-600', 'Rojo burdeos': 'bg-red-800', 'Verde oliva': 'bg-lime-800',
  'Verde botella': 'bg-green-800', 'Amarillo mostaza': 'bg-yellow-600', 'Beige': 'bg-amber-100', 'Crema': 'bg-amber-50',
  'Marrón camel': 'bg-amber-600', 'Marrón': 'bg-amber-900', 'Rosa pastel': 'bg-pink-200', 'Lila': 'bg-purple-300',
  'Coral': 'bg-orange-400', 'Terracota': 'bg-orange-700', 'Turquesa': 'bg-teal-400', 'Caqui': 'bg-yellow-700',
};
const sizes = (...agotadas) => ['S', 'M', 'L', 'XL'].map((name) => ({ name, available: !agotadas.includes(name) }));
const p = (id, name, category, price, rating, colors, description, features, agotadas = []) => ({
  id, name, category, price, rating, colorText: colors[0], imageColor: C[colors[0]], description, features,
  colors: colors.map((n) => ({ id: n.toLowerCase().replace(/\s+/g, '-'), name: n, class: C[n] })),
  sizes: sizes(...agotadas),
});

export const moreProducts = [
  p(25, 'Polo Pima Cuello Redondo', 'Polos', 34.9, 4.7, ['Verde botella', 'Negro', 'Blanco'], 'Polo de algodón pima peruano, suave y fresco para todo el día.', ['Algodón pima 100 %', 'Corte regular', 'No se deforma al lavar'], ['XL']),
  p(26, 'Polo Oversize Lila', 'Polos', 39.9, 4.5, ['Lila', 'Gris claro'], 'Polo holgado de manga caída para un estilo relajado.', ['Algodón grueso', 'Corte oversize', 'Hombro caído']),
  p(27, 'Camisa Denim Clásica', 'Camisas', 79.9, 4.6, ['Azul denim', 'Celeste'], 'Camisa de mezclilla ligera con botones a presión.', ['Denim ligero', 'Botones a presión', 'Dos bolsillos de pecho'], ['S']),
  p(28, 'Camisa a Cuadros Franela', 'Camisas', 69.9, 4.4, ['Rojo', 'Verde botella'], 'Camisa de franela abrigadora, ideal para días frescos.', ['Franela de algodón', 'Corte regular', 'Puños con botón']),
  p(29, 'Pantalón Cargo Utilitario', 'Pantalones', 99.9, 4.5, ['Caqui', 'Negro', 'Verde oliva'], 'Pantalón con bolsillos laterales y tela resistente.', ['Seis bolsillos', 'Tela de algodón resistente', 'Basta con elástico'], ['XL']),
  p(30, 'Jogger Deportivo', 'Pantalones', 59.9, 4.3, ['Gris oscuro', 'Azul marino'], 'Pantalón deportivo con puño elástico y cordón.', ['Tela de buzo suave', 'Cintura elástica con cordón', 'Bolsillos con cierre']),
  p(31, 'Pantalón Palazzo Fluido', 'Pantalones', 89.9, 4.6, ['Terracota', 'Negro', 'Crema'], 'Pantalón ancho de tela fluida que cae con movimiento.', ['Viscosa fresca', 'Pierna ancha', 'Cintura alta'], ['S']),
  p(32, 'Vestido Midi Floral', 'Vestidos', 119.9, 4.7, ['Azul marino', 'Rojo burdeos'], 'Vestido midi con estampado de flores pequeñas sobre fondo oscuro.', ['Tela ligera con forro', 'Largo a media pierna', 'Mangas cortas abullonadas']),
  p(33, 'Vestido Camisero', 'Vestidos', 109.9, 4.5, ['Celeste', 'Beige'], 'Vestido con botones al frente y cinturón de la misma tela.', ['Algodón', 'Botones al frente', 'Cinturón desmontable'], ['XL']),
  p(34, 'Vestido Tejido de Punto', 'Vestidos', 129.9, 4.6, ['Marrón camel', 'Gris'], 'Vestido de punto acanalado, abrigador y ajustado al cuerpo.', ['Punto acanalado', 'Cuello redondo', 'Manga larga']),
  p(35, 'Casaca Denim Oversize', 'Casacas', 139.9, 4.7, ['Azul medio', 'Negro'], 'Casaca de mezclilla holgada con botones metálicos.', ['Denim grueso', 'Corte oversize', 'Cuatro bolsillos']),
  p(36, 'Casaca Rompevientos', 'Casacas', 119.9, 4.4, ['Amarillo mostaza', 'Azul marino'], 'Casaca liviana que protege del viento y la garúa.', ['Repele el agua', 'Capucha guardable', 'Se dobla en su bolsillo'], ['S']),
  p(37, 'Abrigo Paño Largo', 'Abrigos', 229.9, 4.8, ['Gris oscuro', 'Marrón camel'], 'Abrigo largo de paño con solapas y botones al frente.', ['Paño con lana', 'Largo a la rodilla', 'Forro interior'], ['XL']),
  p(38, 'Parka Acolchada', 'Abrigos', 249.9, 4.7, ['Verde oliva', 'Negro'], 'Parka abrigadora con capucha y relleno térmico.', ['Relleno térmico', 'Capucha con borde', 'Cierre y botones']),
  p(39, 'Polera Básica Sin Capucha', 'Poleras', 69.9, 4.5, ['Turquesa', 'Gris claro', 'Negro'], 'Polera de algodón frisado, suave por dentro.', ['Algodón frisado', 'Cuello redondo', 'Puños acanalados']),
  p(40, 'Polera Medio Cierre', 'Poleras', 84.9, 4.4, ['Azul marino', 'Rojo burdeos'], 'Polera con cuello alto y medio cierre al frente.', ['Tela polar', 'Medio cierre', 'Cuello alto'], ['L']),
  p(41, 'Chompa Trenzada', 'Chompas', 119.9, 4.8, ['Crema', 'Verde botella'], 'Chompa de punto trenzado, tejida en hilo grueso.', ['Punto trenzado', 'Hilo de alpaca y acrílico', 'Cuello redondo']),
  p(42, 'Cárdigan de Botones', 'Chompas', 99.9, 4.5, ['Coral', 'Gris'], 'Chompa abierta con botones, fácil de poner y quitar.', ['Punto fino', 'Botones grandes', 'Dos bolsillos'], ['S']),
  p(43, 'Falda Midi Satinada', 'Faldas', 89.9, 4.6, ['Verde oliva', 'Negro', 'Rosa pastel'], 'Falda midi de satén con caída suave.', ['Satén', 'Cintura elástica', 'Largo a media pierna']),
  p(44, 'Falda Corta de Pana', 'Faldas', 69.9, 4.3, ['Marrón', 'Azul marino'], 'Falda corta de pana con botones al frente.', ['Pana suave', 'Botones al frente', 'Línea A'], ['XL']),
  p(45, 'Short de Lino', 'Shorts', 59.9, 4.4, ['Beige', 'Blanco'], 'Short fresco de lino con cintura elástica.', ['Lino y algodón', 'Cintura elástica', 'Bolsillos laterales']),
  p(46, 'Short Cargo', 'Shorts', 64.9, 4.3, ['Caqui', 'Negro'], 'Short con bolsillos laterales y tela resistente.', ['Algodón resistente', 'Bolsillos cargo', 'Largo a la rodilla'], ['S']),
  p(47, 'Gorra Visera Plana', 'Accesorios', 44.9, 4.5, ['Negro', 'Rojo'], 'Gorra con visera plana y cierre ajustable.', ['Tela de algodón', 'Cierre ajustable', 'Visera plana']),
  p(48, 'Bufanda Ligera', 'Accesorios', 39.9, 4.6, ['Celeste', 'Terracota'], 'Bufanda delgada para media estación.', ['Tela ligera', 'Bordes con flecos', '180 cm de largo']),
];
