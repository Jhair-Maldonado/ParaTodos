const REQUIRED_FIELDS = {
  fullName: 'Ingresa tu nombre completo.',
  address: 'Ingresa una dirección de entrega.',
  district: 'Ingresa tu distrito.',
  phone: 'Ingresa un número de teléfono válido.',
};

// Teléfono peruano: 9 dígitos, puede llevar espacios o guiones.
const PHONE_PATTERN = /^\d{9}$/;

export const validateDelivery = (data) => {
  const errors = {};

  for (const [field, message] of Object.entries(REQUIRED_FIELDS)) {
    if (!data[field]?.trim()) errors[field] = message;
  }

  if (!errors.phone && !PHONE_PATTERN.test(data.phone.replace(/[\s-]/g, ''))) {
    errors.phone = 'El teléfono debe tener 9 dígitos.';
  }

  return errors;
};
