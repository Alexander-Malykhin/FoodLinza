import { useState, type ReactElement } from 'react';

export function FieldError({
    id,
    message,
    hint,
}: {
    id?: string;
    message?: string;
    hint?: string;
}): ReactElement | null {
    // Оставляем текст на время затухания, сразу исключая его из доступного описания.
    const [previous, setPrevious] = useState(message);
    if (message && message !== previous) setPrevious(message);
    if (!id && !message && !previous && !hint) return null;
    return (
        <div className="field-feedback">
            {!message && hint && (
                <p className="field-hint text-muted" id={id}>
                    {hint}
                </p>
            )}
            {(message || previous) && (
                <p
                    role={message ? 'alert' : undefined}
                    aria-hidden={!message}
                    id={message ? id : undefined}
                    className="field-message"
                    onTransitionEnd={(event) => {
                        if (!message && event.propertyName === 'opacity') setPrevious(undefined);
                    }}
                >
                    {message || previous}
                </p>
            )}
        </div>
    );
}
