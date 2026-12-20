export function imageError(file: File): string {
    if (!['image/jpeg', 'image/png'].includes(file.type))
        return 'Поддерживаются только файлы JPG и PNG.';
    if (!file.size || file.size > 10 * 1024 * 1024)
        return 'Выберите непустое изображение размером до 10 МБ.';
    return '';
}

// Один буфер RGBA при 24 Мп занимает около 96 МБ без учёта работы декодера.
const MAX_PIXELS = 24_000_000;
const INVALID_IMAGE = 'Содержимое файла не соответствует формату JPG или PNG.';

function checkDimensions(width: number, height: number): string {
    if (!width || !height) return INVALID_IMAGE;
    return width * height > MAX_PIXELS ? 'Выберите изображение разрешением до 24 Мп.' : '';
}

function checkJpeg(data: DataView): string {
    if (data.getUint16(0) !== 0xffd8) return INVALID_IMAGE;
    // Идём по длинам сегментов до первого заголовка кадра (SOF), пропуская EXIF.
    let offset = 2;
    while (offset + 4 <= data.byteLength && data.getUint8(offset) === 0xff) {
        offset++;
        const marker = data.getUint8(offset);
        if (marker === 0xff) continue;
        if (marker === 0xda || marker === 0xd9) break;
        offset++;
        const length = data.getUint16(offset);
        if (length < 2 || offset + length > data.byteLength) break;
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
            if (length < 8) break;
            return checkDimensions(data.getUint16(offset + 5), data.getUint16(offset + 3));
        }
        offset += length;
    }
    return INVALID_IMAGE;
}

export async function checkHeader(file: File): Promise<string> {
    const png = file.type === 'image/png';
    const data = new DataView(await (png ? file.slice(0, 24) : file).arrayBuffer());
    if (data.byteLength < 4) return INVALID_IMAGE;
    if (!png) return checkJpeg(data);
    if (
        data.byteLength !== 24 ||
        data.getUint32(0) !== 0x89504e47 ||
        data.getUint32(4) !== 0x0d0a1a0a ||
        data.getUint32(8) !== 13 ||
        data.getUint32(12) !== 0x49484452
    )
        return INVALID_IMAGE;
    return checkDimensions(data.getUint32(16), data.getUint32(20));
}
