import type { ReactElement } from 'react';

import darkLogo from '@shared/assets/logo-dark.png';
import lightLogo from '@shared/assets/logo-light.png';

export function Logo(): ReactElement {
    return (
        <span role="img" aria-label="FoodLinza" className="inline-flex shrink-0 align-middle">
            <img src={lightLogo} width={33} height={33} alt="" className="dark:hidden" />
            <img src={darkLogo} width={33} height={33} alt="" className="hidden dark:block" />
        </span>
    );
}
