import type { ReactElement } from 'react';

import { CircleAlert, CircleCheck } from 'lucide-react';

export type AlertProps = {
    variant: 'success' | 'error';
    title: string;
    children: string;
};

export function Alert({ variant, title, children }: AlertProps): ReactElement {
    const isError = variant === 'error';
    const Icon = isError ? CircleAlert : CircleCheck;
    const colors = isError ? 'bg-error-surface text-error' : 'bg-soft text-success';
    return (
        <div
            role={isError ? 'alert' : 'status'}
            className={`flex min-h-alert items-start gap-3 rounded-control p-4 wrap-anywhere ${colors}`}
        >
            <Icon size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
            <div className="grid gap-1.5">
                <strong className="text-label font-bold">{title}</strong>
                <p className="text-caption font-normal">{children}</p>
            </div>
        </div>
    );
}
