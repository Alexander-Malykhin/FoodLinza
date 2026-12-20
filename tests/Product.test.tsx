import { StrictMode } from 'react';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';

import { App } from '@app/App';
import { LEGAL } from '@shared/config/legal';

import { demoAuthApi } from '../src/features/auth/api/auth';

// jsdom не открывает модальные окна. Нативный фокус и Escape проверяем в браузере.
beforeAll(() => {
    Object.defineProperties(HTMLDialogElement.prototype, {
        showModal: {
            configurable: true,
            value(this: HTMLDialogElement) {
                this.open = true;
            },
        },
        close: {
            configurable: true,
            value(this: HTMLDialogElement) {
                this.open = false;
            },
        },
    });
    return () => {
        Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
        Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
    };
});
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.dataset.theme = 'system';
});
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const link = (name: string) => screen.getByRole('link', { name });
const heading = (name: string | RegExp) => screen.findByRole('heading', { name, level: 1 });
async function visit(path: string) {
    const user = userEvent.setup();
    const result = render(
        <StrictMode>
            <MemoryRouter initialEntries={[path]}>
                <App />
            </MemoryRouter>
        </StrictMode>,
    );
    await screen.findByRole('heading', { level: 1 }, { timeout: 3000 });
    return { user, unmount: result.unmount };
}

it('показывает условия выбранного тарифа без оплаты и закрывает диалог', async () => {
    const { user } = await visit('/plans');
    await user.click(button(/Выбрать тариф «6 месяцев»/));
    const dialog = screen.getByRole('dialog', { name: /6 месяцев/ });
    expect(dialog).toHaveTextContent('Оплата не подключена');
    await user.click(within(dialog).getByRole('button', { name: 'Закрыть' }));
    expect(dialog).not.toBeInTheDocument();
});

it('фильтрует истории, показывает пустую ленту, восстанавливает закладки и создаёт подборку', async () => {
    const { user, unmount } = await visit('/feed');
    await user.click(button('Новости'));
    expect(screen.getByRole('status')).toHaveTextContent('Свежих новостей пока нет');
    await user.click(button('Советы'));
    expect(screen.queryByText('Ужин в вашем ритме')).not.toBeInTheDocument();
    await user.click(button(/Сохранить в коллекции · Тост/));
    unmount();
    await visit('/collections');
    expect(screen.getByRole('heading', { name: /Тост с авокадо/ })).toBeVisible();
    await user.click(button('Создать коллекцию'));
    await user.type(screen.getByLabelText('Название коллекции'), 'Утро');
    await user.click(button('Сохранить коллекцию'));
    expect(link('Утро · 1')).toHaveAttribute('aria-current', 'page');
    await user.click(button('Изменить коллекцию'));
    await user.click(button('Удалить коллекцию'));
    await user.click(button(/Подтвердить удаление/));
    expect(screen.queryByRole('link', { name: 'Утро · 1' })).not.toBeInTheDocument();
    await user.click(button(/Сохранить в коллекции · Тост/));
    expect(await heading('Здесь скоро будет вкусно.')).toBeVisible();
});
it('игнорирует повреждённые закладки и даёт найти рецепт по ингредиенту', async () => {
    localStorage.setItem('foodlinza.bookmarks.v1', '{');
    const { user } = await visit('/recipes');
    const search = screen.getByRole('searchbox', { name: 'Поиск' });
    await user.type(search, 'миндаль');
    expect(screen.getByRole('heading', { name: /Овсянка/ })).toBeVisible();
    expect(screen.queryByRole('heading', { name: /Паста/ })).not.toBeInTheDocument();
    await user.type(search, 'х');
    await user.click(button('Сбросить фильтры'));
    expect(search).toHaveValue('');
});
it('не создаёт учётную запись и не сохраняет пароль и почту при пробном входе', async () => {
    const { user } = await visit('/login');
    await user.type(screen.getByLabelText('Электронная почта'), 'demo@example.org');
    await user.type(screen.getByLabelText('Пароль'), 'test-only');
    await user.click(screen.getByRole('checkbox', { name: 'Запомнить меня' }));
    await user.click(button('Войти'));
    expect(await heading('Ваша кулинарная история')).toBeVisible();
    expect(JSON.stringify(localStorage)).not.toMatch(/test-only|demo@example/);
    await user.click(link('Настройки'));
    await heading('Настройки');
    expect(screen.getByLabelText('Электронная почта')).toHaveValue('demo@example.org');
    await user.click(button('Выйти из демопрофиля'));
    expect(await heading(/От фото/)).toBeVisible();
    expect(localStorage.getItem('foodlinza.demo.v1')).toBeNull();
});
it('обрабатывает регистрацию и сохранение персональных настроек', async () => {
    const { user } = await visit('/register');
    await user.type(screen.getByLabelText('Имя'), 'Алиса');
    await user.type(screen.getByLabelText('Электронная почта'), 'test@example.org');
    await user.type(screen.getByLabelText('Пароль'), 'test-only1');
    await user.type(screen.getByLabelText('Повторите пароль'), 'test-only1');
    const register = vi.spyOn(demoAuthApi, 'register');
    const terms = screen.getByRole('checkbox', { name: /Принимаю пользовательское соглашение/ });
    const consent = screen.getByRole('checkbox', { name: /Даю согласие/ });
    expect(terms).not.toBeChecked();
    expect(consent).not.toBeChecked();
    await user.click(terms);
    await user.click(button('Создать аккаунт'));
    expect(register).not.toHaveBeenCalled();
    expect(consent).toHaveFocus();
    expect(consent).toHaveAccessibleDescription(/Подтвердите согласие/);
    await user.keyboard('[Space]');
    expect(consent).toBeValid();
    const before = Date.now();
    await user.click(button('Создать аккаунт'));
    expect(register).toHaveBeenCalledTimes(1);
    const [submission] = register.mock.calls[0];
    expect(submission).toMatchObject({
        termsAccepted: true,
        consent: true,
        consentVersion: LEGAL.consent.version,
    });
    expect(Date.parse(submission.consentProvidedAt)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(submission.consentProvidedAt)).toBeLessThanOrEqual(Date.now());
    expect(JSON.stringify(localStorage)).not.toMatch(/test@example|test-only1|consentProvidedAt/);
    expect(await screen.findByRole('heading', { name: 'Алиса' })).toBeVisible();
    await user.click(link('Настройки'));
    await heading('Настройки');
    await user.type(screen.getByLabelText('Имя'), ' Тест');
    await user.click(screen.getByRole('switch'));
    await user.click(button('Сохранить изменения'));
    await user.click(link('Вернуться в профиль'));
    expect(await screen.findByRole('heading', { name: 'Алиса Тест' })).toBeVisible();
    await user.click(link('Настройки'));
    expect(await screen.findByRole('switch')).not.toBeChecked();
});
it('проверяет почту и не обещает отправку письма', async () => {
    const { user } = await visit('/recover');
    const field = screen.getByLabelText('Электронная почта');
    await user.type(field, 'oops');
    expect(field).toBeInvalid();
    await user.type(field, '@example.org');
    await user.click(button('Отправить ссылку'));
    expect(screen.getByRole('status')).toHaveTextContent('не отправляется');
    await user.click(link('Вернуться ко входу'));
    expect(await heading('С возвращением')).toBeVisible();
});
it('отклоняет чужой формат, пустой и слишком большой файл до предпросмотра', async () => {
    await visit('/upload');
    const input = screen.getByLabelText('Файл фотографии');
    for (const file of [
        new File(['test'], 'test.svg', { type: 'image/svg+xml' }),
        new File([], 'empty.jpg', { type: 'image/jpeg' }),
        new File([new Uint8Array(10485761)], 'big.png', { type: 'image/png' }),
    ]) {
        fireEvent.change(input, { target: { files: [file] } });
        expect(screen.getByRole('alert')).toBeVisible();
        expect(screen.queryByRole('button', { name: 'Распознать блюдо' })).not.toBeInTheDocument();
    }
});
it('показывает этапы и ошибку распознавания, разрешает повтор и отмену', async () => {
    const { user } = await visit('/upload');
    await user.click(button('Попробовать на примере'));
    vi.useFakeTimers();
    await act(async () => {
        fireEvent.click(button('Показать пример ошибки'));
    });
    expect(screen.getByRole('progressbar')).toHaveValue(0);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole('heading', { name: 'Не удалось распознать блюдо' })).toBeVisible();
    fireEvent.click(button('Попробовать снова'));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(screen.getByRole('progressbar')).toHaveValue(22);
    await act(async () => {
        fireEvent.click(link('Отменить'));
    });
    expect(button('Выбрать фото')).toBeEnabled();
});
it('пересчитывает количество с ограничением и добавляет только недостающие продукты', async () => {
    const { user } = await visit('/recipe/pasta');
    await user.click(button('Уменьшить порции'));
    expect(button('Уменьшить порции')).toBeDisabled();
    expect(screen.getByText('90 г')).toBeVisible();
    await user.click(button('Увеличить порции'));
    await user.click(button('Увеличить порции'));
    expect(screen.getByText('270 г')).toBeVisible();
    await user.click(screen.getByRole('checkbox', { name: 'Тальятелле' }));
    await user.click(button('Добавить в список покупок'));
    await user.click(link('Открыть список покупок'));
    await heading('Всё для вкусного ужина');
    expect(screen.queryByRole('checkbox', { name: 'Тальятелле' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Сливки' })).toBeVisible();
});
it('сохраняет правки ингредиентов и шагов после удаления соседних строк', async () => {
    const { user } = await visit('/recipe/pasta/edit');
    const name = screen.getByLabelText('Название рецепта');
    await user.clear(name);
    await user.type(name, 'Мини-паста');
    await user.click(button('Удалить продукт 1'));
    await user.click(button('Удалить шаг 1'));
    await user.click(button('Добавить продукт'));
    await user.type(screen.getByLabelText('Продукт 7'), 'Перец');
    await user.click(button('Сохранить рецепт'));
    expect(await heading('Мини-паста')).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Перец' })).toBeVisible();
    expect(screen.queryByText('Тальятелле')).not.toBeInTheDocument();
    expect(screen.queryByText('Запеките томаты')).not.toBeInTheDocument();
    await user.click(link('Поделиться рецептом'));
    await heading('Вкусным стоит делиться');
    expect(screen.getByLabelText('Ссылка на рецепт')).toHaveValue(
        window.location.origin + '/recipe/pasta',
    );
    await user.click(button('Скопировать свой рецепт'));
    expect(await navigator.clipboard.readText()).toContain('Мини-паста');
});
it('предлагает ручное копирование при запрете буфера обмена', async () => {
    const { user } = await visit('/share/oats');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error());
    await user.click(button('Скопировать ссылку'));
    expect(await screen.findByLabelText(/Не удалось открыть буфер/)).toHaveValue(
        window.location.origin + '/recipe/oats',
    );
});
it('применяет цель только после расчёта, добавляет порцию в дневник и удаляет её', async () => {
    const { user } = await visit('/nutrition');
    await user.click(button('Похудение −15%'));
    expect(button('Применить к дневнику')).toBeDisabled();
    await user.click(button('Рассчитать калории и БЖУ'));
    await user.click(button('Применить к дневнику'));
    await heading('Баланс в каждом дне');
    const kcal = screen.getByRole('progressbar', { name: 'Калории' });
    expect(kcal).toHaveAttribute('max', '1850');
    expect(kcal).toHaveValue(1460);
    await user.click(button('Добавить в дневник'));
    expect(screen.getByText(/1 972/)).toBeVisible();
    await user.click(button(/Удалить из дневника · Паста/));
    expect(kcal).toHaveValue(1460);
    await user.click(button('Очистить состав'));
    expect(button('Добавить в дневник')).toBeDisabled();
});
it('пересчитывает порцию по граммам и не теряет точность при возврате к исходному весу', async () => {
    const { user } = await visit('/diary');
    const weight = screen.getByRole('spinbutton', { name: /Количество · Паста/ });
    await user.clear(weight);
    expect(button('Добавить в дневник')).toBeDisabled();
    await user.type(weight, '90');
    expect(screen.getByText('На порцию · 354 ккал')).toBeVisible();
    await user.clear(weight);
    await user.type(weight, '180');
    expect(screen.getByText('На порцию · 512 ккал')).toBeVisible();
    await user.click(button('Очистить состав'));
    await user.type(screen.getByRole('searchbox'), 'овсянка{Enter}');
    expect(screen.getByText('На порцию · 340 ккал')).toBeVisible();
    expect(screen.getByRole('progressbar', { name: 'Калории' })).toHaveValue(1460);
});
it('обновляет покупки с клавиатуры и показывает фактический состав в диалоге', async () => {
    const { user } = await visit('/shopping');
    await user.type(screen.getByLabelText('Добавить продукт'), 'Яблоко{Enter}');
    await user.click(screen.getByRole('checkbox', { name: 'Яблоко' }));
    expect(screen.getByText('3 из 9 куплено')).toBeVisible();
    await user.click(button('Поделиться'));
    expect(screen.getByRole('dialog')).toHaveTextContent('✓ Яблоко');
    await user.click(button('Закрыть'));
    await user.click(button('Удалить · Яблоко'));
    expect(screen.getByText('2 из 8 куплено')).toBeVisible();
});
it.each(['/recipe/missing', '/unknown'])('показывает путь возврата для %s', async (path) => {
    await visit(path);
    expect(await heading(/не найден/)).toBeVisible();
    expect(link(path === '/unknown' ? 'На главную' : 'Все рецепты')).toHaveAttribute(
        'href',
        path === '/unknown' ? '/' : '/recipes',
    );
});
it('связывает ошибки регистрации с полями и повторно проверяет подтверждение при смене пароля', async () => {
    const { user } = await visit('/register');
    const name = screen.getByLabelText('Имя');
    await user.click(button('Создать аккаунт'));
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription('Введите имя.');
    expect(screen.getByRole('checkbox', { name: /Принимаю/ })).toHaveAccessibleDescription(
        /Примите условия/,
    );
    expect(screen.getByRole('checkbox', { name: /Даю согласие/ })).toHaveAccessibleDescription(
        /Подтвердите согласие/,
    );
    const first = screen.getByLabelText('Пароль');
    const second = screen.getByLabelText('Повторите пароль');
    await user.type(first, 'abcdefg');
    expect(first).toHaveAccessibleDescription(/не менее 8/);
    await user.type(first, 'h');
    expect(first).toHaveAccessibleDescription(/буквы и цифры/);
    await user.type(first, '2');
    expect(first).toBeValid();
    await user.type(second, 'abcdefgh2');
    expect(second).toBeValid();
    await user.type(first, 'i');
    expect(second).toHaveAccessibleDescription('Пароли не совпадают.');
    await user.type(second, 'i');
    expect(second).toBeValid();
});
it('показывает ошибку почты после выхода из поля и сохраняет введённое при исправлении', async () => {
    const { user } = await visit('/recover');
    const email = screen.getByLabelText('Электронная почта');
    await user.type(email, 'hello@domain');
    expect(screen.queryByRole('alert')).toBeNull();
    await user.tab();
    expect(email).toHaveAccessibleDescription(/формате/);
    await user.type(email, '.net');
    expect(email).toHaveValue('hello@domain.net');
    expect(screen.queryByRole('alert')).toBeNull();
});
it('отмечает пустое имя, неверную почту и неподходящее фото профиля отдельно', async () => {
    const { user } = await visit('/settings');
    const name = screen.getByLabelText('Имя');
    const email = screen.getByLabelText('Электронная почта');
    await user.clear(name);
    await user.type(name, '   ');
    await user.clear(email);
    await user.type(email, 'нет');
    await user.click(button('Сохранить изменения'));
    expect(name).toHaveFocus();
    expect(email).toHaveAccessibleDescription(/формате/);
    expect(screen.queryByText(/Изменения сохранены/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Фото профиля'), {
        target: { files: [new File(['test'], 'test.svg', { type: 'image/svg+xml' })] },
    });
    expect(button('Изменить фото')).toHaveAccessibleDescription(/JPG и PNG/);
});
it('показывает отдельные ошибки динамических полей после удаления строки рецепта', async () => {
    const { user } = await visit('/recipe/pasta/edit');
    const amount = screen.getByLabelText('Количество 2');
    await user.clear(amount);
    await user.type(amount, '0.123');
    await user.click(button('Удалить продукт 1'));
    const step = screen.getByLabelText('Шаг 1');
    await user.clear(step);
    await user.click(button('Сохранить рецепт'));
    expect(screen.getByLabelText('Количество 1')).toHaveFocus();
    expect(amount).toHaveAccessibleDescription(/два знака/);
    expect(step).toHaveAccessibleDescription(/Опишите шаг/);
    expect(screen.getByLabelText('Название рецепта')).toHaveValue('Паста с томатами и базиликом');
});
it('сохраняет предыдущий расчёт до исправления параметров КБЖУ', async () => {
    const { user } = await visit('/nutrition');
    const age = screen.getByLabelText('Возраст, лет');
    const weight = screen.getByLabelText('Вес, кг');
    await user.clear(age);
    await user.type(age, '18');
    await user.clear(weight);
    await user.type(weight, '65.15');
    await user.click(button('Рассчитать калории и БЖУ'));
    expect(age).toHaveAccessibleDescription(/от 19 до 78/);
    expect(weight).toHaveAccessibleDescription(/один знак/);
    expect(button('Применить к дневнику')).toBeDisabled();
    await user.clear(age);
    await user.type(age, '19');
    await user.clear(weight);
    await user.type(weight, '65.1');
    await user.click(button('Рассчитать калории и БЖУ'));
    expect(button('Применить к дневнику')).toBeEnabled();
});
it('блокирует повторное добавление неизменённой порции и объясняет ошибку веса', async () => {
    const { user } = await visit('/diary');
    const add = button('Добавить в дневник');
    await user.dblClick(add);
    expect(add).toBeDisabled();
    const weight = screen.getByRole('spinbutton', { name: /Количество · Паста/ });
    await user.clear(weight);
    expect(weight).toHaveAccessibleDescription('Введите число.');
    await user.type(weight, '100');
    expect(add).toBeEnabled();
});
it('отклоняет пробелы в покупках и не добавляет пустой продукт', async () => {
    const { user } = await visit('/shopping');
    const input = screen.getByLabelText('Добавить продукт');
    await user.type(input, '   {Enter}');
    expect(input).toHaveAccessibleDescription('Введите название продукта.');
    await user.type(input, 'Груша{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Груша' })).toBeVisible();
    expect(input).toHaveValue('');
});
it('не создаёт подборку без названия или без выбранных рецептов', async () => {
    localStorage.setItem('foodlinza.bookmarks.v1', '["toast"]');
    const { user } = await visit('/collections');
    await user.click(button('Создать коллекцию'));
    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);
    await user.click(button('Сохранить коллекцию'));
    expect(checkbox).toHaveAccessibleDescription('Выберите хотя бы один рецепт.');
    expect(screen.getByLabelText('Название коллекции')).toHaveAccessibleDescription(
        /Укажите название/,
    );
});

it.each([
    ['/privacy-policy', 'Политика конфиденциальности'],
    ['/personal-data-consent', 'Согласие на обработку персональных данных'],
    ['/terms-of-service', 'Пользовательское соглашение'],
])(
    'открывает проект документа %s напрямую и связывает оглавление с разделами',
    async (path, title) => {
        await visit(path);
        expect(await heading(title)).toBeVisible();
        expect(screen.getByText('Проект')).toBeVisible();
        expect(screen.getByText(/Версия 0\.1/)).toBeVisible();
        const toc = within(screen.getByRole('navigation', { name: 'Содержание' }));
        for (const entry of toc.getAllByRole('link')) {
            const id = entry.getAttribute('href')?.slice(1);
            const target = document.getElementById(id ?? '');
            expect(target).toBeVisible();
            expect(target).toHaveTextContent(entry.textContent?.replace(/^\d+\s*/, '') ?? '');
            expect(target).not.toBe(screen.getByRole('main'));
            expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
        }
        expect(screen.queryByRole('navigation', { name: 'Быстрый доступ' })).toBeNull();
        expect(
            within(screen.getByRole('contentinfo')).getByRole('link', { name: title }),
        ).toHaveAttribute('href', path);
    },
);

it('даёт открыть три документа из регистрации без потери ввода и перейти из подвала', async () => {
    const { user } = await visit('/register');
    const form = within(screen.getByRole('main'));
    for (const path of ['/privacy-policy', '/personal-data-consent', '/terms-of-service']) {
        const doc = form.getAllByRole('link').find((link) => link.getAttribute('href') === path);
        expect(doc).toHaveAttribute('target', '_blank');
        expect(doc).toHaveAttribute('rel', 'noopener noreferrer');
    }
    await user.click(
        within(screen.getByRole('contentinfo')).getByRole('link', {
            name: 'Политика конфиденциальности',
        }),
    );
    expect(await heading('Политика конфиденциальности')).toBeVisible();
    await user.click(
        within(screen.getByRole('navigation', { name: 'Другие документы' })).getByRole('link', {
            name: 'Пользовательское соглашение',
        }),
    );
    expect(await heading('Пользовательское соглашение')).toBeVisible();
});

it('оставляет мобильное меню на месте при переходах и отмечает текущий раздел', async () => {
    const { user } = await visit('/shopping');
    const nav = screen.getByRole('navigation', { name: 'Быстрый доступ' });
    const item = (name: string) => within(nav).getByRole('link', { name });
    const main = screen.getByRole('main');
    expect(item('Покупки')).toHaveAttribute('aria-current', 'page');
    await user.click(item('Лента'));
    expect(await heading(/Идеи/)).toBeVisible();
    expect(item('Лента')).toHaveAttribute('aria-current', 'page');
    expect(item('Покупки')).not.toHaveAttribute('aria-current');
    await user.click(item('Профиль'));
    await heading('Ваша кулинарная история');
    await user.click(button('Избранное'));
    await user.click(item('Профиль'));
    expect(button('Избранное')).toHaveAttribute('aria-pressed', 'true');
    await user.click(link('Настройки'));
    await heading('Настройки');
    expect(item('Профиль')).toHaveAttribute('aria-current', 'page');
    expect(nav).toBeInTheDocument();
    expect(main).toHaveFocus();
    await user.click(item('Главная'));
    await screen.findByRole('heading', { level: 1 });
    expect(nav).not.toBeInTheDocument();
});

it('не создаёт профиль только с согласием на данные, позволяет независимо отменить его', async () => {
    const { user } = await visit('/register');
    const consent = screen.getByRole('checkbox', { name: /Даю согласие/ });
    const terms = screen.getByRole('checkbox', { name: /Принимаю/ });
    await user.click(consent);
    await user.click(button('Создать аккаунт'));
    expect(terms).toBeInvalid();
    expect(consent).toBeValid();
    expect(terms).toHaveAccessibleDescription('Примите условия деморежима.');
    await user.click(terms);
    await user.click(consent);
    expect(terms).toBeValid();
    expect(consent).toBeInvalid();
    expect(consent).toHaveAccessibleDescription(/Подтвердите согласие/);
});

it.each([
    '/login',
    '/recover',
    '/upload',
    '/settings',
    '/nutrition',
    '/diary',
    '/recipes',
    '/shopping',
    '/recipe/pasta/edit',
])('даёт открыть политику на месте ввода данных на %s', async (path) => {
    await visit(path);
    const policy = within(screen.getByRole('main')).getByRole('link', {
        name: /Политика конфиденциальности/,
    });
    expect(policy).toHaveAttribute('href', '/privacy-policy');
    expect(policy).toHaveAttribute('target', '_blank');
});

it('сохраняет фокус и ошибку редактируемого продукта при удалении соседнего', async () => {
    const { user } = await visit('/diary');
    const tomato = () => screen.getByRole('spinbutton', { name: /Количество · Томаты черри/ });
    await user.clear(tomato());
    expect(tomato()).toHaveFocus();
    fireEvent.click(button('Убрать Паста'));
    expect(tomato()).toHaveFocus();
    expect(tomato()).toHaveAccessibleDescription('Введите число.');
});

it('показывает выбор темы и снимает ошибку формата после исправления почты в настройках', async () => {
    const { user } = await visit('/settings');
    expect(screen.getByRole('group', { name: 'Тема интерфейса' })).toBeVisible();
    const email = screen.getByLabelText('Электронная почта');
    await user.clear(email);
    await user.type(email, 'test');
    await user.tab();
    expect(email).toBeInvalid();
    await user.type(email, '@example.org');
    expect(email).toBeValid();
});

it('уменьшает прогресс покупок до нуля при снятии отметок и позволяет отметить товар снова', async () => {
    const { user } = await visit('/shopping');
    const progress = screen.getByRole('progressbar', { name: 'Покупки' });
    expect(progress).toHaveValue(2);
    await user.click(screen.getByRole('checkbox', { name: 'Томаты черри' }));
    expect(progress).toHaveValue(1);
    const pasta = screen.getByRole('checkbox', { name: 'Паппарделле' });
    await user.click(pasta);
    expect(progress).toHaveValue(0);
    expect(pasta).not.toBeChecked();
    await user.click(pasta);
    expect(progress).toHaveValue(1);
});
