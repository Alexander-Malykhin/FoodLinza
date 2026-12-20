import { useEffect, useRef, useState } from 'react';

import { checkHeader, imageError } from './validate';

export async function checkImage(file: File, signal?: AbortSignal): Promise<string> {
    const issue = imageError(file);
    if (issue) return issue;
    try {
        const problem = await checkHeader(file);
        if (problem || signal?.aborted) return problem;
        const image = new Image();
        const url = URL.createObjectURL(file);
        const cancel = () => image.removeAttribute('src');
        signal?.addEventListener('abort', cancel, { once: true });
        try {
            image.src = url;
            await image.decode();
        } finally {
            signal?.removeEventListener('abort', cancel);
            URL.revokeObjectURL(url);
        }
        return '';
    } catch {
        return 'Не удалось прочитать изображение. Выберите другой файл.';
    }
}
export function useImagePicker(accept: (file: File) => void) {
    const request = useRef<AbortController | null>(null);
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState('');
    useEffect(
        () => () => {
            request.current?.abort();
        },
        [],
    );
    function clear(message = '') {
        request.current?.abort();
        setChecking(false);
        setError(message);
    }
    async function select(files: FileList | null) {
        const file = files?.[0];
        if (!file) return;
        const issue = files.length === 1 ? imageError(file) : 'Выберите одно изображение.';
        clear(issue);
        if (issue) return;
        const controller = new AbortController();
        request.current = controller;
        setChecking(true);
        const problem = await checkImage(file, controller.signal);
        if (controller.signal.aborted) return;
        request.current = null;
        setChecking(false);
        setError(problem);
        if (!problem) accept(file);
    }
    return { checking, error, clear, select };
}
