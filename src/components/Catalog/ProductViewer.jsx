import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Box, Image as ImageIcon } from 'lucide-react';
import Garment from './Garment';
import useAccessibilityStore from '../../store/accessibilityStore';

// three.js pesa ~150 KB comprimido: solo se descarga al abrir el detalle de una prenda
const Garment3D = lazy(() => import('./Garment3D'));

const PREF_KEY = 'paratodos-vista-prenda';
const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
};

const readPref = () => {
  try { return localStorage.getItem(PREF_KEY) || '3d'; } catch { return '3d'; }
};

// Visor de la prenda en el detalle: vista 3D girable (por defecto) o ilustración plana.
const ProductViewer = ({ product, colorName }) => {
  const { reducedMotion } = useAccessibilityStore();
  const [webgl] = useState(hasWebGL);
  const [mode, setMode] = useState(readPref);
  const [ready, setReady] = useState(false);
  const api = useRef(null);
  const show3d = webgl && mode === '3d';
  const onReady = useCallback(() => setReady(true), []);

  const choose = (m) => {
    setMode(m);
    setReady(false);
    try { localStorage.setItem(PREF_KEY, m); } catch { /* sin almacenamiento */ }
  };

  const onKeyDown = (e) => {
    if (!api.current) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); api.current.rotateBy(-Math.PI / 6); }
    if (e.key === 'ArrowRight') { e.preventDefault(); api.current.rotateBy(Math.PI / 6); }
    if (e.key === 'Home') { e.preventDefault(); api.current.front(); }
    if (e.key === 'End') { e.preventDefault(); api.current.back(); }
  };

  const btn = 'min-h-[48px] px-4 rounded-xl border-2 border-borderStrong bg-surface font-bold flex items-center gap-2 hover:border-primary';

  return (
    <div>
      <div
        className="relative w-full aspect-[4/5] rounded-3xl bg-surface border-2 border-border overflow-hidden"
        {...(show3d ? {
          tabIndex: 0,
          role: 'group',
          'aria-roledescription': 'vista 3D',
          'aria-label': `${product.name} en ${colorName}, vista 3D. Usa las flechas izquierda y derecha para girarla.`,
          onKeyDown,
        } : {})}
      >
        <span className="tag absolute top-5 left-5 text-lg z-10" aria-hidden="true">{colorName}</span>
        {show3d ? (
          <Suspense fallback={<div className="absolute inset-0 p-10"><Garment product={product} colorName={colorName} className="w-full h-full" /></div>}>
            <div className="absolute inset-0">
              <Garment3D product={product} colorName={colorName} reducedMotion={reducedMotion} onReady={onReady} apiRef={api} />
            </div>
            {ready && (
              <p className="absolute bottom-3 inset-x-0 text-center text-sm font-semibold text-textMuted pointer-events-none" aria-hidden="true">
                Arrastra para girar
              </p>
            )}
          </Suspense>
        ) : (
          <div className="absolute inset-0 p-10">
            <Garment product={product} colorName={colorName} className="w-full h-full" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {webgl && (
          <div role="group" aria-label="Tipo de vista" className="flex gap-2">
            <button onClick={() => choose('3d')} aria-pressed={show3d} className={`${btn} ${show3d ? 'border-primary bg-primary/10' : ''}`}>
              <Box className="w-5 h-5" aria-hidden="true" /> 3D
            </button>
            <button onClick={() => choose('2d')} aria-pressed={!show3d} className={`${btn} ${!show3d ? 'border-primary bg-primary/10' : ''}`}>
              <ImageIcon className="w-5 h-5" aria-hidden="true" /> Plana
            </button>
          </div>
        )}
        {show3d && (
          <div role="group" aria-label="Girar la prenda" className="flex gap-2">
            <button onClick={() => api.current?.rotateBy(-Math.PI / 4)} className={btn} aria-label="Girar a la izquierda">
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>
            <button onClick={() => api.current?.rotateBy(Math.PI / 4)} className={btn} aria-label="Girar a la derecha">
              <RotateCw className="w-5 h-5" aria-hidden="true" />
            </button>
            <button onClick={() => api.current?.front()} className={btn}>Frente</button>
            <button onClick={() => api.current?.back()} className={btn}>Espalda</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductViewer;
