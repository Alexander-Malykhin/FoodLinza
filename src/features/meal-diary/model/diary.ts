import { createContext, useContext, useState } from 'react';

import type { Nutrients } from '@entities/recipe';

type Meal = { id: string; title: string; nutrition: Nutrients };
export function useDiaryModel() {
    const [goal, setGoal] = useState({
        name: 'Поддержание веса',
        nutrition: { kcal: 2170, protein: 136, fat: 72, carbs: 244 },
    });
    const [meals, setMeals] = useState<Meal[]>([
        {
            id: 'breakfast',
            title: 'Завтрак',
            nutrition: { kcal: 410, protein: 16, fat: 16, carbs: 48 },
        },
        { id: 'lunch', title: 'Обед', nutrition: { kcal: 630, protein: 40, fat: 22, carbs: 68 } },
        { id: 'dinner', title: 'Ужин', nutrition: { kcal: 420, protein: 26, fat: 16, carbs: 45 } },
    ]);
    function add(title: string, nutrition: Nutrients) {
        const meal = { id: crypto.randomUUID(), title, nutrition };
        setMeals((prev) => [...prev, meal]);
    }
    function remove(id: string) {
        setMeals((prev) => prev.filter((i) => i.id !== id));
    }
    return { goal, setGoal, meals, add, remove };
}
export const DiaryContext = createContext<ReturnType<typeof useDiaryModel> | null>(null);
export function useDiary(): ReturnType<typeof useDiaryModel> {
    const value = useContext(DiaryContext);
    if (!value) throw new Error('Требуется DiaryProvider');
    return value;
}
