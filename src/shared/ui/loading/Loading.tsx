import type { ReactElement } from 'react';

export function Loading(): ReactElement {
    return (
        <div className="pending page stack" role="status">
            <span className="sr-only">Загрузка…</span>
            <div aria-hidden="true" className="skeleton h-10 w-2/3 max-w-110 rounded-control" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                {[0, 1, 2].map((key) => (
                    <div key={key} className="skeleton h-60 rounded-card" />
                ))}
            </div>
        </div>
    );
}
