import { useState, type ReactElement } from 'react';

import { Pause, Play } from 'lucide-react';

import { IconButton } from '@shared/ui/icon-button';

const KEY = 'foodlinza.motionPaused.v1';

function readPaused() {
    try {
        return localStorage.getItem(KEY) === 'true';
    } catch {
        return false;
    }
}

export function MotionToggle(): ReactElement {
    const [paused, setPaused] = useState(readPaused);
    const label = paused ? 'Включить живой фон' : 'Остановить живой фон';
    return (
        <div className="motion-toggle motion-reduce:hidden">
            <IconButton
                icon={paused ? Play : Pause}
                label={label}
                title={label}
                aria-pressed={paused}
                onClick={() => {
                    setPaused(!paused);
                    try {
                        localStorage.setItem(KEY, String(!paused));
                    } catch {
                        /* Выбор остаётся доступен до обновления страницы. */
                    }
                }}
            />
        </div>
    );
}
