import { afterEach, expect, it, vi } from 'vitest';

import { createClient, decodeEmpty, isRecord } from './client';
import { ApiError, failureMessage } from './errors';

const options = {
    method: 'GET',
    path: 'sample',
    statuses: [200],
    decode: (value: unknown) => {
        if (!isRecord(value) || typeof value.count !== 'number') throw new Error();
        return value.count;
    },
} as const;
const request = createClient({ baseUrl: 'https://example.test/base' });
function transport() {
    const mock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', mock);
    return mock;
}
afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it('использует настроенный адрес и проверяет JSON перед передачей в модель', async () => {
    const send = transport().mockResolvedValue(Response.json({ count: 0 }));
    await expect(request(options)).resolves.toBe(0);
    const [url, init] = send.mock.calls[0];
    expect(String(url)).toBe('https://example.test/base/sample');
    expect(init?.credentials).toBe('omit');
    expect(init?.redirect).toBe('error');
});

it('передаёт JSON, заголовок сессии из памяти и принимает 204', async () => {
    const send = transport().mockResolvedValue(new Response(null, { status: 204 }));
    const client = createClient({ baseUrl: 'https://example.test', authorization: () => 'test' });
    await client({
        method: 'POST',
        path: 'sample',
        body: { count: 1 },
        statuses: [204],
        decode: decodeEmpty,
    });
    const init = send.mock.calls[0][1];
    const headers = new Headers(init?.headers);
    expect(headers.get('Authorization')).toBe('test');
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(init?.body).toBe('{"count":1}');
});

it('оставляет формирование multipart браузеру', async () => {
    const send = transport().mockResolvedValue(new Response('', { status: 200 }));
    const body = new FormData();
    body.set('file', new File(['test'], 'test.jpg'));
    await request({ ...options, method: 'POST', body, decode: decodeEmpty });
    const init = send.mock.calls[0][1];
    expect(init?.body).toBe(body);
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false);
});

it.each(['{', '', '{"count":null}'])('отклоняет ответ вне контракта «%s»', async (body) => {
    transport().mockResolvedValue(new Response(body));
    await expect(request(options)).rejects.toMatchObject({ kind: 'invalid', status: 200 });
});
it.each([201, 401, 403, 404, 429, 500])(
    'обрабатывает неожиданный статус %i даже при невалидном JSON',
    async (status) => {
        transport().mockResolvedValue(new Response('internal', { status }));
        await expect(request(options)).rejects.toMatchObject({ kind: 'http', status });
        expect(failureMessage(new ApiError('http', status))).not.toContain('internal');
    },
);
it('показывает только сопоставленные ошибки поля', async () => {
    transport().mockResolvedValue(
        Response.json({ code: 'duplicate', detail: 'hidden' }, { status: 422 }),
    );
    await expect(
        request({
            ...options,
            decodeErrors: (value) =>
                isRecord(value) && value.code === 'duplicate'
                    ? { name: 'Это имя уже занято.' }
                    : {},
        }),
    ).rejects.toMatchObject({ status: 422, fields: { name: 'Это имя уже занято.' } });
});
it.each(['https://external.test', '//external.test', '../escape'])(
    'не передаёт запрос за пределы базы через %s',
    async (path) => {
        const send = transport();
        await expect(request({ ...options, path })).rejects.toMatchObject({
            kind: 'configuration',
        });
        expect(send).not.toHaveBeenCalled();
    },
);
it('не повторяет запись при обрыве соединения', async () => {
    const send = transport().mockRejectedValue(new TypeError());
    await expect(request({ ...options, method: 'POST', body: { count: 2 } })).rejects.toMatchObject(
        { kind: 'network' },
    );
    expect(send).toHaveBeenCalledOnce();
});
function pendingRequest() {
    return transport().mockImplementation(
        (_input, init) =>
            new Promise((_resolve, reject) => {
                init?.signal?.addEventListener('abort', () => reject(new Error()));
            }),
    );
}
it('отличает таймаут от пользовательской отмены и очищает таймеры', async () => {
    vi.useFakeTimers();
    const send = pendingRequest();
    const timed = expect(request({ ...options, timeoutMs: 100 })).rejects.toMatchObject({
        kind: 'timeout',
    });
    await vi.advanceTimersByTimeAsync(100);
    await timed;
    const controller = new AbortController();
    const cancelled = request({ ...options, signal: controller.signal });
    controller.abort();
    await expect(cancelled).rejects.toMatchObject({ kind: 'cancelled' });
    await expect(request({ ...options, signal: controller.signal })).rejects.toMatchObject({
        kind: 'cancelled',
    });
    expect(send).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
});

it('не отправляет данные на удалённый HTTP-адрес, разрешает локальную разработку', async () => {
    const send = transport().mockResolvedValue(Response.json({ count: 1 }));
    await expect(createClient({ baseUrl: 'http://example.test' })(options)).rejects.toMatchObject({
        kind: 'configuration',
    });
    expect(send).not.toHaveBeenCalled();
    await expect(createClient({ baseUrl: 'http://127.0.0.1:8080' })(options)).resolves.toBe(1);
});

it.each([0, -1, NaN, Infinity, 2147483648])(
    'отклоняет недопустимый таймаут %s до отправки',
    async (timeoutMs) => {
        const send = transport();
        await expect(request({ ...options, timeoutMs })).rejects.toMatchObject({
            kind: 'configuration',
        });
        expect(send).not.toHaveBeenCalled();
    },
);

it('не раскрывает исключение при получении заголовка или сериализации запроса', async () => {
    const send = transport();
    const authorization = () => {
        throw new Error('test detail');
    };
    const client = createClient({ baseUrl: 'https://example.test', authorization });
    await expect(client(options)).rejects.toMatchObject({
        kind: 'configuration',
        message: 'configuration',
    });
    await expect(
        request({ ...options, method: 'POST', body: { toJSON: authorization } }),
    ).rejects.toMatchObject({ kind: 'configuration', message: 'configuration' });
    expect(send).not.toHaveBeenCalled();
});
