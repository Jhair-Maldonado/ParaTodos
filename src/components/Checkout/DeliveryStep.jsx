import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { MOCK_SAVED_ADDRESS } from '../../constants/checkout';
import { validateDelivery } from '../../utils/validateDelivery';
import { reportUsabilityError } from '../../store/evaluationStore';
import FormField from './FormField';
import StepHeader from './StepHeader';
import { optionCard, primaryButton } from './buttonStyles';

const DeliveryStep = ({
  useSavedAddress,
  setUseSavedAddress,
  deliveryData,
  setDeliveryData,
  onNext,
  reducedMotion,
}) => {
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDeliveryData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!useSavedAddress) {
      const newErrors = validateDelivery(deliveryData);
      const firstInvalid = Object.keys(newErrors)[0];
      if (firstInvalid) {
        setErrors(newErrors);
        reportUsabilityError();
        // Llevar el foco al primer campo con error para que el usuario sepa dónde corregir.
        setTimeout(() => document.getElementById(firstInvalid)?.focus(), 0);
        return;
      }
    }

    setErrors({});
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} aria-label="Formulario de entrega" noValidate>
      <StepHeader icon={MapPin} title="1. Opciones de entrega" />

      <fieldset className="mb-8 border-none p-0 m-0">
        <legend className="sr-only">Selecciona o ingresa una dirección de entrega</legend>

        <div className="space-y-4">
          <label className={optionCard(useSavedAddress)}>
            <div className="flex items-center h-6">
              <input
                type="radio"
                name="addressOption"
                className="w-5 h-5 text-primary cursor-pointer"
                checked={useSavedAddress}
                onChange={() => setUseSavedAddress(true)}
              />
            </div>
            <div className="flex-1">
              <span className="block font-bold text-lg mb-1">Usar dirección guardada</span>
              <div className="text-textMuted">
                <p>{MOCK_SAVED_ADDRESS.fullName}</p>
                <p>
                  {MOCK_SAVED_ADDRESS.address}, {MOCK_SAVED_ADDRESS.district}
                </p>
                <p>{MOCK_SAVED_ADDRESS.city}</p>
                <p>Tel: {MOCK_SAVED_ADDRESS.phone}</p>
              </div>
            </div>
          </label>

          <label className={optionCard(!useSavedAddress)}>
            <div className="flex items-center h-6">
              <input
                type="radio"
                name="addressOption"
                className="w-5 h-5 text-primary cursor-pointer"
                checked={!useSavedAddress}
                onChange={() => setUseSavedAddress(false)}
              />
            </div>
            <span className="block font-bold text-lg mt-0.5">Ingresar otra dirección</span>
          </label>
        </div>
      </fieldset>

      {!useSavedAddress && (
        <div
          className={`mt-6 space-y-5 bg-background p-6 rounded-2xl border border-border ${!reducedMotion ? 'animate-fade-in' : ''}`}
        >
          <h3 className="font-bold text-lg mb-4">Nueva dirección</h3>

          <FormField
            id="fullName"
            label="Nombre completo"
            value={deliveryData.fullName}
            error={errors.fullName}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField
              id="address"
              label="Dirección (Calle, Av., Número)"
              value={deliveryData.address}
              error={errors.address}
              onChange={handleChange}
              className="md:col-span-2"
            />
            <FormField
              id="district"
              label="Distrito"
              value={deliveryData.district}
              error={errors.district}
              onChange={handleChange}
            />
            <FormField
              id="phone"
              label="Teléfono de contacto"
              type="tel"
              value={deliveryData.phone}
              error={errors.phone}
              onChange={handleChange}
            />
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button type="submit" className={primaryButton}>
          Continuar al pago <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};

export default DeliveryStep;
