import { useMemo, useState } from 'react';
import { Camera, Image as ImageIcon, RefreshCw } from 'lucide-react';
import Garment from './Garment';
import SpinViewer from './SpinViewer';
import useAccessibilityStore from '../../store/accessibilityStore';
import { photoFor, PHOTO_SOURCE } from '../../data/productPhotos';
import { spinFor } from '../../data/spin360';

const PREF_KEY = 'paratodos-vista-prenda-v3';
const readPref = () => {
  try { return localStorage.getItem(PREF_KEY) || 'giro'; } catch { return 'giro'; }
};

// Visor de la prenda en el detalle. Orden de preferencia:
// 1) Giro de 360° con fotos reales del equipo, 2) foto real de un solo ángulo, 3) dibujo con el color exacto.
const ProductViewer = ({ product, colorName }) => {
  const { reducedMotion } = useAccessibilityStore();
  const [pref, setPref] = useState(readPref);
  const [photoFailed, setPhotoFailed] = useState(null);

  const frames = useMemo(() => spinFor(product.id, colorName), [product.id, colorName]);
  const photo = photoFor(product.id, colorName);
  const hasPhoto = !!photo && photoFailed !== photo;
  const available = ['giro', 'foto', 'dibujo'].filter((m) => (m === 'giro' ? !!frames : m === 'foto' ? hasPhoto : true));
  const mode = available.includes(pref) ? pref : available[0];

  const choose = (m) => {
    setPref(m);
    try { localStorage.setItem(PREF_KEY, m); } catch { /* sin almacenamiento */ }
  };

  const btn = 'min-h-[48px] px-4 rounded-xl border-2 border-borderStrong bg-surface font-bold flex items-center gap-2 hover:border-primary';
  const on = 'border-primary bg-primary/10';
  const LABELS = {
    giro: [RefreshCw, 'Giro 360°'],
    foto: [Camera, 'Foto'],
    dibujo: [ImageIcon, 'Dibujo'],
  };

  return (
    <div>
      {mode === 'giro' ? (
        <SpinViewer frames={frames} label={product.name} colorName={colorName} reducedMotion={reducedMotion} />
      ) : (
        <div className="relative w-full aspect-[4/5] rounded-3xl bg-surface border-2 border-border overflow-hidden">
          <span className="tag absolute top-5 left-5 text-lg z-10" aria-hidden="true">{colorName}</span>
          {mode === 'foto' ? (
            <img
              src={photo}
              alt={`Foto real de ${product.name.toLowerCase()} en color ${colorName.toLowerCase()}`}
              onError={() => setPhotoFailed(photo)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 p-10">
              <Garment product={product} colorName={colorName} className="w-full h-full" />
            </div>
          )}
        </div>
      )}

      {available.length > 1 && (
        <div role="group" aria-label="Tipo de vista" className="mt-3 flex flex-wrap gap-2">
          {available.map((m) => {
            const [Icon, text] = LABELS[m];
            return (
              <button key={m} onClick={() => choose(m)} aria-pressed={mode === m} className={`${btn} ${mode === m ? on : ''}`}>
                <Icon className="w-5 h-5" aria-hidden="true" /> {text}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'foto' && (
        <p className="mt-3 text-textMuted">
          Foto de referencia de una prenda real en este color. El tono puede variar con la luz y tu pantalla; el nombre del color es el exacto.
          {' '}Foto: <a href={PHOTO_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">{PHOTO_SOURCE.name}</a>.
        </p>
      )}
      {mode === 'giro' && (
        <p className="mt-3 text-textMuted">Fotos reales de esta prenda tomadas alrededor de ella. El tono puede variar con la luz y tu pantalla; el nombre del color es el exacto.</p>
      )}
      {!frames && (
        <p className="mt-2 text-textMuted">Aún no tenemos el giro de 360° de esta prenda en este color.</p>
      )}
    </div>
  );
};

export default ProductViewer;
