import type { PropsWithChildren, ReactElement } from 'react';

import { ShoppingContext, useShoppingModel } from './shopping';

export function ShoppingProvider({ children }: PropsWithChildren): ReactElement {
    const state = useShoppingModel();
    return <ShoppingContext value={state}>{children}</ShoppingContext>;
}
