import type { ReactElement } from 'react';

import { Camera, Video } from 'lucide-react';

export function PhotoMode(): ReactElement {
    return (
        <div className="inline-flex min-h-12 w-full max-w-82 items-center gap-1 rounded-full border border-border bg-background p-1 text-caption text-muted">
            <span className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full bg-brand font-bold text-on-brand">
                <Camera size={17} /> Фото
            </span>
            <span aria-disabled="true" className="flex flex-1 items-center justify-center gap-1">
                <Video size={16} /> Видео
            </span>
            <span className="mr-1 rounded-full border border-border bg-surface px-3 py-1 text-badge">
                Скоро
            </span>
        </div>
    );
}
