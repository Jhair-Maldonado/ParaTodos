import { colorInfo, isLight } from '../../data/colorInfo';

// Ilustraciones planas de cada tipo de prenda, pintadas con el color elegido.
// Reemplazan a los bloques de color del prototipo anterior: la forma comunica
// el tipo de prenda y el color se ve sobre una silueta reconocible.
const SHAPES = {
  camisa: {
    body: 'M70 30 L100 40 L130 30 L170 52 L184 108 L160 116 L152 84 L152 200 L48 200 L48 84 L40 116 L16 108 L30 52 Z',
    details: ['M100 40 L100 200', 'M84 34 L100 56 L116 34', 'M48 84 L48 116', 'M152 84 L152 116'],
    dots: [[100, 80], [100, 110], [100, 140], [100, 170]],
  },
  polo: {
    body: 'M72 30 Q100 50 128 30 L170 50 L186 92 L158 102 L150 82 L150 200 L50 200 L50 82 L42 102 L14 92 L30 50 Z',
    details: ['M72 30 Q100 50 128 30'],
  },
  polera: {
    body: 'M66 44 Q66 10 100 10 Q134 10 134 44 L172 58 L188 176 L162 180 L152 96 L152 200 L48 200 L48 96 L38 180 L12 176 L28 58 Z',
    details: ['M74 46 Q100 70 126 46', 'M70 150 L130 150 L124 186 L76 186 Z', 'M92 60 L90 92', 'M108 60 L110 92'],
  },
  chompa: {
    body: 'M80 22 L120 22 L122 40 L170 54 L188 178 L162 182 L152 96 L152 200 L48 200 L48 96 L38 182 L12 178 L30 54 L78 40 Z',
    details: ['M80 30 L120 30', 'M48 188 L152 188', 'M14 168 L40 172', 'M160 172 L186 168'],
  },
  casaca: {
    body: 'M74 30 L100 42 L126 30 L170 52 L188 178 L162 182 L152 96 L152 196 L48 196 L48 96 L38 182 L12 178 L30 52 Z',
    details: ['M100 42 L100 196', 'M74 30 L88 22 L112 22 L126 30', 'M60 130 L80 130', 'M120 130 L140 130', 'M48 186 L152 186'],
  },
  abrigo: {
    body: 'M72 22 L100 36 L128 22 L168 44 L184 160 L160 164 L152 90 L156 214 L44 214 L48 90 L40 164 L16 160 L32 44 Z',
    details: ['M72 22 L92 80 L100 36', 'M128 22 L108 80 L100 36', 'M100 80 L100 214', 'M52 150 L78 150', 'M122 150 L148 150'],
    dots: [[112, 100], [112, 130], [112, 160]],
  },
  pantalon: {
    body: 'M56 16 L144 16 L156 214 L112 214 L100 76 L88 214 L44 214 Z',
    details: ['M56 34 L144 34', 'M100 34 L100 76', 'M64 44 Q76 56 84 44', 'M116 44 Q124 56 136 44'],
  },
  shorts: {
    body: 'M48 40 L152 40 L166 150 L112 156 L100 100 L88 156 L34 150 Z',
    details: ['M48 58 L152 58', 'M100 58 L100 100'],
  },
  vestido: {
    body: 'M78 16 L88 16 Q100 36 112 16 L122 16 L128 70 L120 92 L170 214 L30 214 L80 92 L72 70 Z',
    details: ['M74 92 L126 92', 'M100 92 L96 214', 'M100 92 L136 214', 'M100 92 L64 214'],
  },
  falda: {
    body: 'M62 40 L138 40 L176 196 L24 196 Z',
    details: ['M62 58 L138 58', 'M86 58 L70 196', 'M100 58 L100 196', 'M114 58 L130 196', 'M74 58 L46 196', 'M126 58 L154 196'],
  },
  gorra: {
    body: 'M36 130 Q36 50 100 50 Q164 50 164 130 Z M30 130 L196 130 Q196 152 150 152 L30 150 Z',
    details: ['M100 50 L100 130', 'M66 60 Q76 96 72 130', 'M134 60 Q124 96 128 130'],
    dots: [[100, 50]],
  },
  bufanda: {
    body: 'M40 40 Q100 70 160 40 L170 70 Q100 104 30 70 Z M120 84 L148 80 L160 200 L128 204 Z',
    details: ['M128 196 L128 214', 'M138 196 L138 214', 'M148 196 L148 214', 'M158 196 L158 214'],
  },
};

const BY_CATEGORY = {
  Camisas: 'camisa', Polos: 'polo', Poleras: 'polera', Chompas: 'chompa', Casacas: 'casaca',
  Abrigos: 'abrigo', Pantalones: 'pantalon', Shorts: 'shorts', Vestidos: 'vestido', Faldas: 'falda',
};

const shapeFor = (product) => {
  if (product.category === 'Accesorios') return /gorra/i.test(product.name) ? 'gorra' : 'bufanda';
  if (/camiseta/i.test(product.name)) return 'polo';
  if (/chaqueta/i.test(product.name)) return 'casaca';
  return BY_CATEGORY[product.category] || 'polo';
};

const Garment = ({ product, colorName, className = '' }) => {
  const info = colorInfo(colorName || product.colorText);
  const shape = SHAPES[shapeFor(product)];
  const light = isLight(info.hex);
  const line = light ? 'rgba(21,32,59,0.55)' : 'rgba(255,255,255,0.45)';
  const outline = light ? '#15203b' : 'rgba(21,32,59,0.9)';
  const id = `stripe-${product.id}`;

  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden="true" focusable="false">
      {info.stripe && (
        <defs>
          <pattern id={id} width="200" height="20" patternUnits="userSpaceOnUse">
            <rect width="200" height="20" fill={info.hex} />
            <rect width="200" height="10" fill={info.stripe} />
          </pattern>
        </defs>
      )}
      <path d={shape.body} fill={info.stripe ? `url(#${id})` : info.hex} stroke={outline} strokeWidth="3" strokeLinejoin="round" fillRule="nonzero" />
      {shape.details.map((d) => (
        <path key={d} d={d} fill="none" stroke={line} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {(shape.dots || []).map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill={line} />
      ))}
    </svg>
  );
};

export default Garment;
