import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingCart, AlertCircle, Volume2, Palette } from 'lucide-react';
import { allProducts } from '../data/products';
import useCartStore from '../store/cartStore';
import useAccessibilityStore from '../store/accessibilityStore';
import { speak, canSpeak } from '../utils/speech';
import useAssistantStore from '../store/assistantStore';
import Garment from '../components/Catalog/Garment';
import { colorInfo } from '../data/colorInfo';
import { productFamilies } from '../utils/colors';
import { reportUsabilityError } from '../store/evaluationStore';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { voiceFeedback } = useAccessibilityStore();

  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [error, setError] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    const found = allProducts.find((p) => p.id === parseInt(id, 10));
    if (found) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProduct(found);
      // Se preselecciona el primer color para ahorrarle un paso al usuario.
      if (found.colors && found.colors.length > 0) {
        setSelectedColor(found.colors[0]);
      }
    } else {
      navigate('/catalog');
    }
  }, [id, navigate]);

  // El error desaparece en cuanto el usuario elige una talla.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (selectedSize) setError('');
    if (addedSuccess) {
      const timer = setTimeout(() => setAddedSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [selectedSize, addedSuccess]);

  const { setContext, suggest } = useAssistantStore();

  // El asistente puede consultar y actuar sobre la prenda que se está viendo
  useEffect(() => {
    if (!product) return undefined;
    setContext({
      type: 'product', product, selectedColor, selectedSize,
      selectColor: setSelectedColor,
      selectSize: (name) => {
        const size = product.sizes.find((s) => s.name === name);
        if (size && size.available !== false) { setSelectedSize(size); return size; }
        return null;
      },
    });
    return () => setContext(null);
  }, [product, selectedColor, selectedSize, setContext]);

  if (!product) return null;

  const handleAddToCart = (size = selectedSize) => {
    if (!size) {
      setError('Selecciona una talla antes de agregar el producto al carrito.');
      suggest('¿No sabes qué talla elegir? Pregúntame qué tallas quedan.');
      reportUsabilityError();
      return false;
    }

    addItem({
      ...product,
      // El carrito guarda la variante elegida, no la del producto base.
      colorText: selectedColor.name,
      imageColor: selectedColor.class,
      selectedSize: size.name,
    });

    setAddedSuccess(true);
    if (voiceFeedback) speak(`Agregaste ${product.name}, color ${selectedColor.name}, talla ${size.name}, al carrito.`);
    return true;
  };

  const info = colorInfo(selectedColor?.name);
  // Prendas de otro tipo cuyo color combina con el elegido
  const matches = allProducts
    .filter((p) => p.category !== product.category && productFamilies(p).some((f) => info.goesWith.includes(f)))
    .slice(0, 3);

  // Descripción hablada: nombre, precio, color elegido y tallas disponibles/agotadas
  const readAloud = () => {
    const available = product.sizes.filter((s) => s.available !== false).map((s) => s.name).join(', ');
    const soldOut = product.sizes.filter((s) => s.available === false).map((s) => s.name).join(', ');
    speak(`${product.name}. Precio ${product.price.toFixed(2)} soles. Color seleccionado: ${selectedColor?.name}. ` +
      `Otros colores: ${product.colors.filter((c) => c.id !== selectedColor?.id).map((c) => c.name).join(', ') || 'ninguno'}. ` +
      `Tallas disponibles: ${available}.${soldOut ? ` Agotada: ${soldOut}.` : ''} ${product.description || ''}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb / Volver */}
      <nav className="mb-6" aria-label="Navegación secundaria">
        <Link 
          to="/catalog" 
          className="inline-flex items-center gap-2 text-textMuted hover:text-primary transition-colors rounded-lg px-2 py-1 -ml-2 font-medium"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          Volver al catálogo
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Columna Izquierda: Visual del Producto */}
        <section aria-label="Imagen de referencia del producto" className="lg:sticky lg:top-28 self-start">
          <div className="relative w-full aspect-[4/5] rounded-3xl bg-surface border-2 border-border flex items-center justify-center p-10">
            <span className="tag absolute top-5 left-5 text-lg" aria-hidden="true">{selectedColor?.name}</span>
            <Garment product={product} colorName={selectedColor?.name} className="w-full h-full" />
          </div>
        </section>

        {/* Columna Derecha: Detalles e Interacción */}
        <section aria-label="Detalles del producto" className="flex flex-col">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-text mb-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-3xl font-bold text-primary">
              <span className="sr-only">Precio: </span>S/ {product.price.toFixed(2)}
            </p>
            {canSpeak() && (
              <button
                type="button"
                onClick={readAloud}
                className="mt-4 inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-borderStrong font-bold text-text hover:border-primary"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" /> Escuchar descripción
              </button>
            )}
          </div>

          {/* Selección de Color */}
          {product.colors && product.colors.length > 0 && (
            <fieldset className="mb-8 border-none p-0 m-0">
              <legend className="text-lg font-bold text-text mb-3">
                Color seleccionado: <span className="font-normal text-textMuted">{selectedColor?.name}</span>
              </legend>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => {
                  const isSelected = selectedColor?.id === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-pressed={isSelected}
                      className={`relative flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                        isSelected 
                          ? 'border-primary bg-primary/10'
                          : 'border-borderStrong bg-surface hover:border-primary hover:bg-surfaceHover'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-full border-2 border-borderStrong" style={{ background: colorInfo(color.name).hex }} aria-hidden="true"></span>
                      <span className="font-bold text-text">
                        {color.name}
                      </span>
                      {/* El check evita depender solo del color para indicar la selección */}
                      {isSelected && (
                        <Check className="w-5 h-5 text-primary ml-1" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Sobre este color: descripción con palabras y combinaciones */}
          <section aria-labelledby="color-about" className="mb-8 rounded-2xl border-2 border-border bg-surface p-5">
            <h2 id="color-about" className="text-lg font-bold text-text mb-2 flex items-center gap-2">
              <Palette className="w-5 h-5" aria-hidden="true" /> Cómo es el {selectedColor?.name?.toLowerCase()}
            </h2>
            <p className="text-text text-lg leading-relaxed">{info.description}</p>
            <p className="text-textMuted mt-2"><span className="font-semibold text-text">Combina con:</span> {info.goesWith.join(', ').toLowerCase()}.</p>
          </section>

          {/* Selección de Talla */}
          {product.sizes && product.sizes.length > 0 && (
            <fieldset className="mb-8 border-none p-0 m-0">
              <legend className="text-lg font-bold text-text mb-3 flex items-center gap-2">
                Talla:
                {selectedSize && (
                  <span className="font-normal text-textMuted">Seleccionaste {selectedSize.name}</span>
                )}
              </legend>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize?.name === size.name;
                  const isAvailable = size.available !== false;
                  
                  return (
                    <button
                      key={size.name}
                      type="button"
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable}
                      aria-pressed={isSelected}
                      className={`min-w-[4rem] min-h-[56px] px-4 flex flex-col items-center justify-center rounded-xl border-2 font-bold text-lg transition-colors ${
                        !isAvailable
                          ? 'border-dashed border-borderStrong bg-background text-textMuted cursor-not-allowed'
                          : isSelected
                            ? 'border-primary bg-primary text-onPrimary shadow-md'
                            : 'border-borderStrong bg-surface text-text hover:border-primary hover:bg-surfaceHover'
                      }`}
                    >
                      <span className={!isAvailable ? 'line-through' : ''}>{size.name}</span>
                      {!isAvailable && <span className="text-xs font-semibold leading-none">Agotada</span>}
                      {isSelected && <span className="sr-only"> (seleccionada)</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Mensaje de error */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-error/10 border-l-4 border-error flex items-start gap-3" role="alert" aria-live="assertive">
              <AlertCircle className="w-6 h-6 text-error shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-error font-medium">{error}</p>
            </div>
          )}

          {/* Mensaje de éxito */}
          {addedSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-success/10 border-l-4 border-success flex items-start gap-3" role="status" aria-live="polite">
              <Check className="w-6 h-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-text font-bold">Agregaste {product.name} ({selectedColor?.name}, talla {selectedSize?.name}) al carrito.</p>
            </div>
          )}

          {/* Botón agregar al carrito */}
          <button
            onClick={() => handleAddToCart()}
            className={`w-full py-4 px-8 rounded-2xl font-bold text-xl flex items-center justify-center gap-3 transition-all mb-12 ${
              addedSuccess
                ? 'bg-success text-onPrimary shadow-md'
                : 'bg-primary text-onPrimary hover:bg-primaryHover shadow-premium'
            }`}
          >
            <ShoppingCart className="w-6 h-6" aria-hidden="true" />
            {addedSuccess ? 'Agregar otro' : 'Agregar al carrito'}
          </button>

          {/* Información del Producto */}
          <div className="bg-surface border border-border rounded-2xl p-6 md:p-8">
            <h2 className="text-2xl font-bold text-text mb-4 border-b border-border pb-4">
              Información del Producto
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-text mb-2">Descripción</h3>
                <p className="text-textMuted leading-relaxed">
                  {product.description || 'Una prenda diseñada pensando en tu comodidad y estilo, perfecta para el uso diario o para regalar.'}
                </p>
              </div>
              
              {product.features && product.features.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-text mb-3">Características principales</h3>
                  <ul className="space-y-2">
                    {product.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-textMuted">
                        <Check className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {matches.length > 0 && (
            <section aria-labelledby="combina" className="mt-8">
              <h2 id="combina" className="text-2xl font-bold text-text mb-4">Combina con tu {selectedColor?.name?.toLowerCase()}</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {matches.map((m) => (
                  <li key={m.id}>
                    <Link to={`/product/${m.id}`} className="flex sm:flex-col items-center gap-3 p-3 rounded-2xl border-2 border-border bg-surface hover:border-primary h-full">
                      <Garment product={m} className="w-20 h-20 sm:w-full sm:h-28 shrink-0" />
                      <span className="text-text font-bold leading-snug">{m.name}<span className="block font-normal text-textMuted">{m.colorText}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetailPage;
