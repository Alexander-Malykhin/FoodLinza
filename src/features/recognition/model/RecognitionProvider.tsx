import type { PropsWithChildren, ReactElement } from 'react';

import { RecognitionContext, useRecognitionModel } from './recognition';

export function RecognitionProvider({ children }: PropsWithChildren): ReactElement {
    const state = useRecognitionModel();
    return <RecognitionContext value={state}>{children}</RecognitionContext>;
}
