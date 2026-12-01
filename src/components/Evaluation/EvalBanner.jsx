import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useEvaluationStore from '../../store/evaluationStore';
import useCartStore from '../../store/cartStore';
import { TASKS } from '../../data/evaluation';

const EASE = ['Muy difícil', 'Difícil', 'Normal', 'Fácil', 'Muy fácil'];

// Franja visible durante una prueba con usuarios: muestra la tarea, mide el tiempo
// y pregunta la facilidad al terminar. El moderador no necesita cronómetro ni planilla.
const EvalBanner = () => {
  const { session, phase, taskIndex, taskStart, errors, startTask, finishTask, rate, abort } = useEvaluationStore();
  const navigate = useNavigate();
  const clearCart = useCartStore((s) => s.clearCart);
  const [now, setNow] = useState(() => Date.now());
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

  if (!session || phase === 'idle' || phase === 'done') return null;
  const task = TASKS[Math.min(taskIndex, TASKS.length - 1)];

  const begin = () => {
    if (task.id === 'T1') clearCart();
    if (task.start) navigate(task.start);
    startTask();
  };

  return (
    <section aria-label="Prueba con usuarios" className="bg-accent text-onAccent border-b-2 border-secondary">
      <div className="container mx-auto px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        {phase === 'survey' ? (
          <p className="font-bold text-lg flex-1">Terminaste las tareas. <Link to="/evaluacion" className="underline underline-offset-4">Responde el cuestionario final</Link>.</p>
        ) : (
          <>
            <p className="flex-1 min-w-[16rem]">
              <span className="font-extrabold">{session.participant} · Tarea {taskIndex + 1} de {TASKS.length}:</span>{' '}
              <span className="text-lg">{task.text}</span>
            </p>
            {phase === 'ready' && (
              <button onClick={begin} className="min-h-[48px] px-5 rounded-xl bg-secondary text-surface font-bold">Empezar tarea</button>
            )}
            {phase === 'running' && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold tabular-nums" aria-live="off">{Math.max(0, Math.round((now - taskStart) / 1000))} s · {errors} errores</span>
                <button onClick={() => finishTask(true)} className="min-h-[48px] px-5 rounded-xl bg-secondary text-surface font-bold">Terminé la tarea</button>
                <button onClick={() => finishTask(false)} className="min-h-[48px] px-4 rounded-xl border-2 border-secondary font-bold">No pude</button>
              </div>
            )}
            {phase === 'rating' && (
              <fieldset className="flex flex-wrap items-center gap-2">
                <legend className="sr-only">¿Qué tan fácil fue esta tarea?</legend>
                <span className="font-bold mr-1" aria-hidden="true">¿Qué tan fácil fue?</span>
                {EASE.map((label, i) => (
                  <button key={label} onClick={() => rate(i + 1)} className="min-h-[48px] px-3 rounded-xl bg-surface text-text border-2 border-secondary font-bold">
                    {i + 1} <span className="font-normal">{label}</span>
                  </button>
                ))}
              </fieldset>
            )}
          </>
        )}
        {confirmExit ? (
          <span className="flex items-center gap-2 text-sm font-bold">
            Se perderá esta sesión.
            <button onClick={abort} className="min-h-[40px] px-3 rounded-lg bg-secondary text-surface">Sí, salir</button>
            <button onClick={() => setConfirmExit(false)} className="min-h-[40px] px-3 rounded-lg border-2 border-secondary">Seguir</button>
          </span>
        ) : (
          <button onClick={() => setConfirmExit(true)} className="text-sm font-bold underline underline-offset-4">Salir de la prueba</button>
        )}
      </div>
    </section>
  );
};

export default EvalBanner;
