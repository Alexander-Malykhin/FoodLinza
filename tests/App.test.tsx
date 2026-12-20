import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import { App } from '@app/App';

it('показывает HomePage на корневом маршруте', () => {
    render(
        <MemoryRouter initialEntries={['/']}>
            <App />
        </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: /От фото/ })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Получить рецепт по фото' })).toHaveAttribute(
        'href',
        '/upload',
    );
    expect(screen.queryByRole('link', { name: 'UI kit' })).not.toBeInTheDocument();
});

it('возвращает пользователя с удалённого маршрута предпросмотра на главную', async () => {
    const user = userEvent.setup();
    render(
        <MemoryRouter initialEntries={['/ui-kit']}>
            <App />
        </MemoryRouter>,
    );

    expect(
        await screen.findByRole('heading', { name: 'Страница не найдена', level: 1 }),
    ).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'UI kit' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'На главную' }));
    expect(await screen.findByRole('heading', { level: 1, name: /От фото/ })).toBeVisible();
});
