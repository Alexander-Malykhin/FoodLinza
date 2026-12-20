import { expect, it } from 'vitest';

import { DEMO_RECIPES } from './demo';
import { decodeRecipes } from './recipes';

it('отличает пустой каталог от повреждённой записи', () => {
    expect(decodeRecipes([])).toEqual([]);
    const recipe = DEMO_RECIPES[0];
    for (const invalid of [
        null,
        [recipe, recipe],
        ...[
            { image: 'unknown' },
            { id: '../test' },
            { title: ' ' },
            { portions: 0 },
            { steps: [] },
            { ingredients: [{ name: 'тест' }] },
            { nutrition: { ...recipe.nutrition, kcal: -1 } },
        ].map((change) => [{ ...recipe, ...change }]),
    ]) {
        expect(() => decodeRecipes(invalid)).toThrow('invalid');
    }
});
