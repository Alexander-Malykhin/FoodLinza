import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';

import { App } from '@app/App';

function renderHome() {
    return render(
        <MemoryRouter>
            <App />
        </MemoryRouter>,
    );
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
});

it('сохраняет паузу живого фона при смене страницы и при следующем открытии', async () => {
    const user = userEvent.setup();
    const page = renderHome();
    const pause = { name: 'Остановить живой фон', pressed: false };
    const resume = { name: 'Включить живой фон', pressed: true };
    await user.click(screen.getByRole('button', pause));
    await user.click(screen.getByRole('link', { name: 'Войти' }));
    expect(await screen.findByRole('textbox', { name: /почт|email/i })).toBeVisible();
    expect(screen.getByRole('button', resume)).toBeVisible();
    page.unmount();
    renderHome();
    await user.click(screen.getByRole('button', resume));
    expect(screen.getByRole('button', pause)).toBeVisible();
});

it('позволяет остановить движение, даже если браузер запрещает запись настроек', async () => {
    const user = userEvent.setup();
    renderHome();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Запись запрещена', 'SecurityError');
    });
    await user.click(screen.getByRole('button', { name: 'Остановить живой фон' }));
    expect(screen.getByRole('button', { name: 'Включить живой фон' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Остановить живой фон' })).toHaveFocus();
});

it('меняет активный шаг указателем и клавиатурой без перехода на другую страницу', async () => {
    const user = userEvent.setup();
    renderHome();
    const first = screen.getByRole('button', { name: /Выберите фото блюда/ });
    const second = screen.getByRole('button', { name: /Разложим всё по полочкам/ });
    expect(first).toHaveAttribute('aria-pressed', 'true');
    await user.hover(second);
    expect(second).toHaveAttribute('aria-pressed', 'true');
    await user.click(second);
    await user.tab({ shift: true });
    expect(first).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(second).toHaveAttribute('aria-pressed', 'false');
});

it('открывает и закрывает ответ без ожидания анимации', async () => {
    const user = userEvent.setup();
    renderHome();
    const question = screen.getByText('Можно загрузить видео?');
    const answer = screen.getByText(/Пока рецепт можно получить по фото/);
    expect(answer).not.toBeVisible();
    await user.click(question);
    expect(answer).toBeVisible();
    await user.click(question);
    expect(answer).not.toBeVisible();
    expect(question).toHaveFocus();
});

it('при переходе из нижнего меню на главную отключает наблюдение за высотой страницы', async () => {
    const user = userEvent.setup();
    const observed = new Set<Element>();
    vi.stubGlobal(
        'ResizeObserver',
        class {
            private target?: Element;

            observe(target: Element) {
                this.target = target;
                observed.add(target);
            }

            disconnect() {
                if (this.target) observed.delete(this.target);
            }
        },
    );
    render(
        <MemoryRouter initialEntries={['/nutrition']}>
            <App />
        </MemoryRouter>,
    );
    const navigation = screen.getByRole('navigation', { name: 'Быстрый доступ' });
    expect(observed.size).toBeGreaterThan(0);
    await user.click(within(navigation).getByRole('link', { name: 'Главная' }));
    expect(await screen.findByRole('heading', { name: /От фото/ })).toBeVisible();
    expect(navigation).not.toBeInTheDocument();
    expect(observed.size).toBe(0);
});

it('освобождает наблюдателей при уходе с главной до прокрутки', () => {
    const observed = new Set<Element>();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            private targets = new Set<Element>();

            observe(target: Element) {
                observed.add(target);
                this.targets.add(target);
            }

            disconnect() {
                for (const target of this.targets) observed.delete(target);
                this.targets.clear();
            }
        },
    );
    const page = renderHome();
    expect(observed.size).toBeGreaterThan(0);
    page.unmount();
    expect(observed.size).toBe(0);
});
