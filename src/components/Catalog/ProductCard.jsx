import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';

// Tarjeta de prenda. Una sola acción: abrir el detalle para elegir color y talla.
// La etiqueta colgante muestra el color con palabras, sobre la ilustración.
const ProductCard = ({ product, headingLevel = 3 }) => {
  const Heading = `h${headingLevel}`;
  const otherColors = (product.colors || []).filter((c) => c.name !== product.colorText).map((c) => c.name);
  const available = (product.sizes || []).filter((s) => s.available !== false).map((s) => s.name);
  const soldOut = (product.sizes || []).filter((s) => s.available === false).map((s) => s.name);

  return (
    <article className="group relative w-full bg-surface rounded-2xl border-2 border-border hover:border-primary focus-within:border-primary transition-colors flex flex-col overflow-hidden">
      <div className="relative bg-background px-6 pt-10 pb-4" aria-hidden="true">
        <span className="tag absolute top-3 left-3 text-sm">{product.colorText}</span>
        <ProductImage product={product} className="w-full h-48 transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none" />
      </div>

      <div className="p-5 flex flex-col flex-1">
        <Heading className="text-xl font-bold text-text mb-2 leading-snug">
          <Link to={`/product/${product.id}`} className="after:absolute after:inset-0 focus:outline-none">
            {product.name}
          </Link>
        </Heading>

        <dl className="text-base text-textMuted space-y-1 mb-4">
          <div>
            <dt className="inline font-semibold text-text">Color: </dt>
            <dd className="inline">{product.colorText}{otherColors.length > 0 && <>; también en {otherColors.join(', ')}</>}</dd>
          </div>
          {available.length > 0 && (
            <div>
              <dt className="inline font-semibold text-text">Tallas: </dt>
              <dd className="inline">
                {available.join(', ')}
                {soldOut.length > 0 && <> (<span className="line-through">{soldOut.join(', ')}</span> agotada{soldOut.length > 1 ? 's' : ''})</>}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-auto flex items-end justify-between pt-4 border-t-2 border-border">
          <p className="text-2xl font-extrabold text-text">
            <span className="sr-only">Precio: </span>S/ {product.price.toFixed(2)}
          </p>
          {product.rating && (
            <p className="flex items-center gap-1 font-bold text-text">
              <Star className="w-5 h-5 fill-current" aria-hidden="true" />
              {product.rating} <span className="sr-only">de 5 estrellas</span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
