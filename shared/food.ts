export type Macros = { kcal: number; protein: number; carbs: number; fat: number };
export type FoodResult = { name: string; per100: Macros; servingGrams?: number };

type UsdaNutrient = { nutrientNumber?: string; unitName?: string; value?: number };
type UsdaFood = { description: string; foodNutrients?: UsdaNutrient[] };

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Maps a USDA search hit (values per 100 g) to a food. */
export function fromUsda(food: UsdaFood): FoodResult | null {
  const nutrients = food.foodNutrients ?? [];
  const get = (num: string, unit?: string) =>
    nutrients.find((n) => n.nutrientNumber === num && (!unit || n.unitName === unit))?.value;
  const kcal = get('208', 'KCAL') ?? get('958', 'KCAL') ?? get('957', 'KCAL');
  if (kcal === undefined) return null;
  return {
    name: food.description,
    per100: { kcal: round1(kcal), protein: round1(get('203') ?? 0), carbs: round1(get('205') ?? 0), fat: round1(get('204') ?? 0) },
  };
}

type OffProduct = {
  product_name?: string;
  brands?: string;
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
};

/** Maps an Open Food Facts product to a food. */
export function fromOff(p: OffProduct): FoodResult | null {
  const n = p.nutriments ?? {};
  const num = (k: string) => {
    const v = Number(n[k]);
    return Number.isFinite(v) ? v : undefined;
  };
  const kj = num('energy-kj_100g') ?? num('energy_100g');
  const kcal = num('energy-kcal_100g') ?? (kj !== undefined ? kj / 4.184 : undefined);
  if (kcal === undefined) return null;
  const brand = p.brands?.split(',')[0]?.trim();
  const name = [brand, p.product_name].filter(Boolean).join(' - ') || 'Unnamed product';
  const serving = Number(p.serving_quantity);
  return {
    name,
    per100: { kcal: round1(kcal), protein: round1(num('proteins_100g') ?? 0), carbs: round1(num('carbohydrates_100g') ?? 0), fat: round1(num('fat_100g') ?? 0) },
    servingGrams: Number.isFinite(serving) && serving > 0 ? serving : undefined,
  };
}
