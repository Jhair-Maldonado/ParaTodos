import { CreditCard, Truck } from 'lucide-react';

export const SHIPPING_COST = 10;

// Tiempo simulado de respuesta del "servidor" al confirmar la compra.
export const MOCK_PROCESSING_MS = 800;

export const CHECKOUT_STEPS = [
  { num: 1, title: 'Entrega' },
  { num: 2, title: 'Pago' },
  { num: 3, title: 'Revisión' },
];

// Datos de ejemplo: el prototipo no tiene backend.
export const MOCK_SAVED_ADDRESS = {
  id: 'addr-1',
  fullName: 'María González',
  address: 'Jr. Ejemplo 123',
  district: 'Ate',
  city: 'Lima',
  phone: '987654321',
};

export const MOCK_PAYMENT_METHODS = [
  { id: 'card-1', type: 'card', name: 'Visa terminada en 4242', icon: CreditCard, details: 'Vence 12/29' },
  { id: 'yape', type: 'yape', name: 'Yape', icon: null, details: 'Pago rápido con QR' },
  { id: 'cash', type: 'cash', name: 'Pago contra entrega', icon: Truck, details: 'Paga al recibir tu pedido' },
];

export const EMPTY_DELIVERY = {
  fullName: '',
  address: '',
  district: '',
  city: 'Lima',
  phone: '',
};
