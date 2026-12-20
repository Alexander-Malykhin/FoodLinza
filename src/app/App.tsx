import type { ReactElement } from 'react';

import { AccountProvider, useAccount } from '@entities/account';
import { LibraryProvider } from '@entities/recipe';
import { DiaryProvider } from '@features/meal-diary';
import { RecognitionProvider } from '@features/recognition';
import { ShoppingProvider } from '@features/shopping-list';

import { AppRouter } from './router/AppRouter';

export function App(): ReactElement {
    return (
        <AccountProvider>
            <Kitchen />
        </AccountProvider>
    );
}
function Kitchen() {
    const { revision } = useAccount();
    return (
        <LibraryProvider key={revision}>
            <ShoppingProvider>
                <DiaryProvider>
                    <RecognitionProvider>
                        <AppRouter />
                    </RecognitionProvider>
                </DiaryProvider>
            </ShoppingProvider>
        </LibraryProvider>
    );
}
