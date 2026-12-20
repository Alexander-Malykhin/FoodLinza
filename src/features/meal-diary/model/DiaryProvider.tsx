import type { PropsWithChildren, ReactElement } from 'react';

import { DiaryContext, useDiaryModel } from './diary';

export function DiaryProvider({ children }: PropsWithChildren): ReactElement {
    const state = useDiaryModel();
    return <DiaryContext value={state}>{children}</DiaryContext>;
}
