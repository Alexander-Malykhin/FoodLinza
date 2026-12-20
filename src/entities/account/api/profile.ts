import { ApiError, isRecord } from '@shared/api';
import { emailError } from '@shared/lib/form';

import { nameError, type Profile } from '../model/profile';

export const DEMO_BIO = 'Люблю простые рецепты и сезонные продукты.';
export const DEMO_PROFILE: Profile = {
    name: 'Анна Котова',
    email: 'anna@example.com',
    notifications: true,
};
export type ProfileApi = { save: (profile: Profile, signal: AbortSignal) => Promise<Profile> };
export function decodeProfile(value: unknown): Profile {
    if (
        !isRecord(value) ||
        typeof value.name !== 'string' ||
        nameError(value.name) ||
        typeof value.email !== 'string' ||
        emailError(value.email) ||
        typeof value.notifications !== 'boolean'
    )
        throw new ApiError('invalid');
    return {
        name: value.name.trim(),
        email: value.email.trim(),
        notifications: value.notifications,
    };
}
export const demoProfileApi: ProfileApi = {
    async save(profile, signal) {
        signal.throwIfAborted();
        return decodeProfile(profile);
    },
};
