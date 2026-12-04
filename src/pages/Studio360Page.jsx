import { useEffect, useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { allProducts } from '../data/products';
import { spinFor, spinKey } from '../data/spin360';
import SpinViewer from '../components/Catalog/SpinViewer';
import useAccessibilityStore from '../store/accessibilityStore';

const STEPS = [
  ['Prepara la prenda', 'Plánchala o estírala con la mano, abotónala y cuélgala de un gancho (o ponla en un maniquí). Así no sale arrugada ni sin forma.'],
  ['Fondo y luz', 'Cuélgala frente a una pared o sábana lisa y clara. Usa luz de día que no le dé de frente al sol, y apaga el flash: el flash cambia el tono.'],
  ['Fija el celular', 'Apoya el celular en algo firme (una silla, una pila de libros) a la altura del pecho de la prenda, a 1 metro. No lo muevas durante toda la toma.'],
  ['Gira la prenda, no el celular', 'Toma la foto 1 de frente. Gira el gancho un poco (una "hora" del reloj, 30°) y toma otra foto. Repite hasta completar la vuelta: 12 fotos. La foto 7 debe ser la espalda.'],
  ['Revisa aquí mismo', 'Elige abajo la prenda y el color, carga las 12 fotos y gíralas. Si el giro salta o la prenda se mueve de lugar, repite la toma.'],
  ['Envíanos las fotos', 'Pon las fotos en una carpeta con el nombre que te indica esta página (por ejemplo 2-rojo-burdeos) y súbela a la carpeta compartida del equipo.'],
];

// Página de trabajo del equipo: prueba un giro de 360° con fotos del celular antes de enviarlas.
// Las fotos no se suben a ningún lado: se ven solo en este dispositivo.
const Studio360Page = () => {
  const { reducedMotion } = useAccessibilityStore();
  const [productId, setProductId] = useState(allProducts[0].id);
  const product = allProducts.find((p) => p.id === Number(productId));
  const [colorName, setColorName] = useState(product.colors[0].name);
  const [files, setFiles] = useState([]);
  const [byName, setByName] = useState(false);
  const [reverse, setReverse] = useState(false);

  const color = product.colors.some((c) => c.name === colorName) ? colorName : product.colors[0].name;
  const folder = spinKey(product.id, color);
  const published = spinFor(product.id, color);

  const urls = useMemo(() => {
    const sorted = [...files].sort((a, b) => (byName ? a.name.localeCompare(b.name, 'es', { numeric: true }) : a.lastModified - b.lastModified));
    if (reverse) sorted.splice(1, sorted.length - 1, ...sorted.slice(1).reverse());
    return sorted.map((f) => URL.createObjectURL(f));
  }, [files, byName, reverse]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const n = files.length;
  const warn = n === 0 ? '' : n < 8
    ? `Con ${n} fotos el giro salta mucho. Recomendamos 12.`
    : n % 2 === 1 ? `Son ${n} fotos. Con un número par (12 o 24) la espalda cae justo en la mitad.` : '';

  const field = 'w-full min-h-[48px] px-3 rounded-xl border-2 border-borderStrong bg-surface text-text';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-text">Estudio de fotos 360°</h1>
      <p className="mt-2 text-lg text-textMuted max-w-3xl">
        Para el equipo: así se fotografía una prenda real para que en la tienda se pueda girar y ver su espalda.
        Las fotos que cargues aquí no salen de tu celular.
      </p>

      <section aria-labelledby="como" className="mt-8">
        <h2 id="como" className="text-2xl font-bold text-text mb-4">Cómo tomar las fotos</h2>
        <ol className="grid gap-3 md:grid-cols-2">
          {STEPS.map(([title, text], k) => (
            <li key={title} className="rounded-2xl border-2 border-border bg-surface p-4">
              <p className="font-bold text-text">{k + 1}. {title}</p>
              <p className="text-textMuted mt-1">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="probar" className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 id="probar" className="text-2xl font-bold text-text mb-4">Prueba tu giro</h2>
          <label htmlFor="st-prod" className="block font-semibold text-text mb-1">Prenda</label>
          <select id="st-prod" value={productId} onChange={(e) => { setProductId(e.target.value); setFiles([]); }} className={field}>
            {allProducts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          <label htmlFor="st-color" className="block font-semibold text-text mt-4 mb-1">Color</label>
          <select id="st-color" value={color} onChange={(e) => { setColorName(e.target.value); setFiles([]); }} className={field}>
            {product.colors.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>

          <p className="mt-4 text-text">
            Nombre de la carpeta: <strong className="font-mono text-lg">{folder}</strong>
          </p>
          <p className="text-textMuted">{published ? `Esta prenda ya tiene un giro publicado (${published.length} fotos). Si envías otro, lo reemplaza.` : 'Esta prenda en este color aún no tiene giro.'}</p>

          <label htmlFor="st-files" className="mt-5 min-h-[52px] px-5 rounded-xl bg-primary text-onPrimary font-bold inline-flex items-center gap-2 cursor-pointer focus-within:ring-4">
            <Upload className="w-5 h-5" aria-hidden="true" /> Elegir las fotos
            <input id="st-files" type="file" accept="image/*" multiple className="sr-only" onChange={(e) => setFiles([...e.target.files])} />
          </label>
          <p role="status" className="mt-2 font-semibold text-text">{n ? `${n} fotos cargadas.` : ''} {warn}</p>

          {n > 1 && (
            <fieldset className="mt-3">
              <legend className="font-semibold text-text">Orden de las fotos</legend>
              <label className="flex items-center gap-3 min-h-[44px]">
                <input type="checkbox" checked={byName} onChange={(e) => setByName(e.target.checked)} className="w-5 h-5" />
                Ordenar por nombre del archivo (si no, por la hora en que se tomaron)
              </label>
              <label className="flex items-center gap-3 min-h-[44px]">
                <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} className="w-5 h-5" />
                Invertir el sentido del giro (la foto 1 sigue siendo el frente)
              </label>
            </fieldset>
          )}
        </div>

        <div>
          {n > 0 ? (
            <SpinViewer frames={urls} label={product.name} colorName={color} reducedMotion={reducedMotion} />
          ) : published ? (
            <SpinViewer frames={published} label={product.name} colorName={color} reducedMotion={reducedMotion} />
          ) : (
            <div className="aspect-[4/5] rounded-3xl border-2 border-dashed border-borderStrong grid place-items-center p-8 text-center text-textMuted text-lg">
              Carga las fotos de la prenda para ver aquí cómo gira.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Studio360Page;
