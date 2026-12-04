import { describe, expect, it } from 'vitest';
import { validateDelivery } from './validateDelivery';

const valid = { fullName: 'Ana Pérez', address: 'Av. Siempre Viva 742', district: 'Ate', city: 'Lima', phone: '987654321' };

describe('validateDelivery', () => {
  it('no devuelve errores con datos completos', () => {
    expect(validateDelivery(valid)).toEqual({});
  });

  it('marca cada campo vacío o con solo espacios', () => {
    const errors = validateDelivery({ ...valid, fullName: '  ', district: '' });
    expect(Object.keys(errors)).toEqual(['fullName', 'district']);
  });

  it('acepta teléfonos con espacios o guiones', () => {
    expect(validateDelivery({ ...valid, phone: '987 654-321' })).toEqual({});
  });

  it('rechaza teléfonos que no tienen 9 dígitos', () => {
    expect(validateDelivery({ ...valid, phone: '12345' }).phone).toBeDefined();
  });
});
