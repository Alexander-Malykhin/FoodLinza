import type { Nutrients } from '@entities/recipe';

export type Entry = { name: string; unit: string; weight: number; nutrition: Nutrients };
export const EXAMPLE_MEAL = { title: 'Паста с томатами', portions: '2' };
export const EXAMPLES: Entry[] = [
    {
        name: 'Паста',
        weight: 180,
        unit: 'г',
        nutrition: { kcal: 630, protein: 23, fat: 3, carbs: 130 },
    },
    {
        name: 'Томаты черри',
        weight: 160,
        unit: 'г',
        nutrition: { kcal: 29, protein: 2, fat: 0, carbs: 6 },
    },
    {
        name: 'Песто',
        weight: 40,
        unit: 'г',
        nutrition: { kcal: 184, protein: 2, fat: 18, carbs: 2 },
    },
    {
        name: 'Пармезан',
        weight: 20,
        unit: 'г',
        nutrition: { kcal: 90, protein: 7, fat: 6, carbs: 1 },
    },
    {
        name: 'Оливковое масло',
        weight: 10,
        unit: 'г',
        nutrition: { kcal: 90, protein: 0, fat: 10, carbs: 0 },
    },
];
export function scale(value: Nutrients, multiplier: number): Nutrients {
    return {
        kcal: Math.round(value.kcal * multiplier),
        protein: Math.round(value.protein * multiplier),
        fat: Math.round(value.fat * multiplier),
        carbs: Math.round(value.carbs * multiplier),
    };
}
export function total(items: Nutrients[]): Nutrients {
    return items.reduce(
        (sum, n) => ({
            kcal: sum.kcal + n.kcal,
            protein: sum.protein + n.protein,
            fat: sum.fat + n.fat,
            carbs: sum.carbs + n.carbs,
        }),
        { kcal: 0, protein: 0, fat: 0, carbs: 0 },
    );
}
