import { ApiError, isRecord } from '@shared/api';
import { IMAGES } from '@shared/config/images';

import { recipeRules as rules } from '../model/rules';
import type { Ingredient, Recipe } from '../model/types';
import { DEMO_RECIPES } from './demo';

export type RecipeApi = {
    list: (signal: AbortSignal) => Promise<Recipe[]>;
    save: (recipe: Recipe, signal: AbortSignal) => Promise<Recipe>;
};

function text(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}
function isIngredient(item: unknown): item is Ingredient {
    return (
        isRecord(item) &&
        text(item.name) &&
        !rules.product(item.name) &&
        text(item.unit) &&
        !rules.unit(item.unit) &&
        text(item.group) &&
        typeof item.amount === 'number' &&
        !rules.amount(String(item.amount))
    );
}
function isRecipe(value: unknown): value is Recipe {
    if (!isRecord(value)) return false;
    const { id, image, title, description, minutes, portions, nutrition, ingredients, steps } =
        value;
    return (
        text(id) &&
        /^[a-z0-9_-]+$/i.test(id) &&
        text(image) &&
        Object.hasOwn(IMAGES, image) &&
        text(title) &&
        !rules.title(title) &&
        text(description) &&
        typeof minutes === 'number' &&
        !rules.minutes(String(minutes)) &&
        typeof portions === 'number' &&
        !rules.portions(String(portions)) &&
        isRecord(nutrition) &&
        ['kcal', 'fat', 'protein', 'carbs'].every((key) => {
            const amount = nutrition[key];
            return typeof amount === 'number' && Number.isFinite(amount) && amount >= 0;
        }) &&
        Array.isArray(ingredients) &&
        ingredients.length > 0 &&
        ingredients.every(isIngredient) &&
        Array.isArray(steps) &&
        steps.length > 0 &&
        steps.every((step) => text(step) && !rules.step(step))
    );
}
export function decodeRecipes(value: unknown): Recipe[] {
    if (
        !Array.isArray(value) ||
        !value.every(isRecipe) ||
        new Set(value.map((r) => r.id)).size !== value.length
    )
        throw new ApiError('invalid');
    return value;
}
export const demoRecipeApi: RecipeApi = {
    async list(signal) {
        signal.throwIfAborted();
        return decodeRecipes(DEMO_RECIPES);
    },
    async save(recipe, signal) {
        signal.throwIfAborted();
        if (!isRecipe(recipe)) throw new ApiError('invalid');
        return recipe;
    },
};
