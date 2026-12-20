import type { ReactElement } from 'react';

import { useLocation, useParams } from 'react-router';

import { useLibrary } from '@entities/recipe';
import { IMAGES } from '@shared/config/images';
import { LEGAL } from '@shared/config/legal';

const DESCRIPTIONS: Record<string, string> = {
    ...Object.fromEntries(Object.values(LEGAL).map(({ path, description }) => [path, description])),
    '/': 'Соберите свою книгу рецептов, спланируйте питание и покупки в FoodLinza.',
    '/plans': 'Сравните сроки подписки и стоимость доступа к возможностям FoodLinza.',
    '/feed': 'Идеи для повседневных завтраков и ужинов, рецепты и полезные советы.',
    '/collections': 'Сохранённые рецепты и подборки вашей кухни.',
    '/recipes': 'Найдите рецепт по названию блюда или ингредиентам.',
    '/login': 'Вход в демонстрационный профиль FoodLinza.',
    '/register': 'Создание демонстрационного профиля FoodLinza.',
    '/recover': 'Форма восстановления доступа к FoodLinza в демонстрационном режиме.',
    '/upload': 'Выберите фотографию блюда и посмотрите пример составления рецепта.',
    '/recognition': 'Этапы составления рецепта по фотографии в деморежиме.',
    '/nutrition': 'Рассчитайте ориентир по калориям, белкам, жирам и углеводам.',
    '/diary': 'Дневник питания и расчёт состава порции по ингредиентам.',
    '/shopping': 'Соберите список продуктов из рецептов и отмечайте покупки.',
    '/profile': 'Ваши рецепты, сохранённые блюда и история просмотров.',
    '/settings': 'Профиль, оформление, цели питания и уведомления FoodLinza.',
};
export function PageMetadata(): ReactElement {
    const { pathname } = useLocation();
    const { id } = useParams();
    const original = useLibrary().recipes.find((r) => r.id === id);
    const details = original && pathname === '/recipe/' + original.id;
    let description = DESCRIPTIONS[pathname] ?? 'Запрошенная страница FoodLinza не найдена.';
    if (original) {
        if (details) description = original.description;
        else
            description = pathname.startsWith('/share/')
                ? 'Скопируйте ссылку на рецепт блюда «' + original.title + '».'
                : 'Редактирование состава и приготовления блюда «' + original.title + '».';
    }
    return (
        <>
            <meta name="description" content={description} />
            {details && (
                <>
                    <meta property="og:title" content={original.title} />
                    <meta property="og:description" content={description} />
                    <meta property="og:type" content="article" />
                    <meta
                        property="og:url"
                        content={new URL(pathname, window.location.origin).href}
                    />
                    <meta
                        property="og:image"
                        content={new URL(IMAGES[original.image], window.location.origin).href}
                    />
                </>
            )}
        </>
    );
}
