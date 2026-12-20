import { ApiError } from './errors';

export type ClientConfig = {
    baseUrl: string;
    timeoutMs?: number;
    credentials?: RequestCredentials;
    authorization?: () => string | undefined;
};

export function resolveEndpoint(baseUrl: string, path: string): URL {
    try {
        const base = new URL(baseUrl);
        const localHttp =
            base.protocol === 'http:' &&
            ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
        if (
            (base.protocol !== 'https:' && !localHttp) ||
            base.username ||
            base.password ||
            base.search ||
            base.hash
        )
            throw new ApiError('configuration');
        if (!base.pathname.endsWith('/')) base.pathname += '/';
        const url = new URL(path, base);
        if (
            url.origin !== base.origin ||
            url.username ||
            url.password ||
            !url.pathname.startsWith(base.pathname) ||
            url.hash
        )
            throw new ApiError('configuration');
        return url;
    } catch {
        throw new ApiError('configuration');
    }
}
