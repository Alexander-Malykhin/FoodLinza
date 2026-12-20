import type { ComponentProps, ReactElement } from 'react';

import { ChoiceLabel } from './ChoiceLabel';

export type ChipProps = Omit<
    ComponentProps<'button'>,
    'type' | 'aria-pressed' | 'className' | 'children'
> & {
    selected: boolean;
    children: string;
};

export function Chip({ children, selected, ...props }: ChipProps): ReactElement {
    return (
        <button
            {...props}
            type="button"
            aria-pressed={selected}
            className="group min-h-target min-w-target cursor-pointer rounded-full disabled:cursor-not-allowed
                disabled:opacity-50 tablet:min-w-filter"
        >
            <ChoiceLabel selected={selected}>{children}</ChoiceLabel>
        </button>
    );
}
