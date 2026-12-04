import { ArrowLeft, CheckCircle, CreditCard, MapPin } from 'lucide-react';
import StepHeader from './StepHeader';
import { secondaryButton } from './buttonStyles';

const SummaryCard = ({ icon: Icon, title, onEdit, children }) => (
  <div className="bg-background border border-border rounded-2xl p-6">
    <div className="flex justify-between items-start mb-4">
      <h3 className="font-bold text-lg text-text flex items-center gap-2">
        <Icon className="w-5 h-5 text-textMuted" aria-hidden="true" />
        {title}
      </h3>
      <button
        type="button"
        onClick={onEdit}
        className="text-primary font-bold hover:underline rounded px-2 py-1 -mr-2 -mt-1"
        aria-label={`Editar ${title.toLowerCase()}`}
      >
        Editar
      </button>
    </div>
    <div className="text-textMuted ml-7">{children}</div>
  </div>
);

// Último paso: el usuario confirma con todo a la vista antes de pagar (Nielsen #5: prevención de errores).
const ReviewStep = ({ address, payment, total, isProcessing, onEditStep, onBack, onConfirm }) => (
  <div aria-label="Revisión final del pedido">
    <StepHeader icon={CheckCircle} title="3. Revisa y confirma" />

    <div className="space-y-6 mb-8">
      <SummaryCard icon={MapPin} title="Entrega" onEdit={() => onEditStep(1)}>
        <p className="font-medium text-text">{address.fullName}</p>
        <p>{address.address}</p>
        <p>
          {address.district}, {address.city}
        </p>
        <p>Tel: {address.phone}</p>
      </SummaryCard>

      <SummaryCard icon={CreditCard} title="Pago" onEdit={() => onEditStep(2)}>
        <p className="font-medium text-text">{payment?.name}</p>
      </SummaryCard>
    </div>

    <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-border pt-6">
      <button type="button" onClick={onBack} disabled={isProcessing} className={secondaryButton}>
        <ArrowLeft className="w-5 h-5" aria-hidden="true" /> Atrás
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={isProcessing}
        className={`w-full sm:w-auto flex items-center justify-center gap-2 bg-success text-onPrimary px-10 py-5 rounded-xl font-extrabold text-xl transition-all shadow-premium ${isProcessing ? 'opacity-90 cursor-wait' : 'hover:opacity-90'}`}
        aria-live="polite"
      >
        {isProcessing ? (
          <>
            <span
              className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"
              aria-hidden="true"
            ></span>
            Procesando...
          </>
        ) : (
          <>Confirmar y pagar S/ {total.toFixed(2)}</>
        )}
      </button>
    </div>
  </div>
);

export default ReviewStep;
