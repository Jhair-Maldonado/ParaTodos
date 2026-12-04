import { CheckCircle, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

const linkBase =
  'px-8 py-4 rounded-xl font-bold text-lg transition-colors';

export const CheckoutSuccess = ({ address, reducedMotion }) => (
  <div className={`container mx-auto px-4 py-16 text-center ${!reducedMotion ? 'animate-fade-in' : ''}`}>
    <div className="max-w-xl mx-auto bg-surface border border-border p-8 rounded-3xl shadow-premium">
      <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-12 h-12 text-success" aria-hidden="true" />
      </div>
      <h1 className="text-3xl md:text-4xl font-extrabold text-text mb-4">¡Compra confirmada!</h1>
      <p className="text-lg text-textMuted mb-8">
        Tu pedido ha sido registrado correctamente. Te enviaremos un correo con los detalles del envío.
      </p>

      <div className="bg-background rounded-2xl p-6 text-left mb-8 border border-border">
        <p className="text-sm font-bold text-textMuted uppercase mb-1">Número de pedido</p>
        <p className="font-mono text-xl font-bold text-text mb-4">#PT-1042</p>

        <p className="text-sm font-bold text-textMuted uppercase mb-1">Dirección de entrega</p>
        <p className="font-medium text-text">
          {address.address}, {address.district}, {address.city}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/catalog" className={`${linkBase} bg-primary text-onPrimary hover:bg-primaryHover`}>
          Seguir comprando
        </Link>
        <Link to="/" className={`${linkBase} bg-background text-text border border-border hover:border-text`}>
          Volver al inicio
        </Link>
      </div>
    </div>
  </div>
);

export const EmptyCheckout = ({ reducedMotion }) => (
  <div className={`container mx-auto px-4 py-24 text-center ${!reducedMotion ? 'animate-fade-in' : ''}`}>
    <ShoppingBag className="w-24 h-24 text-textMuted mx-auto mb-6 opacity-30" aria-hidden="true" />
    <h1 className="text-4xl font-extrabold text-text mb-4">Tu carrito está vacío</h1>
    <p className="text-xl text-textMuted mb-8 max-w-md mx-auto">
      No puedes continuar con el pago sin productos. Explora el catálogo para añadir prendas.
    </p>
    <Link
      to="/catalog"
      className={`${linkBase} inline-flex items-center gap-2 bg-primary text-onPrimary hover:bg-primaryHover shadow-premium`}
    >
      Explorar catálogo
    </Link>
  </div>
);
