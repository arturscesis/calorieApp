import { describe, expect, it } from 'vitest';
import off from './fixtures/off-product.json';
import { fromOff, fromUsda } from './food';

describe('fromOff', () => {
  it('maps a real Open Food Facts product', () => {
    expect(fromOff(off.product)).toEqual({
      name: 'Ferrero - Nutella',
      per100: { kcal: 539, protein: 6.3, carbs: 57.5, fat: 30.9 },
      servingGrams: undefined,
    });
  });

  it('falls back to kJ and reads serving size', () => {
    const f = fromOff({ product_name: 'Bar', serving_quantity: '40', nutriments: { 'energy-kj_100g': 1674 } });
    expect(f?.per100.kcal).toBe(400.1);
    expect(f?.servingGrams).toBe(40);
  });

  it('returns null without energy', () => {
    expect(fromOff({ product_name: 'Water', nutriments: {} })).toBeNull();
  });
});

describe('fromUsda', () => {
  it('prefers kcal (208), then Atwater energy', () => {
    const f = fromUsda({
      description: 'Potatoes, mashed, home-prepared, whole milk added',
      foodNutrients: [
        { nutrientNumber: '208', unitName: 'KCAL', value: 83 },
        { nutrientNumber: '208', unitName: 'kJ', value: 347 },
        { nutrientNumber: '203', unitName: 'G', value: 1.91 },
        { nutrientNumber: '204', unitName: 'G', value: 0.57 },
        { nutrientNumber: '205', unitName: 'G', value: 17.6 },
      ],
    });
    expect(f).toEqual({ name: 'Potatoes, mashed, home-prepared, whole milk added', per100: { kcal: 83, protein: 1.9, carbs: 17.6, fat: 0.6 } });
    expect(fromUsda({ description: 'X', foodNutrients: [{ nutrientNumber: '958', unitName: 'KCAL', value: 120 }] })?.per100.kcal).toBe(120);
  });
});
