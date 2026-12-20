import type { ReactElement } from 'react';

export type ProgressBarProps = { label: string; value: number; max: number };

export function ProgressBar({ label, value, max }: ProgressBarProps): ReactElement {
    const hasTotal = Number.isFinite(max) && max > 0;
    const current = hasTotal && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;
    return (
        <progress
            aria-label={label}
            value={current}
            max={hasTotal ? max : 1}
            className="block h-progress w-full overflow-hidden rounded-full appearance-none
                border-0 bg-surface-secondary accent-brand
                [&::-webkit-progress-bar]:bg-surface-secondary
                [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-brand
                [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-brand"
        />
    );
}
