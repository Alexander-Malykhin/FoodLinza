import type { ComponentProps, ReactElement } from 'react';

import { Check } from 'lucide-react';

export type CheckboxProps = Omit<
    ComponentProps<'input'>,
    'type' | 'className' | 'children' | 'role' | 'aria-checked'
> & { label: string };

export function Checkbox({ label, ...props }: CheckboxProps): ReactElement {
    return (
        <label
            className="inline-flex min-h-target min-w-target cursor-pointer items-center gap-3.5
            text-control wrap-anywhere has-disabled:cursor-not-allowed has-disabled:opacity-50"
        >
            <input {...props} type="checkbox" className="peer sr-only" />
            <span
                className="grid size-5 shrink-0 place-items-center rounded-sm border border-(--input-border)
                bg-surface text-transparent peer-checked:bg-brand
                peer-checked:text-on-brand peer-focus-visible:outline-2
                peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus
                peer-aria-invalid:border-error peer-checked:forced-colors:text-current"
            >
                <Check size={16} aria-hidden="true" />
            </span>
            <span className="peer-checked:text-muted">{label}</span>
        </label>
    );
}
