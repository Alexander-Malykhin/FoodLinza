import type { ReactElement, ReactNode } from 'react';

export type ContainerProps = { children: ReactNode };

export function Container({ children }: ContainerProps): ReactElement {
    return (
        <div className="px-(--spacing-page)">
            <div className="mx-auto max-w-content">{children}</div>
        </div>
    );
}
