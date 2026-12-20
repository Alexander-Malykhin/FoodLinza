import { createContext, useContext, useEffect, useState } from 'react';

import { useLibrary } from '@entities/recipe';
import { failureMessage } from '@shared/api';
import { IMAGES } from '@shared/config/images';
import { useImageFile } from '@shared/lib/image';

import { createDemoRecognition, type PhotoSource } from '../api/recognition';

type Status = 'idle' | 'running' | 'failed' | 'ready';
export function useRecognitionModel() {
    const [url, setFile] = useImageFile();
    const [source, setSource] = useState<PhotoSource>();
    const [recipeId, setRecipeId] = useState('');
    const [error, setError] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [fail, setFail] = useState(false);
    const [progress, setProgress] = useState(0);
    const { setRecent } = useLibrary();
    useEffect(() => {
        if (status !== 'running' || !source) return;
        const controller = new AbortController();
        const { signal } = controller;
        const api = createDemoRecognition(fail);
        void api
            .recognize(source, signal, (p) => {
                if (!signal.aborted) setProgress(p);
            })
            .then((id) => {
                if (signal.aborted) return;
                setProgress(100);
                setRecipeId(id);
                setStatus('ready');
                setRecent((ids) => [id, ...ids.filter((value) => value !== id)]);
            })
            .catch((cause) => {
                if (signal.aborted) return;
                setError(
                    fail
                        ? 'Пример ошибки. Попробуйте выбрать другой снимок с хорошим освещением.'
                        : failureMessage(cause),
                );
                setStatus('failed');
            });
        return () => controller.abort();
    }, [source, status, fail, setRecent]);
    function reset() {
        setStatus('idle');
        setSource(undefined);
        setRecipeId('');
        setFile();
        setProgress(0);
    }
    function choose(file?: File) {
        setStatus('idle');
        setSource(file ? { kind: 'file', file } : { kind: 'sample' });
        setRecipeId('');
        setFile(file);
    }
    function start(simulateError = false) {
        if (!source || status === 'running') return;
        setFail(simulateError);
        setError('');
        setProgress(0);
        setStatus('running');
    }
    return {
        error,
        recipeId,
        photo: source?.kind === 'sample' ? IMAGES.pasta : url,
        choose,
        reset,
        start,
        status,
        progress,
    };
}
export const RecognitionContext = createContext<ReturnType<typeof useRecognitionModel> | null>(
    null,
);
export function useRecognition(): ReturnType<typeof useRecognitionModel> {
    const value = useContext(RecognitionContext);
    if (!value) throw new Error('Требуется RecognitionProvider');
    return value;
}
