import type { ComponentProps, ReactElement, ReactNode } from 'react';

import type { LucideIcon } from 'lucide-react';

import { Field, type FieldProps } from '../field';

export type InputProps = FieldProps &
    Omit<
        ComponentProps<'input'>,
        'className' | 'type' | 'children' | 'aria-invalid' | 'aria-describedby'
    > & {
        type?: 'text' | 'email' | 'password' | 'number' | 'search';
        icon?: LucideIcon;
        action?: ReactNode;
    };

export function Input({
    id,
    label,
    error,
    hint,
    icon,
    action,
    type = 'text',
    ...props
}: InputProps): ReactElement {
    return (
        <Field id={id} label={label} error={error} hint={hint} icon={icon} action={action}>
            {(control) => <input {...props} {...control} type={type} />}
        </Field>
    );
}
