import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TASKS } from '../data/evaluation';

// Sesión de prueba con usuarios. Se guarda en el dispositivo para no perder datos si se recarga la página.
const useEvaluationStore = create(
  persist(
    (set, get) => ({
      session: null,   // { participant, profile, startedAt, tasks: [], perception: [], sus: [], comments }
      phase: 'idle',   // idle | ready | running | rating | survey | done
      taskIndex: 0,
      taskStart: 0,
      errors: 0,
      assistantUses: 0,
      sessions: [],    // sesiones terminadas en este dispositivo

      begin: (participant, profile) => set({
        session: { participant, profile, startedAt: new Date().toISOString(), tasks: [], perception: [], sus: [], comments: '' },
        phase: 'ready', taskIndex: 0,
      }),
      startTask: () => set({ phase: 'running', taskStart: Date.now(), errors: 0, assistantUses: 0 }),
      countError: () => { if (get().phase === 'running') set((s) => ({ errors: s.errors + 1 })); },
      countAssistant: () => { if (get().phase === 'running') set((s) => ({ assistantUses: s.assistantUses + 1 })); },
      finishTask: (success) => set((s) => ({
        phase: 'rating',
        session: { ...s.session, tasks: [...s.session.tasks, {
          id: TASKS[s.taskIndex].id, success, seconds: Math.round((Date.now() - s.taskStart) / 1000),
          errors: s.errors, assistantUses: s.assistantUses, ease: null,
        }] },
      })),
      rate: (ease) => set((s) => {
        const tasks = [...s.session.tasks];
        tasks[tasks.length - 1] = { ...tasks[tasks.length - 1], ease };
        const next = s.taskIndex + 1;
        return { session: { ...s.session, tasks }, taskIndex: next, phase: next >= TASKS.length ? 'survey' : 'ready' };
      }),
      complete: (perception, sus, comments) => set((s) => {
        const done = { ...s.session, perception, sus, comments, finishedAt: new Date().toISOString() };
        return { session: done, phase: 'done', sessions: [...s.sessions.filter((x) => x.participant !== done.participant), done] };
      }),
      abort: () => set({ session: null, phase: 'idle', taskIndex: 0 }),
      // Sesiones hechas en el celular de cada participante y enviadas al equipo
      importSessions: (incoming) => set((s) => {
        const byId = Object.fromEntries(s.sessions.map((x) => [x.participant, x]));
        incoming.forEach((x) => { byId[x.participant] = x; });
        return { sessions: Object.values(byId) };
      }),
      removeSession: (participant) => set((s) => ({ sessions: s.sessions.filter((x) => x.participant !== participant) })),
    }),
    { name: 'paratodos-evaluacion' }
  )
);

// Cualquier parte de la app puede avisar de un error del usuario (búsqueda sin resultados, talla sin elegir…)
export const reportUsabilityError = () => useEvaluationStore.getState().countError();
export const reportAssistantUse = () => useEvaluationStore.getState().countAssistant();

export default useEvaluationStore;
