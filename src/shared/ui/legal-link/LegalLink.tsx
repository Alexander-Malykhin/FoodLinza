import type { ReactElement } from 'react';

import { Link } from 'react-router';

import { LEGAL, type LegalId } from '../../config/legal';

export function LegalLink({
    documentId = 'privacy',
    children,
}: {
    documentId?: LegalId;
    children?: string;
}): ReactElement {
    const { path, title } = LEGAL[documentId];
    return (
        <Link
            title={title}
            to={path}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-text underline decoration-muted underline-offset-4 hover:decoration-current"
        >
            {children ?? title}
            <span className="sr-only"> (откроется в новой вкладке)</span>
        </Link>
    );
}
