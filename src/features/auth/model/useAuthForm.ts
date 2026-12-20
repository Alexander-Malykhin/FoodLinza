import { useState } from 'react';

import { useAccount } from '@entities/account';
import { LEGAL } from '@shared/config/legal';
import { readText, useForm } from '@shared/lib/form';

import { demoAuthApi, type AuthApi } from '../api/auth';
import { type AuthMode, validateAuth } from './validation';

export function useAuthForm(mode: AuthMode, onEnter: () => void, api: AuthApi = demoAuthApi) {
    const [success, setSuccess] = useState(false);
    const { enter } = useAccount();
    const form = useForm(
        (data) => validateAuth(mode, data),
        async (data, signal) => {
            const email = readText(data, 'email').trim();
            if (mode === 'recover') {
                await api.recover(email, signal);
                if (!signal.aborted) setSuccess(true);
                return;
            }
            const password = readText(data, 'password');
            const remember = mode === 'login' && data.has('remember');
            const profile =
                mode === 'register'
                    ? await api.register(
                          {
                              name: readText(data, 'name').trim(),
                              email,
                              password,
                              termsAccepted: data.has('terms'),
                              consent: data.has('consent'),
                              consentVersion: LEGAL.consent.version,
                              consentProvidedAt: new Date().toISOString(),
                          },
                          signal,
                      )
                    : await api.login({ email, password, remember }, signal);
            if (signal.aborted) return;
            enter(profile.name, profile.email, remember);
            onEnter();
        },
    );
    return { ...form, success, clearSuccess: () => setSuccess(false) };
}
