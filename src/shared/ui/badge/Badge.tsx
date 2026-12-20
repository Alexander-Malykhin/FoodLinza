import type { ReactElement } from 'react';

export type BadgeProps = { children: string };

export function Badge({ children }: BadgeProps): ReactElement {
    return (
        <span className="text-badge font-bold wrap-anywhere text-muted uppercase">{children}</span>
    );
}
