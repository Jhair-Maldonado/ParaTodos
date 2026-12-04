import { colorInfo, isLight } from '../../data/colorInfo';
import { SHAPES, shapeFor } from '../../data/garmentShapes';

// Ilustración plana de cada tipo de prenda, pintada con el color elegido.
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
