import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import AccessibleFilters from '../components/Search/AccessibleFilters';
import ProductList from '../components/Catalog/ProductList';
import { allProducts } from '../data/products';
import useAccessibilityStore from '../store/accessibilityStore';
import { familiesInCatalog } from '../utils/colors';
import { filterProducts } from '../utils/filterProducts';
import { DEFAULT_FILTERS, FILTER_PARAMS, PRICE_LIMITS, SIZES } from '../constants/catalog';
import { speak } from '../utils/speech';
import useAssistantStore from '../store/assistantStore';
import { reportUsabilityError } from '../store/evaluationStore';

const CatalogPage = () => {
  const { simplifiedMode, voiceFeedback } = useAccessibilityStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const viaVoice = searchParams.get('voz') === '1';
  const suggest = useAssistantStore((s) => s.suggest);
  // Los filtros viven en la URL: se pueden compartir, recargar y el asistente puede aplicarlos
  const values = {
    color: searchParams.get(FILTER_PARAMS.color) || DEFAULT_FILTERS.color,
    category: searchParams.get(FILTER_PARAMS.category) || DEFAULT_FILTERS.category,
    size: searchParams.get(FILTER_PARAMS.size) || DEFAULT_FILTERS.size,
    price: Number(searchParams.get(FILTER_PARAMS.price)) || DEFAULT_FILTERS.price,
    rating: Number(searchParams.get(FILTER_PARAMS.rating)) || DEFAULT_FILTERS.rating,
  };
  const setFilter = (id, v) => {
    const next = new URLSearchParams(searchParams);
    next.delete('voz');
    if (v === DEFAULT_FILTERS[id]) next.delete(FILTER_PARAMS[id]); else next.set(FILTER_PARAMS[id], v);
    setSearchParams(next);
  };

  // Opciones derivadas de los datos: antes la lista de categorías estaba fija
  // y dejaba fuera Poleras, Vestidos, Casacas, Polos, Faldas, Shorts y Chompas.
  const filters = useMemo(() => {
    const categories = [...new Set(allProducts.map((p) => p.category))].sort();
    return [
      {
        id: 'color', label: 'Color', title: 'Elegir color', hint: 'Se muestran todas las prendas que vienen en ese color, aunque no sea su color principal.',
        options: [{ value: 'Todos', label: 'Todos los colores', short: 'Todos' },
          ...familiesInCatalog(allProducts).map((f) => ({ value: f.id, label: f.id, swatch: f.swatch, count: f.count }))],
      },
      { id: 'category', label: 'Tipo', title: 'Elegir tipo de prenda',
        options: [{ value: 'Todas', label: 'Todas' }, ...categories.map((c) => ({ value: c, label: c }))] },
      { id: 'size', label: 'Talla', title: 'Elegir talla', grid: true, hint: 'Solo verás prendas con esa talla disponible.',
        options: SIZES.map((s) => ({ value: s, label: s })) },
      { id: 'price', label: 'Precio', title: 'Precio máximo',
        options: [{ value: 0, label: 'Cualquier precio', short: 'Todos' }, ...PRICE_LIMITS.map((v) => ({ value: v, label: `Hasta S/ ${v}` }))] },
      { id: 'rating', label: 'Calificación', title: 'Calificación mínima',
        options: [{ value: 0, label: 'Cualquiera', short: 'Todas' }, { value: 4, label: '4 estrellas o más', short: '4+' }, { value: 4.5, label: '4.5 estrellas o más', short: '4.5+' }] },
    ];
  }, []);

  const results = filterProducts(allProducts, values, search);

  const hasActive = !!search || Object.keys(DEFAULT_FILTERS).some((k) => values[k] !== DEFAULT_FILTERS[k]);
  const activeText = [
    values.category !== DEFAULT_FILTERS.category && values.category.toLowerCase(),
    values.color !== DEFAULT_FILTERS.color && `color ${values.color.toLowerCase()}`,
    values.size !== DEFAULT_FILTERS.size && `talla ${values.size}`,
    values.price !== DEFAULT_FILTERS.price && `hasta S/ ${values.price}`,
    values.rating !== DEFAULT_FILTERS.rating && `${values.rating} estrellas o más`,
  ].filter(Boolean).join(', ');
  const summary = `${results.length === 0 ? 'No encontramos prendas' : `${results.length} ${results.length === 1 ? 'prenda encontrada' : 'prendas encontradas'}`}${search ? ` para «${search}»` : ''}${activeText ? ` (${activeText})` : ''}`;

  // Retroalimentación auditiva: si la búsqueda se hizo por voz (o el usuario lo activó), se lee el resultado
  useEffect(() => {
    if (!viaVoice && !voiceFeedback) return;
    const first = results.slice(0, 3).map((p) => `${p.name}, color ${p.colorText}, ${p.price.toFixed(2)} soles`).join('. ');
    speak(`${summary}. ${first}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  // Ayuda proactiva: si no hay resultados, el asistente se ofrece sin que el usuario lo busque
  useEffect(() => {
    if (results.length === 0) reportUsabilityError();
    if (results.length === 0) suggest('No encontraste nada. Dime con tus palabras qué prenda buscas y te ayudo.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.length === 0]);

  const reset = () => setSearchParams({});

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-6">
        <h1 className="text-4xl font-extrabold text-text mb-2">Catálogo</h1>
        {!simplifiedMode && (
          <p className="text-lg text-textMuted max-w-3xl">
            Cada prenda indica su color por nombre. Usa los filtros para encontrar lo que necesitas.
          </p>
        )}
      </header>

      <AccessibleFilters
        filters={filters}
        values={values}
        onChange={setFilter}
        onReset={reset}
        hasActive={hasActive}
      />

      {/* Estado del sistema: siempre se informa qué se buscó y cuántos resultados hay */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <p role="status" aria-live="polite" className="text-lg font-bold text-text">{summary}</p>
        {search && (
          <button
            onClick={() => { const n = new URLSearchParams(searchParams); n.delete('search'); n.delete('voz'); setSearchParams(n); }}
            className="inline-flex items-center gap-1 min-h-[44px] px-4 rounded-full border-2 border-borderStrong font-bold hover:border-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" /> Quitar búsqueda «{search}»
          </button>
        )}
      </div>

      <ProductList products={results} clearFilters={reset} />
    </div>
  );
};

export default CatalogPage;
