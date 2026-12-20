import type { ComponentProps, ReactElement } from 'react';

import type { LucideIcon } from 'lucide-react';

export type IconButtonProps = Omit<
    ComponentProps<'button'>,
    'children' | 'aria-label' | 'className'
> & {
    label: string;
    icon: LucideIcon;
    variant?: 'plain' | 'surface';
};

export function IconButton({
    label,
    icon: Icon,
    variant = 'plain',
    type = 'button',
    ...props
}: IconButtonProps): ReactElement {
    const surface = variant === 'surface';
    return (
        <button
            {...props}
            type={type}
            aria-label={label}
            className="group inline-grid size-target shrink-0 cursor-pointer place-items-center
                rounded-full disabled:cursor-not-allowed disabled:opacity-50"
        >
            <span
                className={`grid place-items-center rounded-full transition-colors
                duration-(--duration-hover) group-enabled:group-hover:bg-soft
                group-enabled:group-active:bg-surface-secondary
                ${surface ? 'size-7.5 bg-surface text-text' : 'size-full'}`}
            >
                <Icon
                    size={surface ? 16 : 20}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="group-aria-pressed:fill-current"
                />
            </span>
        </button>
    );
}
