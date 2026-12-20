import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useImageFile } from './index';
import { checkImage } from './useImagePicker';
import { imageError } from './validate';

it('допускает 10 МБ и проверяет сигнатуру при совпадении MIME', async () => {
    const file = new File([new Uint8Array(10 * 1024 * 1024)], 'sample.png', { type: 'image/png' });
    expect(imageError(file)).toBe('');
    await expect(checkImage(file)).resolves.toContain('Содержимое');
});

afterEach(() => {
    vi.unstubAllGlobals();
});

function mockImages() {
    const decode = vi.fn(async () => {});
    const revoke = vi.fn();
    vi.stubGlobal(
        'URL',
        class extends URL {
            static override createObjectURL(file: File) {
                return 'blob:' + file.name;
            }
            static override revokeObjectURL = revoke;
        },
    );
    vi.stubGlobal(
        'Image',
        class {
            decode = decode;
        },
    );
    return { decode, revoke };
}

function png(width: number, height: number) {
    const header = new Uint8Array(24);
    header.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
    const dimensions = new DataView(header.buffer);
    dimensions.setUint32(16, width);
    dimensions.setUint32(20, height);
    return new File([header], 'dish.png', { type: 'image/png' });
}

it('ограничивает площадь PNG и JPEG до декодирования', async () => {
    const { decode } = mockImages();
    const jpeg = new Uint8Array([
        255, 216, 255, 224, 0, 4, 0, 0, 255, 194, 0, 11, 8, 32, 0, 32, 0, 1, 1, 17, 0,
    ]);
    for (const file of [png(8000, 8000), new File([jpeg], 'a.jpg', { type: 'image/jpeg' })]) {
        await expect(checkImage(file)).resolves.toContain('Мп');
    }
    expect(decode).not.toHaveBeenCalled();
});

it('отзывает ссылку даже при повреждении содержимого', async () => {
    const { decode, revoke } = mockImages();
    decode.mockRejectedValueOnce(new Error());
    await expect(checkImage(png(6000, 4000))).resolves.toContain('Не удалось');
    expect(revoke).toHaveBeenCalledWith('blob:dish.png');
});

it('освобождает обе ссылки при быстрой замене и размонтировании', () => {
    const { revoke } = mockImages();
    const { result, unmount } = renderHook(useImageFile);
    act(() => {
        result.current[1](new File([], 'first.jpg'));
        result.current[1](new File([], 'second.jpg'));
    });
    expect(result.current[0]).toBe('blob:second.jpg');
    expect(revoke).toHaveBeenCalledWith('blob:first.jpg');
    unmount();
    expect(revoke).toHaveBeenCalledWith('blob:second.jpg');
});

it('прекращает декодирование при отмене и освобождает ссылку', async () => {
    const { decode, revoke } = mockImages();
    const controller = new AbortController();
    const removeAttribute = vi.fn();
    vi.stubGlobal(
        'Image',
        class {
            removeAttribute = removeAttribute;
            async decode() {
                await decode();
                controller.abort();
                throw new Error();
            }
        },
    );
    await checkImage(png(100, 100), controller.signal);
    expect(removeAttribute).toHaveBeenCalledWith('src');
    expect(revoke).toHaveBeenCalledWith('blob:dish.png');
});
