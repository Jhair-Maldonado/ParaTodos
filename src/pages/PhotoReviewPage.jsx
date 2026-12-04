import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import { allProducts } from '../data/products';
import { PHOTO_CANDIDATES, photoUrl } from '../data/photoCandidates';
import { PRODUCT_PHOTOS, readReviewPicks, saveReviewPicks } from '../data/productPhotos';
import { colorInfo } from '../data/colorInfo';

// Página para el equipo: comparar cada foto candidata con el color exacto de la prenda
// y elegir solo las que coinciden. La selección se ve de inmediato en la tienda
// (en este navegador) y se copia para dejarla fija en el código.
const PhotoReviewPage = () => {
  const [picks, setPicks] = useState(() => ({ ...PRODUCT_PHOTOS, ...readReviewPicks() }));
  const [copied, setCopied] = useState(false);

  const choose = (id, idx) => {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    saveReviewPicks(next);
    setCopied(false);
  };

  const copy = async () => {
    const text = JSON.stringify(picks);
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { window.prompt('Copia este texto:', text); }
  };

  const reviewable = allProducts.filter((p) => PHOTO_CANDIDATES[p.id]);
  const decided = reviewable.filter((p) => picks[p.id] !== undefined).length;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-4xl font-extrabold text-text mb-2">Revisión de fotos reales</h1>
      <p className="text-lg text-textMuted max-w-3xl mb-2">
        Para el equipo. Compara cada foto con la muestra del color exacto. Elige una foto solo si el tono coincide; si ninguna coincide, marca «Sin foto». Mírala con luz normal y el brillo de pantalla al medio.
      </p>
      <p className="text-lg text-text mb-6">
        Revisadas: <strong>{decided} de {reviewable.length}</strong>. Lo que elijas se ve en el detalle de cada prenda en este navegador.
      </p>
      <button onClick={copy} className="mb-8 min-h-[52px] px-6 rounded-xl bg-primary text-onPrimary font-bold flex items-center gap-2">
        {copied ? <Check className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}
        {copied ? 'Selección copiada' : 'Copiar selección para enviarla'}
      </button>

      <ul className="space-y-6">
        {reviewable.map((p) => {
          const cands = PHOTO_CANDIDATES[p.id] || [];
          const hex = colorInfo(p.colorText).hex;
          return (
            <li key={p.id} className="rounded-2xl border-2 border-border bg-surface p-4">
              <fieldset>
                <legend className="text-xl font-bold text-text mb-3">
                  {p.id}. {p.name}: <span className="font-extrabold">{p.colorText}</span>
                </legend>
                <div className="flex flex-wrap gap-4 items-start">
                  <div className="w-40">
                    <div className="w-40 h-40 rounded-xl border-2 border-borderStrong" style={{ background: hex }} aria-hidden="true" />
                    <p className="mt-1 text-sm text-textMuted">Color exacto ({hex})</p>
                  </div>
                  {cands.map((c, i) => (
                    <label key={c.id} className={`w-48 cursor-pointer rounded-xl border-4 p-1 focus-within:outline focus-within:outline-[3px] focus-within:outline-primary ${picks[p.id] === i ? 'border-primary' : 'border-transparent'}`}>
                      <input type="radio" name={`p${p.id}`} checked={picks[p.id] === i} onChange={() => choose(p.id, i)} className="sr-only" />
                      <img src={photoUrl(c.id, 400)} alt={c.alt} loading="lazy" className="w-full h-44 object-cover rounded-lg bg-background" />
                      <span className="block mt-1 text-sm font-semibold text-text">Foto {String.fromCharCode(65 + i)} · {c.author}</span>
                    </label>
                  ))}
                  <label className={`w-40 h-44 cursor-pointer rounded-xl border-4 flex items-center justify-center text-center font-bold focus-within:outline focus-within:outline-[3px] focus-within:outline-primary ${picks[p.id] === null ? 'border-primary bg-primary/10' : 'border-border'}`}>
                    <input type="radio" name={`p${p.id}`} checked={picks[p.id] === null} onChange={() => choose(p.id, null)} className="sr-only" />
                    Sin foto
                  </label>
                </div>
                <Link to={`/product/${p.id}`} className="inline-block mt-3 text-primary font-bold underline underline-offset-4">Ver la prenda</Link>
              </fieldset>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PhotoReviewPage;
