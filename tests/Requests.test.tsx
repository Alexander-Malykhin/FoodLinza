import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';

import { App } from '@app/App';
import { ApiError } from '@shared/api';

import { demoAuthApi } from '../src/features/auth/api/auth';
import { demoRecipeApi } from '../src/entities/recipe/api/recipes';

afterEach(() => {
    vi.restoreAllMocks();
});
function deferred() {
    let resolve: () => void = () => undefined;
    let reject: (cause: unknown) => void = () => undefined;
    const promise = new Promise<void>((success, fail) => {
        resolve = success;
        reject = fail;
    });
    return { promise, resolve, reject };
}

it('показывает ожидание, не дублирует запрос и даёт исправить серверную ошибку', async () => {
    const user = userEvent.setup();
    const response = deferred();
    const recover = vi.spyOn(demoAuthApi, 'recover').mockReturnValueOnce(response.promise);
    render(
        <MemoryRouter initialEntries={['/recover']}>
            <App />
        </MemoryRouter>,
    );
    const email = await screen.findByLabelText('Электронная почта');
    await user.type(email, 'test@example.org');
    const send = screen.getByRole('button', { name: 'Отправить ссылку' });
    await user.click(send);
    expect(send).toBeDisabled();
    expect(send).toHaveAttribute('aria-busy', 'true');
    fireEvent.submit(send);
    expect(recover).toHaveBeenCalledOnce();
    await act(async () =>
        response.reject(new ApiError('http', 422, { email: 'Проверьте адрес.' })),
    );
    expect(email).toHaveValue('test@example.org');
    expect(email).toHaveAccessibleDescription('Проверьте адрес.');
    expect(send).toBeEnabled();
    await user.type(email, 'g');
    expect(email).toBeValid();
    await user.click(send);
    expect(await screen.findByRole('status')).toHaveTextContent('не отправляется');
});

it('отменяет неактуальную отправку при смене маршрута', async () => {
    const user = userEvent.setup();
    const response = deferred();
    const recover = vi.spyOn(demoAuthApi, 'recover').mockReturnValueOnce(response.promise);
    render(
        <MemoryRouter initialEntries={['/recover']}>
            <App />
        </MemoryRouter>,
    );
    await user.type(await screen.findByLabelText('Электронная почта'), 'test@example.org');
    await user.click(screen.getByRole('button', { name: 'Отправить ссылку' }));
    await user.click(screen.getByRole('link', { name: 'Вернуться ко входу' }));
    await screen.findByRole('heading', { name: 'С возвращением' });
    expect(recover.mock.calls[0][1].aborted).toBe(true);
    await act(async () => response.resolve());
    expect(screen.queryByRole('alert')).toBeNull();
});
it('после сетевого сбоя повторно загружает каталог и показывает пустой результат', async () => {
    const user = userEvent.setup();
    const read = vi
        .spyOn(demoRecipeApi, 'list')
        .mockRejectedValueOnce(new ApiError('network'))
        .mockResolvedValueOnce([]);
    render(
        <MemoryRouter initialEntries={['/recipes']}>
            <App />
        </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Нет соединения');
    await user.click(screen.getByRole('button', { name: 'Повторить загрузку' }));
    expect(await screen.findByText(/ничего не нашлось/)).toBeVisible();
    expect(read).toHaveBeenCalledTimes(2);
});
