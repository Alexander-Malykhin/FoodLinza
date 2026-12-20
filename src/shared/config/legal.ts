export const LEGAL = {
    privacy: {
        path: '/privacy-policy',
        title: 'Политика конфиденциальности',
        description:
            'Как FoodLinza обрабатывает данные в деморежиме, что остаётся на устройстве и как это удалить.',
        version: '0.1',
        date: '2026-12-20',
    },
    consent: {
        path: '/personal-data-consent',
        title: 'Согласие на обработку персональных данных',
        description:
            'Проект отдельного согласия для демопрофиля FoodLinza, его срок и порядок отзыва.',
        version: '0.1',
        date: '2026-12-20',
    },
    terms: {
        path: '/terms-of-service',
        title: 'Пользовательское соглашение',
        description:
            'Условия использования демонстрационной версии FoodLinza и ограничения её функций.',
        version: '0.1',
        date: '2026-12-20',
    },
} as const;

export type LegalId = keyof typeof LEGAL;
export const LEGAL_IDS = ['privacy', 'consent', 'terms'] as const satisfies readonly LegalId[];
