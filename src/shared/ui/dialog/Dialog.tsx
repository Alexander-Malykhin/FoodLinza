import { useEffect, useId, useRef, type ReactNode, type ReactElement } from 'react';

import { X } from 'lucide-react';

import { IconButton } from '../icon-button';

type DialogProps = {
    appearance?: 'menu' | 'modal';
    title: string;
    children: ReactNode;
    onClose: () => void;
};

export function Dialog({
    appearance = 'modal',
    title,
    children,
    onClose,
}: DialogProps): ReactElement {
    const ref = useRef<HTMLDialogElement>(null);
    const id = useId();
    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        element.showModal();
        return () => element.close();
    }, []);
    function dismiss() {
        const element = ref.current;
        if (!element?.open) return;
        element.close();
        const transitions =
            element.getAnimations?.().filter((animation) => 'transitionProperty' in animation) ??
            [];
        if (!transitions.length) {
            onClose();
            return;
        }
        void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
            if (ref.current === element && !element.open) onClose();
        });
    }
    return (
        <dialog
            data-appearance={appearance}
            aria-labelledby={id}
            ref={ref}
            onCancel={(event) => {
                event.preventDefault();
                dismiss();
            }}
            onClick={(event) => {
                if (
                    appearance === 'menu' &&
                    event.target instanceof Element &&
                    event.target.closest('a')
                ) {
                    dismiss();
                    return;
                }
                const rect = event.currentTarget.getBoundingClientRect();
                if (
                    event.target === event.currentTarget &&
                    (event.clientX < rect.left ||
                        event.clientX > rect.right ||
                        event.clientY < rect.top ||
                        event.clientY > rect.bottom)
                )
                    dismiss();
            }}
        >
            <div className="mb-5 flex items-center justify-between gap-2">
                <h2 className="text-title" id={id}>
                    {title}
                </h2>
                <IconButton icon={X} label="Закрыть" onClick={dismiss} />
            </div>
            {children}
        </dialog>
    );
}
