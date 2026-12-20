import { nameError } from '@entities/account';
import type { FieldErrors } from '@shared/api';
import { emailError, requiredText, readText } from '@shared/lib/form';

export type AuthMode = 'register' | 'login' | 'recover';
export function validateAuth(mode: AuthMode, data: FormData): FieldErrors {
    const errors: FieldErrors = { email: emailError(readText(data, 'email')) };
    if (mode === 'recover') return errors;
    const password = readText(data, 'password');
    errors.password = requiredText(password, 128, 'Введите пароль.');
    if (mode === 'register') {
        errors.name = nameError(readText(data, 'name'));
        if (!errors.password && password.length < 8)
            errors.password = 'Пароль должен содержать не менее 8 символов.';
        if (!errors.password && (!/\p{L}/u.test(password) || !/\p{Nd}/u.test(password)))
            errors.password = 'Добавьте в пароль буквы и цифры.';
        const repeat = readText(data, 'confirm');
        errors.confirm =
            requiredText(repeat, 128, 'Повторите пароль.') ||
            (repeat !== password ? 'Пароли не совпадают.' : undefined);
        if (!data.has('terms')) errors.terms = 'Примите условия деморежима.';
        if (!data.has('consent')) errors.consent = 'Подтвердите согласие на обработку данных.';
    }
    return errors;
}
