import { useState } from 'react';
import useCartStore from '../store/cartStore';
import useAccessibilityStore from '../store/accessibilityStore';
import {
  EMPTY_DELIVERY,
  MOCK_PAYMENT_METHODS,
  MOCK_PROCESSING_MS,
  MOCK_SAVED_ADDRESS,
  SHIPPING_COST,
} from '../constants/checkout';
import CheckoutStepper from '../components/Checkout/CheckoutStepper';
import DeliveryStep from '../components/Checkout/DeliveryStep';
import PaymentStep from '../components/Checkout/PaymentStep';
import ReviewStep from '../components/Checkout/ReviewStep';
import OrderSummary from '../components/Checkout/OrderSummary';
import { CheckoutSuccess, EmptyCheckout } from '../components/Checkout/CheckoutResult';

// El pago se divide en 3 pasos cortos para reducir la carga cognitiva:
// el usuario solo ve las decisiones del paso actual.
const CheckoutPage = () => {
  const { items, getTotal, clearCart } = useCartStore();
  const { reducedMotion } = useAccessibilityStore();

  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [useSavedAddress, setUseSavedAddress] = useState(true);
  const [deliveryData, setDeliveryData] = useState(EMPTY_DELIVERY);
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);

  const subtotal = getTotal();
  const total = subtotal + SHIPPING_COST;
  const activeAddress = useSavedAddress ? MOCK_SAVED_ADDRESS : deliveryData;
  const selectedPayment = MOCK_PAYMENT_METHODS.find((m) => m.id === selectedPaymentId);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const goToStep = (n) => {
    setStep(n);
    scrollToTop();
  };

  const handleConfirmPurchase = () => {
    if (isProcessing) return;
    setIsProcessing(true);

    // Simula la respuesta del servidor; no hay backend en el prototipo.
    setTimeout(() => {
      setIsProcessing(false);
      clearCart();
      setIsSuccess(true);
      scrollToTop();
    }, MOCK_PROCESSING_MS);
  };

  if (isSuccess) {
    return <CheckoutSuccess address={activeAddress} reducedMotion={reducedMotion} />;
  }

  if (items.length === 0) {
    return <EmptyCheckout reducedMotion={reducedMotion} />;
  }

  return (
    <div className={`container mx-auto px-4 py-8 lg:py-12 ${!reducedMotion ? 'animate-fade-in' : ''}`}>
      <h1 className="text-3xl md:text-4xl font-extrabold text-text mb-8 max-w-6xl mx-auto">Finaliza tu compra</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 max-w-6xl mx-auto">
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8">
          <CheckoutStepper currentStep={step} />

          <div className="bg-surface border border-border rounded-3xl p-6 md:p-8 shadow-sm">
            {step === 1 && (
              <DeliveryStep
                useSavedAddress={useSavedAddress}
                setUseSavedAddress={setUseSavedAddress}
                deliveryData={deliveryData}
                setDeliveryData={setDeliveryData}
                onNext={() => goToStep(2)}
                reducedMotion={reducedMotion}
              />
            )}

            {step === 2 && (
              <PaymentStep
                selectedPaymentId={selectedPaymentId}
                setSelectedPaymentId={setSelectedPaymentId}
                onNext={() => goToStep(3)}
                onBack={() => goToStep(1)}
              />
            )}

            {step === 3 && (
              <ReviewStep
                address={activeAddress}
                payment={selectedPayment}
                total={total}
                isProcessing={isProcessing}
                onEditStep={goToStep}
                onBack={() => goToStep(2)}
                onConfirm={handleConfirmPurchase}
              />
            )}
          </div>
        </div>

        <OrderSummary
          items={items}
          subtotal={subtotal}
          shippingCost={SHIPPING_COST}
          total={total}
          showEditLink={step < 3}
        />
      </div>
    </div>
  );
};

export default CheckoutPage;
