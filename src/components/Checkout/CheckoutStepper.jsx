import { Check } from 'lucide-react';
import { CHECKOUT_STEPS } from '../../constants/checkout';

const stepCircleClass = (isCompleted, isCurrent) => {
  if (isCompleted) return 'bg-primary border-background text-onPrimary';
  if (isCurrent) return 'bg-primary border-primary/20 text-onPrimary shadow-md';
  return 'bg-surface border-border text-textMuted';
};

const stepStatusText = (isCompleted, isCurrent) => {
  if (isCompleted) return ' (Completado)';
  if (isCurrent) return ' (Paso actual)';
  return ' (Pendiente)';
};

// Muestra en qué paso está el usuario (Nielsen #1: visibilidad del estado del sistema).
const CheckoutStepper = ({ currentStep }) => (
  <nav aria-label="Progreso del pago" className="relative mb-4">
    <div
      className="absolute top-1/2 left-0 w-full h-1 bg-border -translate-y-1/2 z-0 rounded-full"
      aria-hidden="true"
    ></div>

    <ol className="relative z-10 flex justify-between items-center m-0 p-0 list-none">
      {CHECKOUT_STEPS.map((s) => {
        const isCompleted = currentStep > s.num;
        const isCurrent = currentStep === s.num;

        return (
          <li key={s.num} className="flex flex-col items-center bg-background px-2 sm:px-4">
            <span
              className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg border-4 transition-colors ${stepCircleClass(isCompleted, isCurrent)}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {isCompleted ? <Check className="w-6 h-6" aria-hidden="true" /> : s.num}
            </span>
            <span
              className={`mt-2 font-bold text-sm sm:text-base ${isCurrent || isCompleted ? 'text-text' : 'text-textMuted'}`}
            >
              {s.title}
              <span className="sr-only">{stepStatusText(isCompleted, isCurrent)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  </nav>
);

export default CheckoutStepper;
