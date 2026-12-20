import { useState, type ReactElement } from 'react';

import { Check, Copy } from 'lucide-react';

import { Button } from '../button';

export function CopyButton({ text, label }: { text: string; label: string }): ReactElement {
    const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setState('copied');
        } catch {
            setState('manual');
        }
    }
    return (
        <div aria-live="polite">
            <Button icon={state === 'copied' ? Check : Copy} onClick={() => void copy()}>
                {state === 'copied' ? 'Скопировано' : label}
            </Button>
            {state === 'manual' && (
                <label className="subtle mt-3 block">
                    Не удалось открыть буфер обмена. Выделите и скопируйте текст вручную.
                    <textarea
                        className="form-control mt-2 w-full rounded-control border p-3"
                        readOnly
                        rows={4}
                        value={text}
                        onFocus={(e) => e.target.select()}
                    />
                </label>
            )}
        </div>
    );
}
