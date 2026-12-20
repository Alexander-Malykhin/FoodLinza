import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { Alert } from '@shared/ui/alert';
import { Badge } from '@shared/ui/badge';
import { Container } from '@shared/ui/container';
import { Logo } from '@shared/ui/logo';
import { ProgressBar } from '@shared/ui/progress-bar';

it('показывает один доступный логотип и метку внутри контейнера', () => {
    render(
        <Container>
            <Logo />
            <Badge>Популярный выбор</Badge>
        </Container>,
    );
    expect(screen.getByRole('img')).toHaveAccessibleName('FoodLinza');
    expect(screen.getByText('Популярный выбор')).toBeVisible();
});

it('различает сообщение об успехе и срочную ошибку', () => {
    render(
        <>
            <Alert variant="success" title="Рецепт сохранён">
                Откройте профиль
            </Alert>
            <Alert variant="error" title="Блюдо не распознано">
                Выберите другое фото
            </Alert>
        </>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Рецепт сохранён');
    expect(screen.getByRole('status')).toHaveTextContent('Откройте профиль');
    expect(screen.getByRole('alert')).toHaveTextContent('Блюдо не распознано');
    expect(screen.getByRole('alert')).toHaveTextContent('Выберите другое фото');
});

it.each([
    [2, 8, 2, 8],
    [0, 8, 0, 8],
    [-1, 8, 0, 8],
    [9, 8, 8, 8],
    [1, 0, 0, 1],
    [Number.NaN, 8, 0, 8],
    [1, Number.POSITIVE_INFINITY, 0, 1],
])(
    'отображает допустимый прогресс при значении %s и максимуме %s',
    (value, max, expected, limit) => {
        render(<ProgressBar label="Покупки" value={value} max={max} />);
        const bar = screen.getByRole('progressbar', { name: 'Покупки' });
        expect(bar).toHaveValue(expected);
        expect(bar).toHaveProperty('max', limit);
    },
);
