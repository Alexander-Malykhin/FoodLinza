import { it, expect } from 'vitest';

import { emailError, numberError, requiredText } from './rules';

it.each([
    '',
    'user @domain.ru',
    'a@@example.org',
    'a@.ru',
    'a@b..ru',
    'a..b@host.ru',
    'foo@-host.ru',
    'u@sample',
    'a'.repeat(65) + '@sample.net',
])('отклоняет неверную почту %s', (value) => {
    expect(emailError(value)).toBeTruthy();
});
it('сохраняет метки адреса и пробелы внутри непустого имени', () => {
    expect(emailError(' demo+test@sub.example.net ')).toBeUndefined();
    expect(requiredText('  ', 3, 'Введите имя')).toBe('Введите имя');
    expect(requiredText('А Б', 3, 'Введите имя')).toBeUndefined();
    expect(requiredText('А БВ', 3, 'Введите имя')).toBeTruthy();
});
it('проверяет десятичную точность и обе границы без округления данных', () => {
    for (const value of ['', '0', '-1', '1e1', 'Infinity', 'NaN', '1.123', '100.1'])
        expect(numberError(value, 0.01, 100, 2)).toBeTruthy();
    for (const value of ['0.01', '0.29', '100'])
        expect(numberError(value, 0.01, 100, 2)).toBeUndefined();
    expect(numberError('1.5', 1, 30)).toContain('целое');
});
