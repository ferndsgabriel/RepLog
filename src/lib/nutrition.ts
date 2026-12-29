import type { Profile } from './types.ts';

const ACTIVITY: Record<string, number> = { sedentary: 1.2, lightlyActive: 1.375, moderatelyActive: 1.55, veryActive: 1.725, extraActive: 1.9 };
const ADJUST = { loseFat: -0.2, loseWeight: -0.15, maintainWeight: 0, gainMuscle: 0.1, gainWeight: 0.15 };

/** Com % de gordura usa Katch-McArdle (mais preciso); sem ela, Mifflin-St Jeor. */
export function nutrition(p: Profile) {
  const lean = p.bodyFat ? p.weight * (1 - p.bodyFat / 100) : undefined;
  const bmr = lean ? 370 + 21.6 * lean : 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * (ACTIVITY[p.activity] ?? 1.375);
  const bmi = p.weight / (p.height / 100) ** 2;
  const target = Math.round(Math.max(p.sex === 'male' ? 1500 : 1200, tdee * (1 + ADJUST[p.goal])) / 10) * 10;
  const cutting = ADJUST[p.goal] < 0;
  // Em IMC alto, a proteína por kg usa o peso equivalente a IMC 27 para não exagerar.
  const ref = Math.min(p.weight, 27 * (p.height / 100) ** 2);
  const protein = Math.round(ref * (cutting ? 2.2 : 1.8));
  const fat = Math.round(Math.max(ref * 0.7, (target * 0.25) / 9));
  const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
  const pct = (kcal: number) => Math.round((kcal / target) * 100);
  return {
    bmr: Math.round(bmr), tdee: Math.round(tdee), target, bmi: Math.round(bmi * 10) / 10,
    lean: lean && Math.round(lean * 10) / 10, water: Math.round(p.weight * 35 / 100) / 10,
    macros: [
      { key: 'protein', label: 'Proteína', grams: protein, percent: pct(protein * 4) },
      { key: 'carbs', label: 'Carboidratos', grams: carbs, percent: pct(carbs * 4) },
      { key: 'fat', label: 'Gorduras', grams: fat, percent: pct(fat * 9) },
    ],
  };
}
