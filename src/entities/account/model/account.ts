import { createContext, useContext, useState } from 'react';

import { useImageFile } from '@shared/lib/image';

import { demoProfileApi, DEMO_PROFILE, DEMO_BIO, type ProfileApi } from '../api/profile';
import type { Profile } from './profile';

const REMEMBER_KEY = 'foodlinza.demo.v1';
function remembered(): boolean {
    try {
        return localStorage.getItem(REMEMBER_KEY) === 'true';
    } catch {
        return false;
    }
}
export function useAccountModel(api: ProfileApi = demoProfileApi) {
    const [profile, setProfile] = useState(DEMO_PROFILE);
    const [avatar, setAvatar] = useImageFile();
    const [active, setActive] = useState(remembered);
    const [revision, setRevision] = useState(0);
    async function saveProfile(profile: Profile, signal: AbortSignal) {
        const result = await api.save(profile, signal);
        if (!signal.aborted) setProfile(result);
    }
    function enter(name: string, email: string, remember: boolean) {
        setAvatar();
        setProfile({
            ...DEMO_PROFILE,
            name: name || DEMO_PROFILE.name,
            email: email || DEMO_PROFILE.email,
        });
        setRevision((v) => v + 1);
        setActive(true);
        setRemembered(remember);
    }
    function setRemembered(value: boolean) {
        try {
            if (value) localStorage.setItem(REMEMBER_KEY, 'true');
            else localStorage.removeItem(REMEMBER_KEY);
        } catch {
            /* Деморежим доступен без хранилища. */
        }
    }
    function leave() {
        setRevision((v) => v + 1);
        setAvatar();
        setProfile(DEMO_PROFILE);
        setActive(false);
        setRemembered(false);
    }
    const initials = profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s.charAt(0))
        .join('')
        .toUpperCase();
    return {
        bio: DEMO_BIO,
        profile,
        saveProfile,
        active,
        enter,
        leave,
        initials,
        avatar,
        setAvatar,
        revision,
    };
}
export const AccountContext = createContext<ReturnType<typeof useAccountModel> | null>(null);
export function useAccount(): ReturnType<typeof useAccountModel> {
    const account = useContext(AccountContext);
    if (!account) throw new Error('Требуется AccountProvider');
    return account;
}
