import { useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CreditCard } from 'lucide-react';
import { MOCK_PAYMENT_METHODS } from '../../constants/checkout';
import { reportUsabilityError } from '../../store/evaluationStore';
import StepHeader from './StepHeader';
import { optionCard, primaryButton, secondaryButton } from './buttonStyles';

const PaymentStep = ({ selectedPaymentId, setSelectedPaymentId, onNext, onBack }) => {
  const [error, setError] = useState(null);
  const errorRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPaymentId) {
      setError('Selecciona un método de pago antes de continuar.');
      reportUsabilityError();
      setTimeout(() => errorRef.current?.focus(), 0);
      return;
    }
    onNext();
  };

  const handleSelect = (id) => {
    setSelectedPaymentId(id);
    setError(null);
  };

  return (
    <form onSubmit={handleSubmit} aria-label="Selección de método de pago">
      <StepHeader icon={CreditCard} title="2. Método de pago" />

      {error && (
        <div
          ref={errorRef}
          className="mb-6 p-4 rounded-xl bg-error/10 border-l-4 border-error flex items-start gap-3"
          role="alert"
          tabIndex="-1"
        >
          <AlertCircle className="w-6 h-6 text-error shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-error font-medium">{error}</p>
        </div>
      )}

      <fieldset className="mb-8 border-none p-0 m-0">
        <legend className="sr-only">Selecciona un método de pago simulado</legend>

        <div className="space-y-4">
          {MOCK_PAYMENT_METHODS.map((method) => (
            <label key={method.id} className={`${optionCard(selectedPaymentId === method.id)} items-center`}>
              <div className="flex items-center">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  className="w-5 h-5 text-primary cursor-pointer"
                  checked={selectedPaymentId === method.id}
                  onChange={() => handleSelect(method.id)}
                />
              </div>
              <div className="flex-1">
                <span className="block font-bold text-lg">{method.name}</span>
                <span className="block text-textMuted">{method.details}</span>
              </div>
              {method.icon && (
                <div className="text-textMuted bg-surface p-2 rounded-lg" aria-hidden="true">
                  <method.icon className="w-8 h-8" />
                </div>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <button type="button" onClick={onBack} className={secondaryButton}>
          <ArrowLeft className="w-5 h-5" aria-hidden="true" /> Atrás
        </button>
        <button type="submit" className={primaryButton}>
          Revisar pedido <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};

export default PaymentStep;
