import { useId } from 'react';

import { Monitor, Moon, Sun } from 'lucide-react';

import { useTheme } from '../model/useTheme';

const OPTIONS = [
    { value: 'light', label: 'Светлая', Icon: Sun },
    { value: 'dark', label: 'Тёмная', Icon: Moon },
    { value: 'system', label: 'Система', Icon: Monitor },
] as const;

export function ThemeSwitcher() {
    const name = useId();
    const { mode, changeMode } = useTheme();

    return (
        <fieldset
            lang="ru"
            className="flex min-w-0 flex-wrap gap-1 rounded-full border border-border bg-surface p-1"
        >
            <legend className="sr-only">Тема интерфейса</legend>
            {OPTIONS.map(({ value, label, Icon }) => (
                <label key={value} className="cursor-pointer">
                    <input
                        type="radio"
                        name={name}
                        value={value}
                        checked={mode === value}
                        onChange={() => changeMode(value)}
                        className="peer sr-only"
                    />
                    <span
                        className="flex min-h-target min-w-target items-center justify-center gap-2
                            rounded-full text-caption text-text transition-colors
                            duration-(--duration-hover) peer-not-checked:hover:bg-soft
                            peer-not-checked:active:bg-surface-secondary
                            peer-checked:bg-brand peer-checked:text-on-brand
                            peer-checked:inset-ring-2 peer-checked:inset-ring-on-brand
                            peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2
                            peer-focus-visible:outline-focus tablet:px-4"
                    >
                        <Icon size={18} aria-hidden="true" />
                        <span className="sr-only tablet:not-sr-only">{label}</span>
                    </span>
                </label>
            ))}
        </fieldset>
    );
}
