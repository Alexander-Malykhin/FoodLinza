import type { PropsWithChildren, ReactElement } from 'react';

import type { ProfileApi } from '../api/profile';
import { AccountContext, useAccountModel } from './account';

export function AccountProvider({
    children,
    api,
}: PropsWithChildren<{ api?: ProfileApi }>): ReactElement {
    const account = useAccountModel(api);
    return <AccountContext value={account}>{children}</AccountContext>;
}
