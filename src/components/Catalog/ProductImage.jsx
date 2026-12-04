import { useState } from 'react';
import Garment from './Garment';
import { photoFor } from '../../data/productPhotos';

// Foto real de la prenda en ese color; si no hay foto (o no carga), la ilustración con el color exacto.
const ProductImage = ({ product, colorName, className = '' }) => {
  const color = colorName || product.colorText;
  const src = photoFor(product.id, color);
  const [failed, setFailed] = useState(null);
  if (!src || failed === src) return <Garment product={product} colorName={color} className={className} />;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(src)}
      className={`${className} object-cover rounded-2xl`}
    />
  );
};

export default ProductImage;
