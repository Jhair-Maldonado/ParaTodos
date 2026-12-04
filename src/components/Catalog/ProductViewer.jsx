import { Component, lazy, Suspense, useCallback, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Box, Image as ImageIcon, Camera } from 'lucide-react';
import Garment from './Garment';
import useAccessibilityStore from '../../store/accessibilityStore';
import { photoFor, photo3dFor, PHOTO_SOURCE } from '../../data/productPhotos';

// three.js pesa ~150 KB comprimido: solo se descarga al abrir el detalle de una prenda
const Garment3D = lazy(() => import('./Garment3D'));

const PREF_KEY = 'paratodos-vista-prenda-v2';

// Si el módulo 3D no carga (sin conexión, señal débil) o WebGL falla, se muestra la ilustración plana
class Fallback2D extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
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

// Visor de la prenda en el detalle: 3D girable (por defecto), hecho con la foto real si la variante tiene;
// si no, con la ilustración en el color exacto. También se puede ver la foto plana o el dibujo.
const ProductViewer = ({ product, colorName }) => {
  const { reducedMotion } = useAccessibilityStore();
  const [webgl] = useState(hasWebGL);
  const [mode, setMode] = useState(readPref);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const api = useRef(null);
  const photo = photoFor(product.id, colorName);
  const [photoFailed, setPhotoFailed] = useState(null);
  const [photo3dFailed, setPhoto3dFailed] = useState(null);
  const hasPhoto = !!photo && photoFailed !== photo;
  const p3d = photo3dFor(product.id, colorName);
  const photo3d = p3d && photo3dFailed !== p3d ? p3d : null;
  const showPhoto = hasPhoto && mode === 'foto';
  // Sin foto para este color, el modo "foto" cae en la vista 3D (o el dibujo si no hay 3D)
  const show3d = !showPhoto && webgl && !broken && mode !== '2d';
  const onReady = useCallback(() => setReady(true), []);
  const onPhotoError = useCallback(() => setPhoto3dFailed(p3d), [p3d]);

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
        {...(show3d && !showPhoto ? {
          tabIndex: 0,
          role: 'group',
          'aria-roledescription': 'vista 3D',
          'aria-label': `${product.name} en ${colorName}, vista 3D${photo3d ? ' hecha con una foto real' : ''}. Usa las flechas izquierda y derecha para girarla.`,
          onKeyDown,
        } : {})}
      >
        <span className="tag absolute top-5 left-5 text-lg z-10" aria-hidden="true">{colorName}</span>
        {showPhoto ? (
          <img
            src={photo}
            alt={`Foto real de ${product.name.toLowerCase()} en color ${colorName.toLowerCase()}`}
            onError={() => setPhotoFailed(photo)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : show3d ? (
          <Fallback2D fallback={<div className="absolute inset-0 p-10"><Garment product={product} colorName={colorName} className="w-full h-full" /></div>} onFail={() => setBroken(true)}>
          <Suspense fallback={<div className="absolute inset-0 p-10"><Garment product={product} colorName={colorName} className="w-full h-full" /></div>}>
            <div className="absolute inset-0">
              <Garment3D product={product} colorName={colorName} photo3d={photo3d} onPhotoError={onPhotoError} reducedMotion={reducedMotion} onReady={onReady} apiRef={api} />
            </div>
            {ready && (
              <p className="absolute bottom-3 inset-x-0 text-center text-sm font-semibold text-textMuted pointer-events-none" aria-hidden="true">
                Arrastra para girar
              </p>
            )}
          </Suspense>
          </Fallback2D>
        ) : (
          <div className="absolute inset-0 p-10">
            <Garment product={product} colorName={colorName} className="w-full h-full" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {(hasPhoto || (webgl && !broken)) && (
          <div role="group" aria-label="Tipo de vista" className="flex flex-wrap gap-2">
            {webgl && !broken && <button onClick={() => choose('3d')} aria-pressed={show3d} className={`${btn} ${show3d ? 'border-primary bg-primary/10' : ''}`}>
              <Box className="w-5 h-5" aria-hidden="true" /> 3D
            </button>}
            {hasPhoto && (
              <button onClick={() => choose('foto')} aria-pressed={showPhoto} className={`${btn} ${showPhoto ? 'border-primary bg-primary/10' : ''}`}>
                <Camera className="w-5 h-5" aria-hidden="true" /> Foto
              </button>
            )}
            <button onClick={() => choose('2d')} aria-pressed={!show3d && !showPhoto} className={`${btn} ${!show3d && !showPhoto ? 'border-primary bg-primary/10' : ''}`}>
              <ImageIcon className="w-5 h-5" aria-hidden="true" /> Dibujo
            </button>
          </div>
        )}
        {show3d && (
          <div role="group" aria-label="Girar la prenda" className="flex flex-wrap gap-2">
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
      {(showPhoto || (show3d && photo3d)) && (
        <p className="mt-3 text-textMuted">
          {show3d ? 'Prenda real en 3D, hecha con su foto.' : 'Foto de una prenda real en este color.'}
          {' '}El tono puede variar con la luz y tu pantalla; el nombre del color es el exacto.
          {' '}Foto: <a href={PHOTO_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">{PHOTO_SOURCE.name}</a>.
        </p>
      )}
      {!photo3d && mode !== '2d' && (
        <p className="mt-3 text-textMuted">Este color aún no tiene foto real; te mostramos la prenda con su color exacto.</p>
      )}
    </div>
  );
};

export default ProductViewer;
