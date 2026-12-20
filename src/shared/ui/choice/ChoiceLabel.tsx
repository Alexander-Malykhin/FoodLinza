import type { ReactElement } from 'react';

type ChoiceLabelProps = { selected: boolean; children: string };

export function ChoiceLabel({ selected, children }: ChoiceLabelProps): ReactElement {
    const colors = selected
        ? 'bg-brand text-on-brand'
        : 'border border-border bg-surface text-muted';
    return (
        <span
            className={`inline-flex min-h-chip w-full items-center justify-center rounded-full
            px-5 py-1 text-caption font-bold wrap-anywhere transition-[filter]
            duration-(--duration-hover) group-enabled:group-hover:brightness-95
            group-enabled:group-active:brightness-90 ${colors}`}
        >
            {children}
        </span>
    );
}
