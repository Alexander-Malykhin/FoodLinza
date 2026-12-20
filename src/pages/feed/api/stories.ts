import type { DishImage } from '@shared/config/images';

type Story = { id: string; category: string; title: string; detail: string };
export const WEEKLY_STORY = {
    id: 'pasta',
    title: 'Паста, ради которой хочется остаться дома.',
    intro: 'Томаты, базилик и свободный вечер. Иногда лучшим планом становится ужин на своей кухне.',
    image: 'pasta' satisfies DishImage,
} as const;
export const STORIES: Story[] = [
    {
        id: 'oats',
        category: 'Рецепты',
        title: 'Завтрак, который не торопит',
        detail: 'Овсянка с ягодами и орехами · 4 минуты',
    },
    {
        id: 'toast',
        category: 'Советы',
        title: 'Что добавить к любимому тосту',
        detail: 'Пять простых идей · 3 минуты',
    },
    {
        id: 'salmon',
        category: 'Рецепты',
        title: 'Ужин в вашем ритме',
        detail: 'Лосось и сезонные овощи · 5 минут',
    },
];
