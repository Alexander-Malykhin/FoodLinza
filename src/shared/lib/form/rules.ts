export function readText(data: FormData, key: string): string {
    const value = data.get(key);
    return typeof value === 'string' ? value : '';
}

export function requiredText(value: string, max: number, missing: string): string | undefined {
    if (!value.trim()) return missing;
    if (value.length > max) return 'Максимум ' + max + ' символов.';
}

export function emailError(value: string): string | undefined {
    const email = value.trim();
    const required = requiredText(email, 254, 'Введите электронную почту.');
    if (required) return required;
    const [local, domain, ...extra] = email.split('@');
    if (
        extra.length ||
        !local ||
        local.length > 64 ||
        !domain ||
        !domain.includes('.') ||
        !/^[a-z0-9.!#$%&'*+/=?^_{|}~-]+$/i.test(local) ||
        local.startsWith('.') ||
        local.endsWith('.') ||
        local.includes('..') ||
        !domain
            .split('.')
            .every(
                (part) =>
                    /^[a-z0-9-]{1,63}$/i.test(part) && !part.startsWith('-') && !part.endsWith('-'),
            )
    ) {
        return 'Укажите почту в формате name@example.com.';
    }
}

export function numberError(
    value: string,
    min: number,
    max: number,
    decimals = 0,
): string | undefined {
    if (!value.trim()) return 'Введите число.';
    const n = Number(value);
    if (!Number.isFinite(n) || !/^-?(?:\d+\.?\d*|\.\d+)$/.test(value))
        return 'Введите число без других символов.';
    if (n < min || n > max)
        return (
            'Укажите значение от ' +
            min.toLocaleString('ru-RU') +
            ' до ' +
            max.toLocaleString('ru-RU') +
            '.'
        );
    if (Number(n.toFixed(decimals)) !== n)
        return decimals === 0
            ? 'Укажите целое число.'
            : decimals === 1
              ? 'Допустим один знак после запятой.'
              : 'Допустимы два знака после запятой.';
}
