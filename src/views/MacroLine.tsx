import type { Macros } from '../nutrition';

export function MacroLine({ m, big }: { m: Macros; big?: boolean }) {
  return (
    <div class={big ? 'macros big' : 'macros'}>
      <span class="kcal">{Math.round(m.kcal)} kcal</span>
      <span>P {Math.round(m.protein)}g</span>
      <span>C {Math.round(m.carbs)}g</span>
      <span>F {Math.round(m.fat)}g</span>
    </div>
  );
}
