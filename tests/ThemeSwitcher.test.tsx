import { StrictMode } from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';

import { ThemeSwitcher } from '@features/theme-switcher';

import html from '../index.html?raw';

const STORAGE_KEY = 'foodlinza.theme.v1';
const root = document.documentElement;

// Выполняем тот же скрипт, который браузер получает до подключения стилей.
function loadTheme() {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const script = page.head.querySelector('script:not([src])');
    const styles = page.head.querySelector('link[rel="stylesheet"]');
    if (
        !script ||
        !styles ||
        !(script.compareDocumentPosition(styles) & Node.DOCUMENT_POSITION_FOLLOWING)
    ) {
        throw new Error('Восстановление темы должно предшествовать таблице стилей');
    }

    root.dataset.theme = page.documentElement.dataset.theme;
    const bootstrap = document.createElement('script');
    bootstrap.textContent = script.textContent;
    document.head.append(bootstrap);
    bootstrap.remove();
}

function renderSwitcher() {
    return render(
        <StrictMode>
            <ThemeSwitcher />
        </StrictMode>,
    );
}

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(STORAGE_KEY);
    delete root.dataset.theme;
});

it.each([
    [null, 'system', 'Система'],
    ['unknown', 'system', 'Система'],
    ['system', 'system', 'Система'],
    ['light', 'light', 'Светлая'],
    ['dark', 'dark', 'Тёмная'],
])('применяет тему до запуска React при записи %s', (stored, mode, label) => {
    if (stored) localStorage.setItem(STORAGE_KEY, stored);
    loadTheme();
    expect(root).toHaveAttribute('data-theme', mode);

    renderSwitcher();
    expect(screen.getByRole('radio', { name: label })).toBeChecked();
});

it('сохраняет выбор с клавиатуры и восстанавливает его после перезагрузки', async () => {
    const user = userEvent.setup();
    loadTheme();
    const { unmount } = renderSwitcher();
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Система' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Тёмная' })).toBeChecked();
    expect(root).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');

    unmount();
    loadTheme();
    expect(root).toHaveAttribute('data-theme', 'dark');
    renderSwitcher();
    await user.click(screen.getByRole('radio', { name: 'Система' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBe('system');
    expect(root).toHaveAttribute('data-theme', 'system');
});

it('позволяет менять тему без доступа к хранилищу', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Storage blocked', 'SecurityError');
    });
    loadTheme();
    renderSwitcher();
    expect(screen.getByRole('radio', { name: 'Система' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Светлая' }));
    expect(root).toHaveAttribute('data-theme', 'light');
    expect(screen.getByRole('radio', { name: 'Светлая' })).toBeChecked();
});

it('применяет новый выбор в текущей вкладке при исчерпании квоты', async () => {
    const user = userEvent.setup();
    localStorage.setItem(STORAGE_KEY, 'light');
    loadTheme();
    renderSwitcher();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Storage full', 'QuotaExceededError');
    });

    await user.click(screen.getByRole('radio', { name: 'Тёмная' }));
    expect(root).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
});

it('учитывает только изменения темы в localStorage другой вкладки без обратной записи', () => {
    const write = vi.spyOn(Storage.prototype, 'setItem');
    renderSwitcher();

    function notify(key: string | null, newValue: string | null, storageArea = localStorage) {
        act(() => {
            window.dispatchEvent(new StorageEvent('storage', { key, newValue, storageArea }));
        });
    }

    notify('other', 'light');
    notify(STORAGE_KEY, 'dark', sessionStorage);
    expect(root).toHaveAttribute('data-theme', 'system');
    notify(STORAGE_KEY, 'dark');
    expect(screen.getByRole('radio', { name: 'Тёмная' })).toBeChecked();
    expect(root).toHaveAttribute('data-theme', 'dark');
    notify(STORAGE_KEY, null);
    expect(root).toHaveAttribute('data-theme', 'system');
    notify(STORAGE_KEY, 'light');
    expect(screen.getByRole('radio', { name: 'Светлая' })).toBeChecked();
    notify(null, null);
    expect(screen.getByRole('radio', { name: 'Система' })).toBeChecked();
    expect(write).not.toHaveBeenCalled();
});
