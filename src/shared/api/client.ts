import { resolveEndpoint, type ClientConfig } from './config';
import { ApiError, type FieldErrors } from './errors';

type RequestOptions<T, Body> = {
    path: string;
    signal?: AbortSignal;
    timeoutMs?: number;
    statuses: readonly number[];
    decode: (value: unknown) => T;
    decodeErrors?: (value: unknown, status: number) => FieldErrors;
} & (
    | { method: 'GET' | 'HEAD'; body?: never }
    | { method: 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: Body }
);

function parseJson(text: string): unknown {
    if (!text.trim()) return undefined;
    try {
        return JSON.parse(text);
    } catch {
        throw new ApiError('invalid');
    }
}
function readFields(
    text: string,
    status: number,
    decode?: (value: unknown, status: number) => FieldErrors,
): FieldErrors {
    if (!decode || !text) return {};
    try {
        return decode(parseJson(text), status);
    } catch {
        return {};
    }
}

const MAX_TIMEOUT_MS = 2 ** 31 - 1;

function prepareRequest(config: ClientConfig, body: unknown) {
    try {
        const headers = new Headers({ Accept: 'application/json' });
        const auth = config.authorization?.();
        if (auth) headers.set('Authorization', auth);
        if (body === undefined || body instanceof FormData) return { headers, payload: body };
        headers.set('Content-Type', 'application/json');
        const payload = JSON.stringify(body);
        if (payload === undefined) throw new ApiError('configuration');
        return { headers, payload };
    } catch {
        throw new ApiError('configuration');
    }
}

export function createClient(config: ClientConfig) {
    return async function request<T, Body = never>(options: RequestOptions<T, Body>): Promise<T> {
        const { method, signal, path, body } = options;
        const url = resolveEndpoint(config.baseUrl, path);
        const timeout = options.timeoutMs ?? config.timeoutMs ?? 15000;
        if (!Number.isInteger(timeout) || timeout <= 0 || timeout > MAX_TIMEOUT_MS)
            throw new ApiError('configuration');
        if (signal?.aborted) throw new ApiError('cancelled');
        const { headers, payload } = prepareRequest(config, body);
        const controller = new AbortController();
        const cancel = () => controller.abort(new ApiError('cancelled'));
        signal?.addEventListener('abort', cancel, { once: true });
        const timer = setTimeout(() => controller.abort(new ApiError('timeout')), timeout);
        try {
            const response = await fetch(url, {
                method,
                headers,
                signal: controller.signal,
                body: payload,
                credentials: config.credentials ?? 'omit',
                redirect: 'error',
            });
            const { status } = response;
            const text =
                method === 'HEAD' || status === 204 || status === 205 ? '' : await response.text();
            controller.signal.throwIfAborted();
            if (!response.ok || !options.statuses.includes(status)) {
                throw new ApiError('http', status, readFields(text, status, options.decodeErrors));
            }
            try {
                return options.decode(parseJson(text));
            } catch {
                throw new ApiError('invalid', status);
            }
        } catch (error) {
            if (controller.signal.aborted) throw controller.signal.reason;
            if (error instanceof ApiError) throw error;
            throw new ApiError('network');
        } finally {
            clearTimeout(timer);
            signal?.removeEventListener('abort', cancel);
        }
    };
}

export function decodeEmpty(value: unknown): void {
    if (value !== undefined) throw new ApiError('invalid');
}
export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
