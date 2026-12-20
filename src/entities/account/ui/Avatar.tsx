import type { ReactElement } from 'react';

import { useAccount } from '../model/account';

export function Avatar({ onError }: { onError?: () => void }): ReactElement {
    const { avatar, initials } = useAccount();
    return avatar ? (
        <img
            src={avatar}
            alt=""
            className="size-full rounded-full object-cover"
            onError={onError}
        />
    ) : (
        <span className="grid size-full place-items-center rounded-full bg-soft font-medium">
            {initials}
        </span>
    );
}
