import type { PropsWithChildren, ReactElement } from 'react';

import type { RecipeApi } from '../api/recipes';
import { LibraryContext, useLibraryModel } from './library';

export function LibraryProvider({
    children,
    api,
}: PropsWithChildren<{ api?: RecipeApi }>): ReactElement {
    const library = useLibraryModel(api);
    return <LibraryContext value={library}>{children}</LibraryContext>;
}
