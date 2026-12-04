import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Trash2, Share2, Upload } from 'lucide-react';
import useEvaluationStore from '../store/evaluationStore';
import { TASKS, PERCEPTION, SUS, susScore, ROUND1 } from '../data/evaluation';

// Modo evaluación (segunda ronda de pruebas con usuarios).
// Registra éxito, tiempo, errores y facilidad por tarea, las mismas afirmaciones de la ronda 1
// y el cuestionario SUS. Los datos quedan en este dispositivo y se exportan en CSV.

const fmt = (n, d = 1) => (n === null || n === undefined || Number.isNaN(n) ? '—' : n.toFixed(d).replace('.', ','));
// Código para enviar una sesión por WhatsApp o correo y juntarla en el dispositivo del equipo
const PREFIX = 'PARATODOS-RONDA2:';
const encodeSession = (s) => PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
const decodeSessions = (text) => {
  const found = text.match(/PARATODOS-RONDA2:[A-Za-z0-9+/=]+/g) || [];
  return found.map((code) => {
    try {
      const s = JSON.parse(decodeURIComponent(escape(atob(code.slice(PREFIX.length)))));
      return s && s.participant && Array.isArray(s.tasks) && Array.isArray(s.sus) ? s : null;
    } catch { return null; }
  }).filter(Boolean);
};

const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

const Scale = ({ name, value, onChange, low, high }) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="text-sm text-textMuted w-full sm:w-auto" aria-hidden="true">{low}</span>
    {[1, 2, 3, 4, 5].map((n) => (
      <label key={n} className={`min-w-[48px] min-h-[48px] rounded-xl border-2 flex items-center justify-center font-bold cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-primary ${value === n ? 'bg-primary text-onPrimary border-primary' : 'border-borderStrong hover:border-primary'}`}>
        <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
        {n}
      </label>
    ))}
    <span className="text-sm text-textMuted" aria-hidden="true">{high}</span>
  </div>
);

const toCsv = (sessions) => {
  const head = ['participante', 'dispositivo', 'edad', 'dificultad_visual', 'ayudas',
    ...TASKS.flatMap((t) => [`${t.id}_exito`, `${t.id}_segundos`, `${t.id}_errores`, `${t.id}_facilidad`, `${t.id}_usos_asistente`]),
    ...PERCEPTION.map((_, i) => `percepcion_${i + 1}`), ...SUS.map((_, i) => `sus_${i + 1}`), 'sus_puntaje', 'comentarios'];
  const rows = sessions.map((s) => {
    const byId = Object.fromEntries(s.tasks.map((t) => [t.id, t]));
    return [s.participant, s.profile.device, s.profile.age, s.profile.visual, s.profile.aids,
      ...TASKS.flatMap((t) => { const r = byId[t.id] || {}; return [r.success ? 1 : 0, r.seconds ?? '', r.errors ?? '', r.ease ?? '', r.assistantUses ?? '']; }),
      ...s.perception, ...s.sus, susScore(s.sus) ?? '', (s.comments || '').replace(/\s+/g, ' ')];
  });
  return [head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
};

const EvaluationPage = () => {
  const store = useEvaluationStore();
  const { session, phase, taskIndex, sessions } = store;
  const [participant, setParticipant] = useState(`P${sessions.length + 1}`);
  const [profile, setProfile] = useState({ device: 'Celular', age: '18-24 años', visual: 'Sí', aids: 'No' });
  const [perception, setPerception] = useState(Array(PERCEPTION.length).fill(null));
  const [sus, setSus] = useState(Array(SUS.length).fill(null));
  const [comments, setComments] = useState('');
  const [formError, setFormError] = useState('');
  const [shareMsg, setShareMsg] = useState('');
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState('');

  const share = async () => {
    const code = encodeSession(session);
    const text = `Resultados de la prueba de ParaTodos (${session.participant}). Pega este código en la pantalla «Prueba con usuarios» del equipo:\n${code}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'Resultados ParaTodos', text }); setShareMsg('Resultados enviados.'); return; }
      await navigator.clipboard.writeText(text);
      setShareMsg('Copiado. Pégalo en un mensaje al equipo (WhatsApp o correo).');
    } catch {
      setShareMsg('No se pudo compartir automáticamente. Copia el código de abajo.');
    }
  };

  const doImport = () => {
    const found = decodeSessions(importText);
    if (!found.length) { setImportMsg('No encontramos ningún código válido. Pega el mensaje completo que te enviaron.'); return; }
    store.importSessions(found);
    setImportMsg(`Se agregaron ${found.length} ${found.length === 1 ? 'sesión' : 'sesiones'}: ${found.map((x) => x.participant).join(', ')}.`);
    setImportText('');
  };

  const download = () => {
    const blob = new Blob(['﻿' + toCsv(sessions)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `paratodos-ronda2-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const submitSurvey = (e) => {
    e.preventDefault();
    const missing = perception.filter((v) => !v).length + sus.filter((v) => !v).length;
    if (missing) { setFormError(`Faltan ${missing} respuestas. Todas las afirmaciones usan la escala de 1 a 5.`); return; }
    store.complete(perception, sus, comments);
  };

  // Resumen de todas las sesiones del dispositivo
  const summary = TASKS.map((t) => {
    const rs = sessions.map((s) => s.tasks.find((x) => x.id === t.id)).filter(Boolean);
    return {
      id: t.id,
      success: rs.length ? (rs.filter((r) => r.success).length / rs.length) * 100 : null,
      seconds: avg(rs.map((r) => r.seconds)),
      errors: avg(rs.map((r) => r.errors)),
      ease: avg(rs.map((r) => r.ease).filter(Boolean)),
    };
  });
  const susAvg = avg(sessions.map((s) => susScore(s.sus)).filter((v) => v !== null));

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-4xl font-extrabold text-text mb-2">Prueba con usuarios</h1>
      <p className="text-lg text-textMuted mb-8">
        Modo para el equipo del proyecto. Mide cada tarea mientras la persona usa la tienda normalmente. Los datos se guardan solo en este dispositivo.
      </p>

      {phase === 'idle' && (
        <form onSubmit={(e) => { e.preventDefault(); store.begin(participant.trim() || `P${sessions.length + 1}`, profile); }} className="rounded-3xl border-2 border-border bg-surface p-6 space-y-5">
          <h2 className="text-2xl font-bold text-text">Nueva sesión</h2>
          <div>
            <label htmlFor="pcode" className="block font-bold mb-2">Código del participante</label>
            <input id="pcode" value={participant} onChange={(e) => setParticipant(e.target.value)} className="w-40 min-h-[48px] px-4 rounded-xl border-2 border-borderStrong bg-background" />
          </div>
          {[
            ['device', 'Dispositivo', ['Celular', 'Laptop o PC', 'Tablet']],
            ['age', 'Edad', ['18-24 años', '25-34 años', '35-44 años', '45 años o más']],
            ['visual', '¿Tiene daltonismo o alguna dificultad visual?', ['Sí', 'No', 'Prefiere no decir']],
            ['aids', '¿Usa ayudas al navegar (zoom, lector de pantalla, alto contraste)?', ['Sí', 'No']],
          ].map(([key, label, opts]) => (
            <fieldset key={key}>
              <legend className="font-bold mb-2">{label}</legend>
              <div className="flex flex-wrap gap-2">
                {opts.map((o) => (
                  <label key={o} className={`min-h-[48px] px-4 rounded-xl border-2 flex items-center font-semibold cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-primary ${profile[key] === o ? 'bg-primary text-onPrimary border-primary' : 'border-borderStrong'}`}>
                    <input type="radio" name={key} checked={profile[key] === o} onChange={() => setProfile((p) => ({ ...p, [key]: o }))} className="sr-only" />{o}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="rounded-2xl bg-background p-4 text-text">
            <p className="font-bold mb-1">Antes de empezar, dile al participante:</p>
            <p>«Evaluamos la tienda, no a ti. Lee cada tarea en la franja amarilla, pulsa “Empezar tarea” y, cuando termines, “Terminé la tarea”. Puedes pensar en voz alta.»</p>
          </div>
          <button type="submit" className="min-h-[56px] px-7 rounded-xl bg-primary text-onPrimary font-bold text-lg">Comenzar la prueba</button>
        </form>
      )}

      {(phase === 'ready' || phase === 'running' || phase === 'rating') && (
        <div className="rounded-3xl border-2 border-border bg-surface p-6">
          <p className="text-xl text-text">Sesión de <strong>{session.participant}</strong>: tarea {taskIndex + 1} de {TASKS.length}. Usa la franja amarilla de arriba para empezar y terminar cada tarea.</p>
          <ol className="mt-4 space-y-2 list-decimal pl-6">
            {TASKS.map((t, i) => <li key={t.id} className={i < taskIndex ? 'text-textMuted line-through' : 'text-text'}>{t.text}</li>)}
          </ol>
          <Link to="/" className="inline-flex mt-6 min-h-[48px] items-center px-5 rounded-xl border-2 border-borderStrong font-bold">Ir a la tienda</Link>
        </div>
      )}

      {phase === 'survey' && (
        <form onSubmit={submitSurvey} className="space-y-10" noValidate>
          <section aria-labelledby="perc">
            <h2 id="perc" className="text-2xl font-bold text-text mb-1">Tu opinión sobre la tienda</h2>
            <p className="text-textMuted mb-4">1 = totalmente en desacuerdo, 5 = totalmente de acuerdo.</p>
            <ul className="space-y-5">
              {PERCEPTION.map((q, i) => (
                <li key={q} className="rounded-2xl border-2 border-border bg-surface p-4">
                  <p id={`p${i}`} className="font-bold text-text mb-3">{q}</p>
                  <div role="radiogroup" aria-labelledby={`p${i}`}>
                    <Scale name={`p${i}`} value={perception[i]} onChange={(v) => setPerception((a) => a.map((x, k) => (k === i ? v : x)))} low="En desacuerdo" high="De acuerdo" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="sus">
            <h2 id="sus" className="text-2xl font-bold text-text mb-1">Cuestionario SUS</h2>
            <p className="text-textMuted mb-4">Escala de usabilidad del sistema (Brooke, 1996). 1 = totalmente en desacuerdo, 5 = totalmente de acuerdo.</p>
            <ul className="space-y-5">
              {SUS.map((q, i) => (
                <li key={q} className="rounded-2xl border-2 border-border bg-surface p-4">
                  <p id={`s${i}`} className="font-bold text-text mb-3">{i + 1}. {q}</p>
                  <div role="radiogroup" aria-labelledby={`s${i}`}>
                    <Scale name={`s${i}`} value={sus[i]} onChange={(v) => setSus((a) => a.map((x, k) => (k === i ? v : x)))} low="En desacuerdo" high="De acuerdo" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <div>
            <label htmlFor="comments" className="block text-xl font-bold text-text mb-2">¿Qué fue lo más difícil y qué mejorarías?</label>
            <textarea id="comments" value={comments} onChange={(e) => setComments(e.target.value)} rows={4} className="w-full p-4 rounded-xl border-2 border-borderStrong bg-background text-text" />
          </div>
          {formError && <p role="alert" className="text-error font-bold">{formError}</p>}
          <button type="submit" className="min-h-[56px] px-7 rounded-xl bg-primary text-onPrimary font-bold text-lg">Guardar respuestas</button>
        </form>
      )}

      {phase === 'done' && (
        <div className="rounded-3xl border-2 border-success bg-surface p-6 mb-10">
          <p className="text-xl font-bold text-text">Sesión de {session.participant} guardada. Puntaje SUS: {fmt(susScore(session.sus), 1)}.</p>
          <p className="mt-2 text-text">Si hiciste la prueba en tu propio celular, envía los resultados al equipo:</p>
          <button onClick={share} className="mt-3 min-h-[52px] px-5 rounded-xl bg-primary text-onPrimary font-bold flex items-center gap-2">
            <Share2 className="w-5 h-5" aria-hidden="true" /> Enviar mis resultados al equipo
          </button>
          <p role="status" className="mt-2 font-semibold text-text">{shareMsg}</p>
          <details className="mt-2">
            <summary className="cursor-pointer font-semibold text-primary">Ver el código para copiarlo a mano</summary>
            <textarea readOnly value={encodeSession(session)} rows={3} aria-label="Código de resultados" className="mt-2 w-full p-3 rounded-xl border-2 border-borderStrong bg-background text-text text-sm break-all" onFocus={(e) => e.target.select()} />
          </details>
          <button onClick={() => { store.abort(); setParticipant(`P${sessions.length + 1}`); setPerception(Array(PERCEPTION.length).fill(null)); setSus(Array(SUS.length).fill(null)); setComments(''); }} className="mt-4 min-h-[48px] px-5 rounded-xl bg-primary text-onPrimary font-bold">Nueva sesión</button>
        </div>
      )}

      <section aria-labelledby="importar" className="mt-12 rounded-3xl border-2 border-border bg-surface p-6">
        <h2 id="importar" className="text-2xl font-bold text-text mb-1">Juntar resultados de otros celulares</h2>
        <p className="text-textMuted mb-3">Cada participante puede hacer la prueba en su celular y enviar su código. Pega aquí los mensajes que te llegaron (pueden ser varios a la vez).</p>
        <label htmlFor="import-text" className="sr-only">Mensajes con códigos de resultados</label>
        <textarea id="import-text" value={importText} onChange={(e) => setImportText(e.target.value)} rows={4} className="w-full p-3 rounded-xl border-2 border-borderStrong bg-background text-text" placeholder="PARATODOS-RONDA2:…" />
        <button onClick={doImport} className="mt-3 min-h-[48px] px-5 rounded-xl border-2 border-borderStrong font-bold flex items-center gap-2 hover:border-primary">
          <Upload className="w-5 h-5" aria-hidden="true" /> Agregar resultados
        </button>
        <p role="status" className="mt-2 font-semibold text-text">{importMsg}</p>
      </section>

      {sessions.length > 0 && (
        <section aria-labelledby="res" className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
            <h2 id="res" className="text-2xl font-bold text-text">Resultados de la ronda 2 ({sessions.length} {sessions.length === 1 ? 'participante' : 'participantes'})</h2>
            <button onClick={download} className="min-h-[48px] px-5 rounded-xl border-2 border-borderStrong font-bold flex items-center gap-2 hover:border-primary">
              <Download className="w-5 h-5" aria-hidden="true" /> Descargar CSV
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border-2 border-border bg-surface">
            <table className="w-full text-left">
              <caption className="sr-only">Promedios por tarea comparados con la ronda 1</caption>
              <thead className="bg-background">
                <tr><th scope="col" className="p-3">Tarea</th><th scope="col" className="p-3">Éxito</th><th scope="col" className="p-3">Tiempo (s)</th><th scope="col" className="p-3">Errores</th><th scope="col" className="p-3">Facilidad 1–5</th><th scope="col" className="p-3">Facilidad ronda 1</th></tr>
              </thead>
              <tbody>
                {summary.map((r) => (
                  <tr key={r.id} className="border-t-2 border-border">
                    <th scope="row" className="p-3">{r.id}</th>
                    <td className="p-3">{r.success === null ? '—' : `${Math.round(r.success)} %`}</td>
                    <td className="p-3">{fmt(r.seconds, 0)}</td>
                    <td className="p-3">{fmt(r.errors)}</td>
                    <td className="p-3">{fmt(r.ease, 2)}</td>
                    <td className="p-3">{ROUND1.ease[r.id] ? fmt(ROUND1.ease[r.id], 2) : 'Nueva'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-lg text-text">SUS promedio: <strong>{fmt(susAvg, 1)}</strong> (68 es el promedio de referencia).</p>
          <ul className="mt-4 space-y-2">
            {sessions.map((s) => (
              <li key={s.participant} className="flex items-center gap-3">
                <span className="font-bold">{s.participant}</span>
                <span className="text-textMuted">SUS {fmt(susScore(s.sus), 1)}</span>
                <button onClick={() => store.removeSession(s.participant)} className="p-2 rounded-lg hover:bg-surfaceHover" aria-label={`Borrar sesión de ${s.participant}`}>
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default EvaluationPage;
