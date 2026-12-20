import type { FieldErrors } from '@shared/api';
import { emailError, requiredText, readText } from '@shared/lib/form';

export type Profile = { name: string; email: string; notifications: boolean };
export function nameError(name: string) {
    return requiredText(name, 60, 'Введите имя.');
}
export function readProfile(data: FormData): Profile {
    return {
        name: readText(data, 'name').trim(),
        email: readText(data, 'email').trim(),
        notifications: data.has('notifications'),
    };
}
export function validateProfile(data: FormData): FieldErrors {
    const { name, email } = readProfile(data);
    return { name: nameError(name), email: emailError(email) };
}
