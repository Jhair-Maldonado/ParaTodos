// Fotos reales candidatas, de Unsplash (licencia libre, uso con crédito al autor).
// Cada una debe revisarse a ojo en /revision-fotos: solo se publica si su tono
// coincide con el color principal de la prenda. Las elegidas pasan a productPhotos.js.
const c = (id, author, username, alt) => ({ id, author, username, alt });

export const PHOTO_CANDIDATES = {
  1: [c('1732605559386-bc59426d1b16', 'Neakasa', 'neakasa', 'Camisa azul colgada en un soporte de madera'),
      c('1770058428099-f2d64ab34006', 'Beatriz Cattel', 'bicattel', 'Joven con camisa celeste de cuello')],
  2: [c('1629195826522-71d6cbf730ab', 'Sincerely Media', 'sincerelymedia', 'Mujer con chaqueta granate en el campo'),
      c('1608113562252-b320e7628e17', 'Patrik Velich', 'patrikvelich', 'Hombre con chaqueta roja y jeans')],
  3: [c('1625622885449-eb5f44a84794', 'Keenan Beasley', 'keenanbeasley', 'Hombre con pantalón verde y camisa marrón')],
  4: [c('1776278792426-6e6861625b0b', 'Compagnons', 'sigmund', 'Camiseta amarilla en una prensa'),
      c('1611202645713-c2ecb5aeb365', 'Sonny Mauricio', 'northernstatemedia', 'Hombre con camiseta amarilla de cuello redondo')],
  5: [c('1521369909029-2afed882baee', 'Yang Deng', 'palon', 'Gorra gris sobre superficie blanca'),
      c('1578998987066-88847474960c', 'Nicolas J Leclercq', 'nicolasjleclercq', 'Gorra gris'),
      c('1556306535-0f09a537f0a3', 'Claudio Schwarz', 'purzlbaum', 'Gorra gris ajustada')],
  6: [c('1539533113208-f6df8cc8b543', 'Bundo Kim', 'bundo', 'Mujer con abrigo marrón frente a un muro gris'),
      c('1619603364904-c0498317e145', 'Taras Chernus', 'chernus_tr', 'Hombre con abrigo marrón y pantalón negro')],
  7: [c('1714143136372-ddaf8b606da7', 'TuanAnh Blue', 'blueeyeaa', 'Jeans azules sobre fondo blanco'),
      c('1637069585336-827b298fe84a', 'Claire Abdo', 'claireabdo', 'Pila de jeans doblados')],
  8: [c('1595026525047-dfa997df8a4a', 'engin akyurt', 'enginakyurt', 'Tejido blanco sobre superficie blanca'),
      c('1769602255318-e32ee7de9ea9', 'Jimmy Liu', 'jimmy__liu', 'Niña con bufanda junto a un río helado')],
  9: [c('1556821840-3a63f95609a7', 'Jannes Jacobs', 'jannesjacobs', 'Hombre con polera gris con capucha'),
      c('1564557287817-3785e38ec1f5', 'The Ian', 'theian20', 'Hombre con polera gris apoyado en una pared')],
  10: [c('1785927926283-f0a6093a52b6', 'McFollis', 'thisismcfollis', 'Mujer con vestido verde oliva'),
       c('1784460470008-49f363e19275', 'Godspower Abdulahi', 'geepee_lens', 'Mujer sonriente con vestido verde oliva')],
  11: [c('1610942385275-35c39d9af2cd', 'Brock Wegner', 'isthatbrock', 'Hombre con casaca negra y gorra negra')],
  12: [c('1581655353564-df123a1eb820', 'Haryo Setyadi', 'uyk', 'Polo blanco de cuello redondo'),
       c('1778671394516-8270eac13c42', 'Avtar Singh', 'avtar9w', 'Polo blanco en un gancho de madera')],
  13: [c('1642597611045-7bd6e09c4d2e', 'simas Mo', 'simasmo', 'Mujer con blusa a rayas y falda azul')],
  14: [c('1591195853828-11db59a44f6b', 'engin akyurt', 'enginakyurt', 'Shorts de denim azul sobre superficie blanca')],
  15: [c('1637928115738-8a4a7c59e376', 'Hanna Balan', 'fu_psi', 'Mujer con chompa de cuello alto color arena'),
       c('1686704814231-ef0474eea7f7', 'Dorothy Shi', 'dorothyshiphotography', 'Joven con chompa de cuello alto')],
  16: [c('1713881587420-113c1c43e28a', 'tian dayong', 'tonnnyj', 'Camisa blanca colgada en un tendedero')],
  18: [c('1551028719-00167b16eac5', 'Lea Øchel', 'lealea_leaa', 'Casaca negra de cuero con cierre sobre tela blanca'),
       c('1727515546577-f7d82a47b51d', 'Anna Evans', 'anevans', 'Casaca negra de cuero sobre una cama')],
  19: [c('1595777457583-95e059d581b8', 'R N', '1rfn', 'Mujer con vestido rojo sin mangas'),
       c('1612336307429-8a898d10e223', 'Süheyl Burak', 'suheylburak', 'Mujer con vestido rojo de manga larga')],
  20: [c('1735323694299-e23e3a49e71a', 'Luise and Nic', 'lui_and_nic', 'Hombre con polera blanca'),
       c('1632682582909-2b3a2581eef7', 'Chris Lynch', 'chris_lynch_', 'Hombre con polera blanca con capucha')],
  21: [c('1743356914615-66062f1850e6', 'Lolita Timoshek', 'yanlo', 'Mujer con casaca y falda de denim'),
       c('1667013356154-5dd6d8d1d5f0', '光术 山影', 'mrtiger', 'Mujer posando con falda de denim')],
  22: [c('1789110520388-ebea45c8bbbb', 'engin akyurt', 'enginakyurt', 'Shorts grises con zapatillas blancas'),
       c('1789110519949-9ffe39d6722b', 'engin akyurt', 'enginakyurt', 'Shorts grises de cintura elástica')],
  23: [c('1622925492626-53cf23019d99', 'Omid Ghobadi', 'omidghaf', 'Mujer con chompa rosada de punto'),
       c('1687275166296-7766371fd254', 'Ihor Rapita', 'rapitaihor', 'Mujer con chompa rosada')],
  24: [c('1789110853913-5bf5df25661e', 'engin akyurt', 'enginakyurt', 'Polo blanco a rayas con jeans azules'),
       c('1789110853382-0e9179793312', 'engin akyurt', 'enginakyurt', 'Persona con polo a rayas y jeans caminando')],
};

export const photoUrl = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
export const authorUrl = (username) => `https://unsplash.com/@${username}?utm_source=paratodos&utm_medium=referral`;
