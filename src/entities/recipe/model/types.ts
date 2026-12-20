import type { DishImage } from '@shared/config/images';

export type Nutrients = { kcal: number; protein: number; fat: number; carbs: number };
export type Ingredient = { name: string; amount: number; unit: string; group: string };
export type Recipe = {
    id: string;
    image: DishImage;
    title: string;
    description: string;
    minutes: number;
    portions: number;
    ingredients: Ingredient[];
    steps: string[];
    nutrition: Nutrients;
};
