import type { ComponentProps, ReactElement } from 'react';

import { LoaderCircle, type LucideIcon } from 'lucide-react';

const VARIANTS = {
    primary: 'bg-brand text-on-brand',
    secondary: 'border border-border bg-surface text-text',
    accent: 'bg-accent text-background',
};

export type ButtonProps = Omit<ComponentProps<'button'>, 'children' | 'className'> & {
    children: string;
    variant?: keyof typeof VARIANTS;
    icon?: LucideIcon;
    loading?: boolean;
};

export function Button({
    children,
    variant = 'primary',
    icon,
    loading = false,
    disabled,
    type = 'button',
    ...props
}: ButtonProps): ReactElement {
    const Icon = loading ? LoaderCircle : icon;
    const appearance =
        disabled && !loading
            ? 'min-h-13 rounded-control bg-surface-secondary text-muted'
            : `min-h-control rounded-full ${VARIANTS[variant]}`;

    return (
        <button
            {...props}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading}
            className={`ui-button relative inline-grid w-full min-w-target cursor-pointer
                place-items-center px-5 py-3 text-center text-control font-bold wrap-anywhere
                transition-[filter] duration-(--duration-hover) enabled:hover:brightness-95
                enabled:active:brightness-90 disabled:cursor-not-allowed aria-busy:cursor-wait
                ${appearance}`}
        >
            <span className={Icon ? 'px-5' : undefined}>{loading ? 'Загрузка...' : children}</span>
            {Icon && (
                <Icon
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={`absolute right-4 ${loading ? 'motion-safe:animate-spin' : ''}`}
                />
            )}
        </button>
    );
}
