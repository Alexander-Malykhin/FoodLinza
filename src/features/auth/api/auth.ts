import type { Profile } from '@entities/account';

export type Credentials = { email: string; password: string };
export type AuthApi = {
    login: (
        data: Credentials & { remember: boolean },
        signal: AbortSignal,
    ) => Promise<Pick<Profile, 'name' | 'email'>>;
    register: (
        data: Credentials & {
            name: string;
            termsAccepted: boolean;
            consent: boolean;
            consentVersion: string;
            consentProvidedAt: string;
        },
        signal: AbortSignal,
    ) => Promise<Pick<Profile, 'name' | 'email'>>;
    recover: (email: string, signal: AbortSignal) => Promise<void>;
};

export const demoAuthApi: AuthApi = {
    async login({ email }, signal) {
        signal.throwIfAborted();
        return { name: '', email };
    },
    async register({ name, email }, signal) {
        signal.throwIfAborted();
        return { name, email };
    },
    async recover(_email, signal) {
        signal.throwIfAborted();
    },
};
