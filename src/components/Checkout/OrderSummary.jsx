import { Link } from 'react-router-dom';

const OrderSummary = ({ items, subtotal, shippingCost, total, showEditLink }) => {
  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <aside className="lg:col-span-5 xl:col-span-4" aria-label="Resumen de tu pedido">
      <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8 sticky top-6 shadow-sm">
        <h2 className="text-xl font-bold mb-6 border-b border-border pb-4 flex justify-between items-center">
          Tu pedido
          <span className="text-sm font-medium bg-background px-3 py-1 rounded-full border border-border">
            {totalUnits} {totalUnits === 1 ? 'prenda' : 'prendas'}
          </span>
        </h2>

        <ul className="space-y-4 mb-6">
          {items.map((item) => (
            <li key={item.cartItemId} className="flex flex-wrap justify-between items-start gap-x-4 gap-y-1">
              <div className="flex gap-3 min-w-0 flex-1">
                <span className="font-bold text-textMuted bg-background border border-border rounded-lg w-8 h-8 flex items-center justify-center shrink-0 text-sm">
                  {item.quantity}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-text">{item.name}</p>
                  <p className="text-sm text-textMuted">
                    Talla {item.selectedSize} · {item.colorText}
                  </p>
                </div>
              </div>
              <span className="font-bold whitespace-nowrap text-text">
                S/ {(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        {/* En la revisión final se oculta para no distraer del botón de confirmar. */}
        {showEditLink && (
          <div className="mb-6 pb-6 border-b border-border text-sm">
            <Link
              to="/catalog"
              className="text-primary font-bold hover:underline rounded px-1"
            >
              Editar carrito
            </Link>
          </div>
        )}

        <div className="space-y-3 text-textMuted border-t border-border pt-6">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-bold text-text">S/ {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Envío</span>
            <span className="font-bold text-text">S/ {shippingCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-xl text-text mt-4 pt-4 border-t border-border">
            <span className="font-extrabold">Total</span>
            <span className="font-extrabold text-2xl text-primary">S/ {total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default OrderSummary;
