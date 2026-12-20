import { describe, expect, it } from 'vitest';
import { per100From, scale, sum, targets } from './nutrition';

describe('targets', () => {
  it('uses lean mass for an athletic 85 kg male cutting', () => {
    const t = targets({ sex: 'male', age: 30, heightCm: 182, weightKg: 85, bodyFat: 'athletic', activity: 'moderate', goal: 'lose' });
    expect(t.bmr).toBe(1931);
    expect(t.tdee).toBe(2992);
    expect(t.kcal).toBe(2492);
    expect(t.protein).toBe(159);
    expect(t.fat).toBe(68);
    expect(t.carbs).toBe(311);
  });

  it('never goes below BMR', () => {
    const t = targets({ sex: 'female', age: 30, heightCm: 160, weightKg: 50, bodyFat: 'higher', activity: 'sedentary', goal: 'lose' });
    expect(t.kcal).toBe(t.bmr);
  });
});

describe('macro helpers', () => {
  it('scales and converts back', () => {
    const per100 = { kcal: 88, protein: 2, carbs: 15, fat: 2.5 };
    const m = scale(per100, 200);
    expect(m.kcal).toBe(176);
    expect(per100From(m, 200)).toEqual(per100);
    expect(sum([m, m]).protein).toBe(8);
  });
});
