import { useEffect, useRef, useState } from 'react';

export { useImagePicker } from './useImagePicker';
export { imageError } from './validate';
export function useImageFile(): [string | undefined, (file?: File) => void] {
    const [url, setUrl] = useState<string>();
    const current = useRef<string>(undefined);
    useEffect(
        () => () => {
            if (current.current) URL.revokeObjectURL(current.current);
        },
        [],
    );
    function replace(file?: File) {
        const next = file ? URL.createObjectURL(file) : undefined;
        if (current.current) URL.revokeObjectURL(current.current);
        current.current = next;
        setUrl(next);
    }
    return [url, replace];
}
