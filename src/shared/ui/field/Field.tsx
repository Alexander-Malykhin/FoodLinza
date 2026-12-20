import { useId, type ReactElement, type ReactNode } from 'react';

import type { LucideIcon } from 'lucide-react';

import { FieldError } from './FieldError';

export type FieldProps = {
    label: string;
    id?: string;
    hint?: string;
    error?: string;
};

type ControlAttributes = {
    id: string;
    className: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
};

type FieldLayoutProps = FieldProps & {
    icon?: LucideIcon;
    action?: ReactNode;
    children: (attributes: ControlAttributes) => ReactElement;
};

export function Field({
    label,
    id,
    hint,
    error,
    icon: Icon,
    action,
    children,
}: FieldLayoutProps): ReactElement {
    const generatedId = useId();
    const controlId = id ?? generatedId;
    const messageId = `${controlId}-message`;
    return (
        <div className="form-field grid min-w-0 content-start wrap-anywhere">
            <label htmlFor={controlId} className="text-label font-bold">
                {label}
            </label>
            <div className="field-control relative flex min-w-0 items-center text-muted">
                {Icon && (
                    <Icon
                        size={20}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4"
                    />
                )}
                {children({
                    id: controlId,
                    'aria-invalid': Boolean(error),
                    'aria-describedby': error || hint ? messageId : undefined,
                    className: `form-control w-full min-w-0 appearance-none rounded-control border py-3 text-control ${Icon ? 'pl-12' : 'pl-4'} ${action ? 'pr-13' : 'pr-4'}`,
                })}
                {action && (
                    <div className="pointer-events-none absolute right-1.5 [&>button]:pointer-events-auto">
                        {action}
                    </div>
                )}
            </div>
            <FieldError message={error} hint={hint} id={messageId} />
        </div>
    );
}
