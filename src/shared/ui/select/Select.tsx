import type { ComponentProps, ReactElement } from 'react';

import { ChevronDown } from 'lucide-react';

import { Field, type FieldProps } from '../field';

export type SelectProps = FieldProps &
    Omit<
        ComponentProps<'select'>,
        'className' | 'multiple' | 'size' | 'children' | 'aria-invalid' | 'aria-describedby'
    > & {
        options: readonly { value: string; label: string; disabled?: boolean }[];
    };

export function Select({ id, label, error, hint, options, ...props }: SelectProps): ReactElement {
    return (
        <Field
            id={id}
            label={label}
            error={error}
            hint={hint}
            action={<ChevronDown size={18} strokeWidth={1.6} aria-hidden="true" className="mx-3" />}
        >
            {(control) => (
                <select
                    {...props}
                    {...control}
                    className={`${control.className} enabled:cursor-pointer`}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.disabled}>
                            {option.label}
                        </option>
                    ))}
                </select>
            )}
        </Field>
    );
}
