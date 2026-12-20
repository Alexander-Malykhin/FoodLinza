import type { ReactElement } from 'react';

import { Outlet, useLocation } from 'react-router';

import { useLibrary } from '@entities/recipe';
import { Button } from '@shared/ui/button';
import { Loading } from '@shared/ui/loading';

export function CatalogContent(): ReactElement {
    const { pathname } = useLocation();
    const { catalogError, loading, retry } = useLibrary();
    if (!/^\/(recipes|collections|recipe|share|shopping|diary|profile|feed)(\/|$)/.test(pathname))
        return <Outlet />;
    if (loading) return <Loading />;
    if (catalogError)
        return (
            <div className="page stack max-w-106">
                <h1 className="section-title">Не удалось загрузить рецепты</h1>
                <p role="alert">{catalogError}</p>
                <Button onClick={retry}>Повторить загрузку</Button>
            </div>
        );
    return <Outlet />;
}
