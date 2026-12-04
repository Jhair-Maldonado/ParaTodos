import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, CameraOff, Volume2, ImageUp, Pause, Play } from 'lucide-react';
import { allProducts } from '../data/products';
import { nameColor, sampleRegion, FAMILY_MATCHES } from '../utils/colorNaming';
import { productFamilies } from '../utils/colors';
import { speak, canSpeak } from '../utils/speech';
import ProductImage from '../components/Catalog/ProductImage';

// Identificar color con la cámara.
// Pensado para personas con daltonismo: apuntan a una prenda que ya tienen y escuchan su color.
// No hay que tocar un punto preciso: se analiza siempre el centro de la imagen y el color
// se anuncia en voz alta cada vez que cambia. Todo se procesa en el dispositivo.
const ColorPage = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const lastSpoken = useRef({ name: '', at: 0 });
  const pending = useRef({ name: '', count: 0 });
  const [status, setStatus] = useState('idle'); // idle | starting | live | paused | denied | unsupported | photo
  const [color, setColor] = useState(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [photoUrl, setPhotoUrl] = useState(null);
  const supported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

  const announce = useCallback((c, force = false) => {
    const now = Date.now();
    if (!force && (c.name === lastSpoken.current.name || now - lastSpoken.current.at < 1500)) return;
    lastSpoken.current = { name: c.name, at: now };
    speak(c.confident ? c.name : `Parece ${c.name.toLowerCase()}. Acerca la prenda o busca más luz.`);
  }, []);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const start = async () => {
    if (!supported) { setStatus('unsupported'); return; }
    if (photoUrl) { URL.revokeObjectURL(photoUrl); setPhotoUrl(null); }
    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus('live');
      speak('Cámara lista. Apunta al centro de la prenda.');
    } catch {
      setStatus('denied');
    }
  };

  useEffect(() => stop, [stop]);

  // Muestra el centro del video cada 400 ms; el color se confirma tras dos lecturas iguales
  useEffect(() => {
    if (status !== 'live') return undefined;
    const id = setInterval(() => {
      const v = videoRef.current; const cv = canvasRef.current;
      if (!v || !cv || !v.videoWidth) return;
      cv.width = v.videoWidth; cv.height = v.videoHeight;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(v, 0, 0);
      const size = Math.round(Math.min(cv.width, cv.height) * 0.12);
      const c = nameColor(sampleRegion(ctx, Math.round(cv.width / 2 - size / 2), Math.round(cv.height / 2 - size / 2), size));
      if (pending.current.name === c.name) pending.current.count += 1; else pending.current = { name: c.name, count: 1 };
      if (pending.current.count >= 2) {
        setColor(c);
        if (autoSpeak) announce(c);
      }
    }, 400);
    return () => clearInterval(id);
  }, [status, autoSpeak, announce]);

  const togglePause = () => {
    const v = videoRef.current;
    if (status === 'live') { v.pause(); setStatus('paused'); } else if (status === 'paused') { v.play(); setStatus('live'); }
  };

  // Alternativa sin cámara en vivo: subir o tomar una foto
  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stop();
    const img = new Image();
    img.onload = () => {
      const cv = canvasRef.current;
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const size = Math.round(Math.min(cv.width, cv.height) * 0.15);
      const c = nameColor(sampleRegion(ctx, Math.round(cv.width / 2 - size / 2), Math.round(cv.height / 2 - size / 2), size));
      setColor(c); setStatus('photo'); announce(c, true);
    };
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    img.src = url;
  };

  const matches = color
    ? allProducts.filter((p) => productFamilies(p).some((f) => (FAMILY_MATCHES[color.family] || []).includes(f))).slice(0, 4)
    : [];

  const live = status === 'live' || status === 'paused';

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-4xl font-extrabold text-text mb-2">Identificar color</h1>
      <p className="text-lg text-textMuted max-w-2xl mb-8">
        Apunta la cámara a una prenda que ya tienes. Te diremos su color en voz alta y qué prendas de la tienda combinan con ella. La imagen no sale de tu teléfono.
      </p>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8 items-start">
        <div>
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-secondary border-2 border-borderStrong">
            <video ref={videoRef} playsInline muted className={`w-full h-full object-cover ${live ? '' : 'hidden'}`} aria-hidden="true" />
            {live && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
                <div className="w-[18%] aspect-square rounded-2xl border-4 border-white shadow-[0_0_0_4px_rgba(0,0,0,0.6)]" />
              </div>
            )}
            {status === 'photo' && photoUrl && (
              <>
                <img src={photoUrl} alt="Foto que subiste" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
                  <div className="w-[18%] aspect-square rounded-2xl border-4 border-white shadow-[0_0_0_4px_rgba(0,0,0,0.6)]" />
                </div>
              </>
            )}
            {!live && status !== 'photo' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-surface">
                <Camera className="w-14 h-14" aria-hidden="true" />
                {status === 'denied' && <p role="alert" className="text-lg font-bold">No pudimos usar la cámara. Revisa el permiso del navegador o sube una foto.</p>}
                {status === 'unsupported' && <p role="alert" className="text-lg font-bold">Este navegador no permite usar la cámara aquí. Sube una foto.</p>}
                {(status === 'idle' || status === 'starting') && <p className="text-lg font-bold">La cámara está apagada.</p>}
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {!live ? (
              <button onClick={start} disabled={status === 'starting'} className="min-h-[60px] rounded-2xl bg-primary text-onPrimary font-bold text-xl flex items-center justify-center gap-3 hover:bg-primaryHover">
                <Camera className="w-6 h-6" aria-hidden="true" /> {status === 'starting' ? 'Abriendo cámara…' : 'Encender cámara'}
              </button>
            ) : (
              <button onClick={() => { stop(); setStatus('idle'); }} className="min-h-[60px] rounded-2xl bg-primary text-onPrimary font-bold text-xl flex items-center justify-center gap-3">
                <CameraOff className="w-6 h-6" aria-hidden="true" /> Apagar cámara
              </button>
            )}
            <label className="min-h-[60px] rounded-2xl border-2 border-borderStrong bg-surface font-bold text-xl flex items-center justify-center gap-3 cursor-pointer hover:border-primary focus-within:outline focus-within:outline-[3px] focus-within:outline-primary">
              <ImageUp className="w-6 h-6" aria-hidden="true" /> Usar una foto
              <input type="file" accept="image/*" capture="environment" onChange={onPhoto} className="sr-only" />
            </label>
          </div>
        </div>

        <section aria-labelledby="resultado" className="rounded-3xl border-2 border-border bg-surface p-6">
          <h2 id="resultado" className="text-lg font-bold text-textMuted mb-3">Color detectado</h2>
          <div aria-live="polite" aria-atomic="true">
            {color ? (
              <div className="flex items-center gap-4">
                <span className="w-16 h-16 rounded-2xl border-2 border-borderStrong shrink-0" style={{ background: color.hex }} aria-hidden="true" />
                <p className="text-4xl font-extrabold text-text leading-tight">
                  {color.name}
                  {!color.confident && <span className="block text-base font-semibold text-textMuted mt-1">Lectura poco segura: acerca la prenda o busca más luz.</span>}
                </p>
              </div>
            ) : (
              <p className="text-xl text-textMuted">Todavía no hay lectura.</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {canSpeak() && (
              <button onClick={() => setAutoSpeak((v) => !v)} role="switch" aria-checked={autoSpeak} className="min-h-[48px] px-4 rounded-xl border-2 border-borderStrong font-bold flex items-center gap-2 hover:border-primary">
                <Volume2 className="w-5 h-5" aria-hidden="true" /> Decir el color al cambiar: {autoSpeak ? 'Sí' : 'No'}
              </button>
            )}
            {color && canSpeak() && (
              <button onClick={() => announce(color, true)} className="min-h-[48px] px-4 rounded-xl border-2 border-borderStrong font-bold hover:border-primary">Repetir</button>
            )}
            {live && (
              <button onClick={togglePause} className="min-h-[48px] px-4 rounded-xl border-2 border-borderStrong font-bold flex items-center gap-2 hover:border-primary">
                {status === 'live' ? <><Pause className="w-5 h-5" aria-hidden="true" /> Congelar</> : <><Play className="w-5 h-5" aria-hidden="true" /> Seguir</>}
              </button>
            )}
          </div>

          {color && (
            <div className="mt-6">
              <p className="text-text"><span className="font-bold">Combina con:</span> {(FAMILY_MATCHES[color.family] || []).join(', ').toLowerCase()}.</p>
              {matches.length > 0 && (
                <>
                  <h3 className="font-bold text-text mt-5 mb-3">Prendas de la tienda que combinan</h3>
                  <ul className="grid grid-cols-2 gap-3">
                    {matches.map((m) => (
                      <li key={m.id}>
                        <Link to={`/product/${m.id}`} className="flex flex-col items-center gap-2 p-3 rounded-2xl border-2 border-border hover:border-primary text-center h-full">
                          <ProductImage product={m} className="w-full h-24" />
                          <span className="font-bold text-text leading-snug">{m.name}<span className="block font-normal text-textMuted">{m.colorText}</span></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      <p className="mt-8 text-textMuted max-w-2xl">
        La luz cambia cómo se ve un color en la cámara. Para una lectura más segura, usa luz de día y llena el recuadro central con la tela.
      </p>
    </div>
  );
};

export default ColorPage;
