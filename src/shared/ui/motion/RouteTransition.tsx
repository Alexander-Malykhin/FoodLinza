import { Fragment, type ReactElement } from 'react';

export function RouteTransition({
    children,
    path,
}: {
    path: string;
    children: ReactElement;
}): ReactElement {
    // Сбрасываем состояние страницы при смене пути. Снимок View Transition перекрыл бы fixed-меню.
    return <Fragment key={path}>{children}</Fragment>;
}
