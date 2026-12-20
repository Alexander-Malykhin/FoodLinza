import { useEffect, useLayoutEffect, useState } from 'react';

type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'foodlinza.theme.v1';

function parseMode(value: string | null | undefined): ThemeMode {
    return value === 'light' || value === 'dark' ? value : 'system';
}

export function useTheme() {
    const [mode, setMode] = useState(() => parseMode(document.documentElement.dataset.theme));

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = mode;
        window.dispatchEvent(new Event('foodlinza:theme'));
    }, [mode]);

    useEffect(() => {
        function synchronize() {
            setMode(parseMode(document.documentElement.dataset.theme));
        }
        window.addEventListener('foodlinza:theme', synchronize);
        return () => window.removeEventListener('foodlinza:theme', synchronize);
    }, []);

    useEffect(() => {
        let storage: Storage;
        try {
            storage = window.localStorage;
        } catch {
            // Синхронизация вкладок недоступна, локальный выбор продолжает работать.
            return;
        }

        function handleStorage(event: StorageEvent) {
            if (event.storageArea !== storage) return;
            if (event.key !== STORAGE_KEY && event.key !== null) return;

            setMode(parseMode(event.newValue));
        }

        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    function changeMode(nextMode: ThemeMode) {
        setMode(nextMode);
        try {
            window.localStorage.setItem(STORAGE_KEY, nextMode);
        } catch {
            // Приватный режим и исчерпание квоты не должны блокировать смену темы.
        }
    }

    return { mode, changeMode };
}
