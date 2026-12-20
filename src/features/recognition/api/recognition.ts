import { ApiError } from '@shared/api';

export const SAMPLE = {
    id: 'pasta',
    title: 'Паста с томатами',
    minutes: 25,
    portions: 2,
    kcal: 500,
} as const;
export type PhotoSource = { kind: 'sample' } | { kind: 'file'; file: File };
export type RecognitionApi = {
    recognize: (
        photo: PhotoSource,
        signal: AbortSignal,
        progress: (percent: number) => void,
    ) => Promise<string>;
};
export function createDemoRecognition(simulateError: boolean): RecognitionApi {
    return {
        recognize(_photo, signal, progress) {
            return new Promise((resolve, reject) => {
                signal.throwIfAborted();
                let current = 0;
                const tick = window.setInterval(() => {
                    current = Math.min(98, current + 2);
                    progress(current);
                }, 90);
                function dispose() {
                    window.clearInterval(tick);
                    window.clearTimeout(timer);
                    signal.removeEventListener('abort', cancel);
                }
                function cancel() {
                    dispose();
                    reject(new ApiError('cancelled'));
                }
                const timer = window.setTimeout(() => {
                    dispose();
                    if (simulateError) reject(new ApiError('invalid'));
                    else resolve(SAMPLE.id);
                }, 4700);
                signal.addEventListener('abort', cancel, { once: true });
            });
        },
    };
}
