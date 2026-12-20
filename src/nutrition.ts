export type Sex = 'male' | 'female';
export type BodyFat = 'lean' | 'athletic' | 'average' | 'higher';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'very';
export type Goal = 'lose' | 'lose_slow' | 'maintain';

export type Profile = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFat: BodyFat;
  activity: Activity;
  goal: Goal;
};

export type Macros = { kcal: number; protein: number; carbs: number; fat: number };

export const BODY_FAT: Record<Sex, Record<BodyFat, number>> = {
  male: { lean: 0.11, athletic: 0.15, average: 0.2, higher: 0.27 },
  female: { lean: 0.19, athletic: 0.23, average: 0.28, higher: 0.35 },
};

export const BODY_FAT_LABELS: Record<BodyFat, { title: string; hint: string }> = {
  lean: { title: 'Lean', hint: 'Visible abs, clear muscle lines' },
  athletic: { title: 'Athletic', hint: 'Muscular, faint ab outline, little belly' },
  average: { title: 'Average', hint: 'Muscle under a soft layer, no abs' },
  higher: { title: 'Higher', hint: 'Noticeable belly or love handles' },
};

export const ACTIVITY: Record<Activity, { factor: number; label: string }> = {
  sedentary: { factor: 1.2, label: 'Desk job, little training' },
  light: { factor: 1.375, label: 'Training 1-3x a week' },
  moderate: { factor: 1.55, label: 'Training 3-5x a week' },
  very: { factor: 1.725, label: 'Hard training 6-7x a week' },
};

export const GOAL: Record<Goal, { delta: number; label: string }> = {
  lose: { delta: -500, label: 'Lose (~0.5 kg/week)' },
  lose_slow: { delta: -300, label: 'Lose slowly (~0.3 kg/week)' },
  maintain: { delta: 0, label: 'Maintain' },
};

export type Targets = Macros & { bmr: number; tdee: number; leanMassKg: number; bodyFatPct: number };

/** Katch-McArdle targets from lean mass. */
export function targets(p: Profile): Targets {
  const bodyFatPct = BODY_FAT[p.sex][p.bodyFat];
  const leanMassKg = p.weightKg * (1 - bodyFatPct);
  const bmr = 370 + 21.6 * leanMassKg;
  const tdee = bmr * ACTIVITY[p.activity].factor;
  const kcal = Math.round(Math.max(tdee + GOAL[p.goal].delta, bmr));
  const protein = Math.round(2.2 * leanMassKg);
  const fat = Math.round(0.8 * p.weightKg);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat, bmr: Math.round(bmr), tdee: Math.round(tdee), leanMassKg, bodyFatPct };
}

export function scale(per100: Macros, grams: number): Macros {
  const f = grams / 100;
  return { kcal: per100.kcal * f, protein: per100.protein * f, carbs: per100.carbs * f, fat: per100.fat * f };
}

export function sum(list: Macros[]): Macros {
  return list.reduce(
    (a, m) => ({ kcal: a.kcal + m.kcal, protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Per-100g values from an amount and the macros for that amount. */
export function per100From(m: Macros, grams: number): Macros {
  return grams > 0 ? scale(m, 10000 / grams) : m;
}
