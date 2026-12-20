import { recipeRules } from '@entities/recipe';
import type { FieldErrors } from '@shared/api';
import { numberError, readText } from '@shared/lib/form';

import { ACTIVITIES } from './calculate';

export function validateCalculator(data: FormData): FieldErrors {
    return {
        age: numberError(readText(data, 'age'), 19, 78),
        height: numberError(readText(data, 'height'), 120, 230),
        weight: numberError(readText(data, 'weight'), 35, 300, 1),
        activity: ACTIVITIES.some((option) => option.value === data.get('activity'))
            ? undefined
            : 'Выберите уровень активности.',
    };
}
export function validateMeal(
    title: string,
    portions: string,
    rows: readonly { quantity: string }[],
) {
    const name = recipeRules.title(title);
    const size = recipeRules.portions(portions);
    const weights = rows.map(({ quantity }) => numberError(quantity, 0.1, 10000, 1));
    return {
        name,
        size,
        weights,
        valid: !name && !size && !weights.some(Boolean) && rows.length > 0,
    };
}
