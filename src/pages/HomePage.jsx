import { Link } from 'react-router-dom';
import { MessageCircle, Camera, Tags } from 'lucide-react';
import ProductCard from '../components/Catalog/ProductCard';
import ProductImage from '../components/Catalog/ProductImage';
import useAccessibilityStore from '../store/accessibilityStore';
import useAssistantStore from '../store/assistantStore';
import { allProducts } from '../data/products';
import { familiesInCatalog } from '../utils/colors';
import { colorInfo } from '../data/colorInfo';

const HERO = [
  { id: 2, color: 'Azul marino', className: 'col-start-1 row-start-1 -rotate-3' },
  { id: 10, color: 'Verde oliva', className: 'col-start-2 row-start-1 translate-y-8 rotate-2' },
  { id: 4, color: 'Amarillo mostaza', className: 'col-start-3 row-start-1 -rotate-1' },
];

const FAMILY_HEX = {
  Negro: '#1e1f24', Blanco: '#ffffff', Gris: '#8a8f96', Azul: '#2f5fc4', Rojo: '#c62828', Verde: '#5b6b2f',
  Amarillo: '#d9a21b', 'Marrón y beige': '#b98a55', 'Rosado y morado': '#f2b8c6', Naranja: '#f0806a',
};

const HomePage = () => {
  const { simplifiedMode } = useAccessibilityStore();
  const openAssistant = useAssistantStore((s) => s.open);
  const featured = [allProducts[0], allProducts[6], allProducts[18], allProducts[12]];
  const families = familiesInCatalog(allProducts);

  return (
    <div>
      {/* Portada: la promesa de la marca dicha con la propia etiqueta */}
      <section className="bg-surface border-b-2 border-border overflow-hidden">
        <div className="container mx-auto px-4 py-14 md:py-20 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div className="max-w-xl">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-text leading-[1.05] mb-6">
              Cada color, con su nombre.
            </h1>
            <p className="text-xl text-textMuted leading-relaxed mb-8">
              Compra ropa sin adivinar colores. Cada prenda dice su color con palabras, te explica cómo es y con qué combina. Y si lo prefieres, pídela con tu voz.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/catalog" className="min-h-[56px] inline-flex items-center px-7 rounded-xl bg-primary text-onPrimary font-bold text-lg hover:bg-primaryHover">
                Ver catálogo
              </Link>
              <button onClick={() => openAssistant()} className="min-h-[56px] inline-flex items-center gap-2 px-6 rounded-xl border-2 border-borderStrong text-text font-bold text-lg hover:border-primary">
                <MessageCircle className="w-5 h-5" aria-hidden="true" /> Pedir con mi voz
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pb-8" aria-hidden="true">
            {HERO.map((h) => {
              const p = allProducts.find((x) => x.id === h.id);
              return (
                <div key={h.id} className={`relative bg-background rounded-2xl border-2 border-border p-2 sm:p-4 pt-12 sm:pt-12 ${h.className} motion-reduce:transform-none`}>
                  <span className="tag absolute top-3 left-1 sm:left-2 text-xs sm:text-sm max-w-[calc(100%-0.25rem)]">{h.color}</span>
                  <ProductImage product={p} colorName={h.color} className="w-full h-32 md:h-44" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comprar por color: las etiquetas son los propios enlaces */}
      <section aria-labelledby="por-color" className="container mx-auto px-4 py-14">
        <h2 id="por-color" className="text-3xl font-extrabold text-text mb-2">Compra por color</h2>
        {!simplifiedMode && <p className="text-lg text-textMuted mb-6">Elige un color por su nombre. Verás todas las prendas que vienen en ese color.</p>}
        <ul className="flex flex-wrap gap-3">
          {families.map((f) => (
            <li key={f.id}>
              <Link to={`/catalog?color=${encodeURIComponent(f.id)}`} className="tag tag-light text-lg min-h-[52px] pr-5 hover:border-primary hover:bg-primary/10">
                <span className="w-5 h-5 rounded-full border-2 border-borderStrong" style={{ background: FAMILY_HEX[f.id] || colorInfo(f.id).hex }} aria-hidden="true" />
                {f.id} <span className="font-normal text-textMuted">({f.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Tres maneras de comprar sin ayuda: no es una secuencia, por eso no va numerado */}
      {!simplifiedMode && (
        <section aria-labelledby="como" className="bg-surface border-y-2 border-border">
          <div className="container mx-auto px-4 py-14 grid lg:grid-cols-[1fr_2fr] gap-10">
            <div>
              <h2 id="como" className="text-3xl font-extrabold text-text mb-3">Compra sin pedir ayuda</h2>
              <p className="text-lg text-textMuted">Pensado con personas con daltonismo, baja visión o poca costumbre de comprar por internet.</p>
            </div>
            <ul className="divide-y-2 divide-border">
              <li className="py-5 first:pt-0 flex gap-4">
                <Tags className="w-8 h-8 text-primary shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-xl font-bold text-text mb-1">Colores con nombre</h3>
                  <p className="text-textMuted text-lg">Cada prenda lleva su etiqueta de color y una explicación: «azul muy oscuro, casi negro». Puedes filtrar por color.</p>
                </div>
              </li>
              <li className="py-5 flex gap-4">
                <MessageCircle className="w-8 h-8 text-primary shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-xl font-bold text-text mb-1">Un asistente que te escucha</h3>
                  <p className="text-textMuted text-lg">Dile «quiero un polo negro talla M». Busca, filtra, agrega al carrito y te responde en voz alta. Ábrelo con la tecla A.</p>
                </div>
              </li>
              <li className="py-5 last:pb-0 flex gap-4">
                <Camera className="w-8 h-8 text-primary shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="text-xl font-bold text-text mb-1">Tu cámara te dice el color</h3>
                  <p className="text-textMuted text-lg">Apunta a una prenda que ya tienes y escucha su color y qué combina con ella. <Link to="/color" className="text-primary font-bold underline underline-offset-4">Probar ahora</Link></p>
                </div>
              </li>
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="destacados" className="container mx-auto px-4 py-14">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
          <h2 id="destacados" className="text-3xl font-extrabold text-text">Destacados</h2>
          <Link to="/catalog" className="font-bold text-primary underline underline-offset-4">Ver todo el catálogo</Link>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((p) => (
            <li key={p.id} className="flex"><ProductCard product={p} /></li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default HomePage;
