import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Mic, MicOff, Send, X, Sparkles } from 'lucide-react';
import useAssistantStore from '../../store/assistantStore';
import useCartStore from '../../store/cartStore';
import useAccessibilityStore from '../../store/accessibilityStore';
import useSpeechRecognition from '../../hooks/useSpeechRecognition';
import useFocusTrap from '../../hooks/useFocusTrap';
import { think, EXAMPLES } from '../../utils/assistantBrain';
import { speak, stopSpeaking } from '../../utils/speech';
import { reportUsabilityError, reportAssistantUse } from '../../store/evaluationStore';

const WELCOME = 'Hola, soy el asistente de ParaTodos. Dime con tus palabras qué buscas, por ejemplo «un polo negro talla M», o pregúntame por un color.';

const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

const ShoppingAssistant = () => {
  const navigate = useNavigate();
  const { isOpen, messages, suggestion, context, open, close, push, clearSuggestion, suggest, startTour } = useAssistantStore();
  const cart = useCartStore();
  const a11y = useAccessibilityStore();
  const [text, setText] = useState('');
  const memoryRef = useRef({}); // filtros de la última búsqueda, para preguntas de seguimiento
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const viaVoiceRef = useRef(false);
  const panelRef = useFocusTrap(isOpen, close);
  const { isSupported, isListening, transcript, error, startListening, stopListening, clearTranscript } = useSpeechRecognition();

  const run = useCallback((actions) => {
    let leavesPanel = false;
    actions.forEach((a) => {
      if (a.type === 'navigate') { navigate(a.to); leavesPanel = true; }
      if (a.type === 'openCart') { cart.openDrawer(); leavesPanel = true; }
      if (a.type === 'tour') { startTour(); leavesPanel = true; }
      if (a.type === 'openA11y') { window.dispatchEvent(new Event('paratodos:open-a11y')); leavesPanel = true; }
      if (a.type === 'scroll') { leavesPanel = true; setTimeout(() => document.getElementById(a.id)?.scrollIntoView({ behavior: a11y.reducedMotion ? 'auto' : 'smooth', block: 'center' }), 60); }
      if (a.type === 'a11y') {
        const c = a.change;
        if ('fontScale' in c) a11y.setFontScale(c.fontScale);
        if ('highContrast' in c && c.highContrast !== a11y.highContrast) a11y.toggleHighContrast();
        if ('voiceFeedback' in c) a11y.setVoiceFeedback(c.voiceFeedback);
      }
      if (a.type === 'checkout' && context?.type === 'checkout') context.run(a.do, a.method);
      if (a.type === 'addToCart' && context?.type === 'product') {
        const size = context.selectSize(a.size);
        const color = context.selectedColor || context.product.colors[0];
        if (size) cart.addItem({ ...context.product, colorText: color.name, imageColor: color.class, selectedSize: size.name });
      }
    });
    return leavesPanel;
  }, [navigate, cart, startTour, a11y, context]);

  const send = useCallback((raw) => {
    const value = (raw ?? text).trim();
    if (!value) return;
    const viaVoice = viaVoiceRef.current;
    viaVoiceRef.current = false;
    push({ from: 'user', text: value });
    setText('');
    const result = think(value, { context, cart: { items: cart.items, total: cart.getTotal() }, a11y, memory: memoryRef.current });
    if (result.memory) memoryRef.current = { ...memoryRef.current, ...result.memory };
    push({ from: 'bot', text: result.reply, chips: result.chips });
    reportAssistantUse();
    if (result.reply.startsWith('No entendí')) reportUsabilityError();
    // Responde en voz alta si la pregunta fue hablada o si la lectura está activada
    if (viaVoice || a11y.voiceFeedback) speak(result.reply);
    const leaves = run(result.actions);
    if (leaves) {
      close();
      suggest(result.reply); // la respuesta queda visible en la barra tras cerrar el panel
    }
  }, [text, context, cart, a11y, push, run, close, suggest]);

  // Lo reconocido por voz se envía directamente al asistente
  useEffect(() => {
    if (!transcript) return;
    viaVoiceRef.current = true;
    clearTranscript();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    send(transcript);
  }, [transcript, clearTranscript, send]);

  // Atajo de teclado: tecla A abre el asistente desde cualquier página
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'a' || e.ctrlKey || e.metaKey || e.altKey || isTyping(document.activeElement)) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault();
      open();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (isOpen && messages.length === 0) push({ from: 'bot', text: WELCOME, chips: EXAMPLES.slice(0, 3) });
  }, [isOpen, messages.length, push]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  const toggleMic = () => {
    if (isListening) { stopListening(); return; }
    stopSpeaking();
    startListening();
  };

  const lastChips = [...messages].reverse().find((m) => m.from === 'bot')?.chips;

  return (
    <>
      {/* Ayuda proactiva / última respuesta, visible sin abrir el panel */}
      {suggestion && !isOpen && (
        <div role="status" className="fixed z-40 right-4 bottom-24 max-w-[min(26rem,calc(100vw-2rem))] bg-surface text-text border-2 border-primary rounded-2xl rounded-br-md shadow-premium p-4 pr-12">
          <p className="font-semibold leading-snug">{suggestion}</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => open()} className="min-h-[44px] px-4 rounded-xl bg-primary text-onPrimary font-bold">Responder</button>
          </div>
          <button onClick={clearSuggestion} className="absolute top-2 right-2 p-2 rounded-full hover:bg-surfaceHover" aria-label="Cerrar mensaje del asistente">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Barra fija: con texto, grande y en la zona del pulgar. No depende de encontrar un ícono */}
      {!isOpen && (
        <button
          onClick={() => open()}
          className="fixed z-40 bottom-4 right-4 min-h-[56px] w-[calc(50vw-1.25rem)] sm:w-auto pl-3 pr-3 sm:pl-4 sm:pr-5 py-2 rounded-[1.75rem] bg-secondary text-surface shadow-premium flex items-center gap-2 sm:gap-3 font-bold text-base sm:text-lg leading-tight text-left hover:opacity-95"
          aria-keyshortcuts="A"
        >
          <MessageCircle className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span className="min-w-0"><span className="sm:hidden">Asistente</span><span className="hidden sm:inline">Pregúntale al asistente</span></span>
          <kbd className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-md bg-surface/20 text-sm font-bold" aria-hidden="true">A</kbd>
        </button>
      )}

      {isOpen && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-title"
          className="fixed z-50 inset-x-0 bottom-0 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[28rem] max-h-[85vh] sm:max-h-[75vh] bg-surface text-text border-2 border-borderStrong rounded-t-3xl sm:rounded-3xl shadow-premium flex flex-col"
        >
          <div className="flex items-center justify-between gap-3 p-4 border-b-2 border-border">
            <h2 id="assistant-title" className="text-xl font-extrabold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" /> Asistente de compra
            </h2>
            <button onClick={close} className="p-3 rounded-full hover:bg-surfaceHover" aria-label="Cerrar asistente">
              <X className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          <div ref={logRef} role="log" aria-live="polite" aria-label="Conversación" className="flex-1 overflow-y-auto p-4"><ol className="space-y-3">
            {messages.map((m, i) => (
              <li key={i} className={`max-w-[88%] px-4 py-3 rounded-2xl text-lg leading-snug ${
                m.from === 'user' ? 'ml-auto bg-primary text-onPrimary rounded-br-md' : 'bg-background border-2 border-border rounded-bl-md'
              }`}>
                <span className="sr-only">{m.from === 'user' ? 'Tú: ' : 'Asistente: '}</span>{m.text}
              </li>
            ))}
          </ol></div>

          {lastChips?.length > 0 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2" role="group" aria-label="Sugerencias">
              {lastChips.map((c) => (
                <button key={c} onClick={() => send(c)} className="min-h-[44px] px-3 rounded-full border-2 border-borderStrong bg-surface font-semibold hover:border-primary text-left">
                  {c}
                </button>
              ))}
            </div>
          )}

          <div aria-live="assertive" className="px-4">
            {isListening && <p className="font-bold text-primary py-1">Escuchando… habla ahora.</p>}
            {error && <p role="alert" className="font-bold text-error py-1">{error}</p>}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="p-4 pt-2 flex gap-2 border-t-2 border-border">
            <label htmlFor="assistant-input" className="sr-only">Escribe tu pregunta</label>
            <input
              id="assistant-input"
              ref={inputRef}
              data-autofocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe o usa el micrófono"
              autoComplete="off"
              className="flex-1 min-w-0 px-4 min-h-[52px] rounded-xl border-2 border-borderStrong bg-background text-text text-lg placeholder:text-textMuted"
            />
            {isSupported && (
              <button
                type="button"
                onClick={toggleMic}
                aria-pressed={isListening}
                aria-label={isListening ? 'Dejar de escuchar' : 'Hablar con el asistente'}
                className={`min-w-[52px] min-h-[52px] rounded-xl border-2 flex items-center justify-center ${isListening ? 'border-error text-error bg-error/10' : 'border-borderStrong hover:border-primary'}`}
              >
                {isListening ? <MicOff className="w-6 h-6" aria-hidden="true" /> : <Mic className="w-6 h-6" aria-hidden="true" />}
              </button>
            )}
            <button type="submit" className="min-w-[52px] min-h-[52px] rounded-xl bg-primary text-onPrimary flex items-center justify-center" aria-label="Enviar">
              <Send className="w-6 h-6" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ShoppingAssistant;
