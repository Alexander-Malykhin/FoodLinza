import { recipeRules } from '@entities/recipe';
import { readText } from '@shared/lib/form';

export function validateProduct(data: FormData) {
    return { product: recipeRules.product(readText(data, 'product')) };
}
