import { useLayoutEffect, useRef, type PropsWithChildren, type ReactElement } from 'react';

export function Sequence({
    children,
    className,
    block = false,
}: PropsWithChildren<{ className?: string; block?: boolean }>): ReactElement {
    const group = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const node = group.current;
        if (
            !node ||
            !('IntersectionObserver' in window) ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.removeAttribute('data-waiting');
                entry.target.setAttribute('data-entered', '');
                observer.unobserve(entry.target);
            }
        });
        const items = block ? [node] : Array.from(node.children);
        const pending = items.filter((child) => !child.hasAttribute('data-entered'));
        for (const child of pending) {
            child.setAttribute('data-waiting', '');
            observer.observe(child);
        }
        return () => {
            observer.disconnect();
            for (const child of pending) child.removeAttribute('data-waiting');
        };
    }, [children, block]);
    return (
        <div ref={group} className={(block ? 'reveal-block ' : 'sequence ') + (className ?? '')}>
            {children}
        </div>
    );
}
