import type { ReactElement } from 'react';

import type { CheckboxProps } from './Checkbox';

export type SwitchProps = CheckboxProps;

export function Switch({ label, ...props }: SwitchProps): ReactElement {
    return (
        <label
            className="inline-flex min-h-target cursor-pointer items-center gap-3 text-control
            wrap-anywhere has-disabled:cursor-not-allowed has-disabled:opacity-50"
        >
            <span>{label}</span>
            <input {...props} type="checkbox" role="switch" className="peer sr-only" />
            <span
                aria-hidden="true"
                className="flex w-switch shrink-0 rounded-full bg-surface-secondary p-1
                peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2
                peer-focus-visible:outline-focus after:size-knob after:rounded-full after:bg-muted
                after:transition-transform after:duration-(--duration-press)
                peer-checked:after:translate-x-full peer-checked:after:bg-on-brand"
            />
        </label>
    );
}
