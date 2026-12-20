import { useEffect, useRef, type ReactElement, type PointerEvent } from 'react';

import { IMAGES, IMAGE_SETS } from '@shared/config/images';

import { EXAMPLE } from '../model/examples';

function updateTilt(node: HTMLDivElement, clientX: number, clientY: number) {
    const bounds = node.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = ((clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = ((clientY - bounds.top) / bounds.height) * 2 - 1;
    node.style.setProperty('--pointer-x', String(x));
    node.style.setProperty('--pointer-y', String(y));
}

export function DishScene(): ReactElement {
    const scene = useRef<HTMLDivElement>(null);
    const frame = useRef<number | null>(null);
    function cancelFrame() {
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = null;
    }
    function center(event: PointerEvent<HTMLDivElement>) {
        cancelFrame();
        event.currentTarget.style.removeProperty('--pointer-x');
        event.currentTarget.style.removeProperty('--pointer-y');
    }
    function track(event: PointerEvent<HTMLDivElement>) {
        if (event.pointerType !== 'mouse') return;
        const { currentTarget: node, clientX, clientY } = event;
        cancelFrame();
        frame.current = requestAnimationFrame(() => {
            frame.current = null;
            if (
                window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
                node.hasAttribute('data-offscreen')
            )
                return;
            updateTilt(node, clientX, clientY);
        });
    }
    useEffect(() => cancelFrame, []);
    useEffect(() => {
        const node = scene.current;
        if (!node || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(([entry]) =>
            node.toggleAttribute('data-offscreen', !entry.isIntersecting),
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);
    return (
        <div
            ref={scene}
            className="hero-media relative mt-1 tablet:mt-0 tablet:self-center lg:-mt-6 lg:self-start desktop:-mr-6 desktop:-ml-2"
            onPointerMove={track}
            onPointerLeave={center}
            onPointerCancel={center}
        >
            <div className="dish-rig">
                <span aria-hidden="true" className="dish-shadow" />
                <img
                    fetchPriority="high"
                    src={IMAGES.pasta}
                    srcSet={IMAGE_SETS.pasta}
                    sizes="(min-width: 1440px) 680px, (min-width: 834px) 54vw, 100vw"
                    alt="Паста с томатами, базиликом и пармезаном"
                    width={1480}
                    height={1480}
                    className="dish-photo relative w-full"
                />
                <span aria-hidden="true" className="dish-leaf near" />
                <span aria-hidden="true" className="dish-leaf far" />
                <div className="hero-caption absolute bottom-[16%] left-[2%] w-[min(74%,15.5rem)] rounded-panel border border-border px-5 py-3 tablet:bottom-0 tablet:left-[8%] tablet:w-[min(72%,18rem)] lg:bottom-[16%] lg:left-[11%]">
                    <p className="text-lg font-bold">{EXAMPLE.title}</p>
                    <p className="mt-1 text-caption text-muted">Рецепт по фото</p>
                    <p className="mt-2 text-caption font-normal text-muted">
                        {EXAMPLE.minutes} минут · {EXAMPLE.kcal} ккал
                    </p>
                </div>
            </div>
        </div>
    );
}
