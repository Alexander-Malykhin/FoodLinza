import { recipeRules as rules, type Recipe } from '@entities/recipe';
import type { FieldErrors } from '@shared/api';
import { readText } from '@shared/lib/form';

type Row = { key: string };
export function recipeEditor(recipe: Recipe, products: (Row & { group: string })[], steps: Row[]) {
    function validate(data: FormData): FieldErrors {
        const errors: FieldErrors = {
            title: rules.title(readText(data, 'title')),
            minutes: rules.minutes(readText(data, 'minutes')),
            portions: rules.portions(readText(data, 'portions')),
        };
        for (const { key } of products) {
            for (const field of ['product', 'amount', 'unit'] as const)
                errors[field + key] = rules[field](readText(data, field + key));
        }
        for (const { key } of steps)
            errors['step' + key] = rules.step(readText(data, 'step' + key));
        return errors;
    }
    function read(data: FormData): Recipe {
        const value = (key: string) => readText(data, key).trim();
        return {
            ...recipe,
            title: value('title'),
            minutes: Number(value('minutes')),
            portions: Number(value('portions')),
            ingredients: products.map(({ key, group }) => ({
                group,
                name: value('product' + key),
                unit: value('unit' + key),
                amount: Number(value('amount' + key)),
            })),
            steps: steps.map((s) => value('step' + s.key)),
        };
    }
    return { validate, read };
}
