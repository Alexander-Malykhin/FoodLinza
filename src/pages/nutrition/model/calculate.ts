import type { Nutrients } from '@entities/recipe';

export const GOALS = [
    { name: 'Похудение', label: 'Похудение', caption: '−15%', factor: 0.85 },
    { name: 'Поддержание веса', label: 'Поддержание', caption: 'Текущий вес', factor: 1 },
    { name: 'Набор веса', label: 'Набор веса', caption: '+10%', factor: 1.1 },
];
export const ACTIVITIES = [
    { value: '1.2', label: 'Минимальная', hint: 'Сидячий образ жизни' },
    { value: '1.375', label: 'Лёгкая', hint: 'Тренировки 1–3 раза в неделю' },
    { value: '1.55', label: 'Умеренная', hint: 'Тренировки 3–5 раз в неделю' },
    { value: '1.725', label: 'Высокая', hint: 'Тренировки 6–7 раз в неделю' },
];
export const MACROS = [
    { key: 'protein', label: 'Белки', percent: 25 },
    { key: 'fat', label: 'Жиры', percent: 30 },
    { key: 'carbs', label: 'Углеводы', percent: 45 },
] as const;
type Parameters = {
    age: number;
    height: number;
    weight: number;
    male: boolean;
    activity: number;
    goal: (typeof GOALS)[number];
};
export function restingEnergy({ age, height, weight, male }: Parameters): number {
    return 10 * weight + 6.25 * height - 5 * age + (male ? 5 : -161);
}
export function calculate(parameters: Parameters): Nutrients {
    const { activity, goal } = parameters;
    const rest = restingEnergy(parameters);
    const kcal = Math.round((rest * activity * goal.factor) / 10) * 10;
    return {
        kcal,
        protein: Math.round((kcal * 0.25) / 4),
        fat: Math.round((kcal * 0.3) / 9),
        carbs: Math.round((kcal * 0.45) / 4),
    };
}
export function formatCalories(value: number): string {
    return value.toLocaleString('ru-RU', { useGrouping: 'always' });
}
