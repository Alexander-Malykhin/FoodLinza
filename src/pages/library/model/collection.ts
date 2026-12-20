import type { FieldErrors } from '@shared/api';
import { readText, requiredText } from '@shared/lib/form';

export function validateCollection(
    data: FormData,
    collections: { id: string; name: string }[],
    saved: string[],
    id?: string,
): FieldErrors {
    const name = readText(data, 'name').trim();
    const duplicate = collections.some(
        (c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase(),
    );
    const ids = data.getAll('recipe');
    return {
        name:
            requiredText(name, 50, 'Укажите название коллекции.') ||
            (duplicate ? 'Это название уже занято.' : undefined),
        recipe:
            ids.length && ids.every((value) => typeof value === 'string' && saved.includes(value))
                ? undefined
                : 'Выберите хотя бы один рецепт.',
    };
}
