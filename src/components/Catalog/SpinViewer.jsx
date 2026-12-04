import { useEffect, useId, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Play, Pause } from 'lucide-react';

const sideName = (deg) => {
  if (deg <= 22 || deg >= 338) return 'frente';
  if (deg >= 158 && deg <= 202) return 'espalda';
  return deg < 180 ? 'lado derecho' : 'lado izquierdo';
};

// Giro de 360° hecho con fotos reales tomadas alrededor de la prenda.
// Se gira arrastrando, con las flechas, con los botones o con el deslizador de ángulo.
const SpinViewerInner = ({ frames, label, colorName, reducedMotion }) => {
  const n = frames.length;
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [playing, setPlaying] = useState(false);
  const boxRef = useRef(null);
  const drag = useRef(null);
  const framesKey = frames.join('|');
  const sliderId = useId();

  // Precarga todas las fotos para que el giro sea fluido
  useEffect(() => {
    let alive = true;
    let count = 0;
    framesKey.split('|').forEach((src) => {
      const im = new Image();
      im.onload = im.onerror = () => { if (alive) { count += 1; setLoaded(count); } };
      im.src = src;
    });
    return () => { alive = false; };
  }, [framesKey]);

  // "Ver giro completo": una vuelta y se detiene en el frente
  useEffect(() => {
    if (!playing) return undefined;
    let step = 0;
    const t = setInterval(() => {
      step += 1;
      setI((v) => (v + 1) % n);
      if (step >= n) { clearInterval(t); setPlaying(false); }
    }, 140);
    return () => clearInterval(t);
  }, [playing, n]);

  const go = (v) => { setPlaying(false); setI(((v % n) + n) % n); };
  const ready = loaded >= n;
  const deg = Math.round((i * 360) / n);

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, start: i };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const w = boxRef.current?.clientWidth || 300;
    const dx = e.clientX - drag.current.x;
    go(drag.current.start + Math.round(dx / (w / n)));
  };
  const onPointerUp = () => { drag.current = null; };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
    if (e.key === 'End') { e.preventDefault(); go(Math.round(n / 2)); }
  };

  const btn = 'min-h-[48px] px-4 rounded-xl border-2 border-borderStrong bg-surface font-bold flex items-center gap-2 hover:border-primary';

  return (
    <div>
      <div
        ref={boxRef}
        tabIndex={0}
        role="group"
        aria-roledescription="giro de 360 grados"
        aria-label={`${label} en ${colorName}. Fotos reales alrededor de la prenda. Usa las flechas izquierda y derecha para girarla.`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative w-full aspect-[4/5] rounded-3xl bg-white border-2 border-border overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={{ touchAction: 'pan-y' }}
      >
        <span className="tag absolute top-5 left-5 text-lg z-10" aria-hidden="true">{colorName}</span>
        <img
          src={frames[i]}
          alt={`Foto real de ${label.toLowerCase()} en color ${colorName.toLowerCase()}, vista de ${sideName(deg)} (${deg} grados)`}
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain"
        />
        {!ready && (
          <p role="status" className="absolute bottom-3 inset-x-0 text-center font-semibold text-text">
            Cargando el giro: {loaded} de {n} fotos
          </p>
        )}
        {ready && (
          <p className="absolute bottom-3 inset-x-0 text-center text-sm font-semibold text-textMuted pointer-events-none" aria-hidden="true">
            Arrastra para girar · {sideName(deg)}
          </p>
        )}
      </div>

      <label htmlFor={sliderId} className="mt-3 block font-semibold text-text">
        Ángulo: {deg}° ({sideName(deg)})
      </label>
      <input
        id={sliderId}
        type="range"
        min={0}
        max={n - 1}
        step={1}
        value={i}
        onChange={(e) => go(Number(e.target.value))}
        aria-valuetext={`${deg} grados, ${sideName(deg)}`}
        className="w-full h-12 accent-primary"
      />

      <div role="group" aria-label="Girar la prenda" className="mt-2 flex flex-wrap gap-2">
        <button onClick={() => go(i - 1)} className={btn} aria-label="Girar a la izquierda"><RotateCcw className="w-5 h-5" aria-hidden="true" /></button>
        <button onClick={() => go(i + 1)} className={btn} aria-label="Girar a la derecha"><RotateCw className="w-5 h-5" aria-hidden="true" /></button>
        <button onClick={() => go(0)} className={btn}>Frente</button>
        <button onClick={() => go(Math.round(n / 2))} className={btn}>Espalda</button>
        {!reducedMotion && (
          <button onClick={() => setPlaying((p) => !p)} aria-pressed={playing} className={btn}>
            {playing ? <Pause className="w-5 h-5" aria-hidden="true" /> : <Play className="w-5 h-5" aria-hidden="true" />}
            {playing ? 'Detener' : 'Ver giro completo'}
          </button>
        )}
      </div>
    </div>
  );
};

// Con otras fotos (otra prenda o color) el visor empieza de cero: frente, sin reproducir
const SpinViewer = (props) => <SpinViewerInner key={props.frames.join('|')} {...props} />;

export default SpinViewer;
