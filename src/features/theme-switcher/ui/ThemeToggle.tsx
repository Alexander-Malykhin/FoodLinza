import type { ReactElement } from 'react';

import { Moon, Sun } from 'lucide-react';

import { useTheme } from '../model/useTheme';

export function ThemeToggle(): ReactElement {
    const { changeMode } = useTheme();
    return (
        <button
            type="button"
            className="grid size-target cursor-pointer place-items-center rounded-full text-muted hover:bg-soft"
            aria-label="Сменить тему"
            onClick={() =>
                changeMode(
                    getComputedStyle(document.documentElement).colorScheme === 'dark'
                        ? 'light'
                        : 'dark',
                )
            }
        >
            <Sun className="hidden dark:block" size={20} aria-hidden="true" strokeWidth={1.5} />
            <Moon className="dark:hidden" size={20} aria-hidden="true" strokeWidth={1.5} />
        </button>
    );
}
