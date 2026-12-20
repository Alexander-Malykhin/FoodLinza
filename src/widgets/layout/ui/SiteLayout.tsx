import { Suspense, useLayoutEffect, useRef, useState, type ReactElement } from 'react';

import { Bell, BookOpen, House, Menu, Plus, Settings, ShoppingBasket } from 'lucide-react';
import { Link, useLocation } from 'react-router';

import { Avatar, useAccount } from '@entities/account';
import { useRecognition } from '@features/recognition';
import { ThemeToggle } from '@features/theme-switcher';
import { LEGAL, LEGAL_IDS } from '@shared/config/legal';
import { Container } from '@shared/ui/container';
import { Dialog } from '@shared/ui/dialog';
import { IconButton } from '@shared/ui/icon-button';
import { Loading } from '@shared/ui/loading';
import { Logo } from '@shared/ui/logo';
import { RouteTransition } from '@shared/ui/motion';

import { CatalogContent } from './CatalogContent';
import { MotionToggle } from './MotionToggle';
import { PageMetadata } from './PageMetadata';

const LANDING = [
    ['/#how', 'Как это работает'],
    ['/#features', 'Возможности'],
    ['/#plans', 'Тарифы'],
];
const PRODUCT = [
    ['/profile', 'Моя кухня'],
    ['/recipes', 'Рецепты'],
    ['/upload', 'Добавить'],
    ['/nutrition', 'КБЖУ'],
    ['/shopping', 'Покупки'],
    ['/feed', 'Лента'],
];
const MOBILE = [
    ['/', 'Главная', House],
    ['/feed', 'Лента', BookOpen],
    ['/upload', 'Создать', Plus],
    ['/shopping', 'Покупки', ShoppingBasket],
    ['/profile', 'Профиль', Settings],
] as const;
const EXTRA = [
    ['/collections', 'Коллекции'],
    ['/diary', 'Дневник питания'],
    ['/settings', 'Настройки'],
];
const INFO = {
    Уведомления: 'Новых уведомлений нет.',
    Помощь: 'Выберите «Добавить», чтобы открыть пример распознавания. Рецепты можно сохранить в своей книге и перенести ингредиенты в покупки.',
};
function activeSection(path: string) {
    if (path.startsWith('/recipe/') || path.startsWith('/share/') || path === '/collections')
        return '/recipes';
    if (path === '/diary') return '/nutrition';
    if (path === '/recognition') return '/upload';
    if (path === '/settings') return '/profile';
    return path;
}
function Header({ marketing }: { marketing: boolean }) {
    const { profile, active } = useAccount();
    const { status } = useRecognition();
    const ready = profile.notifications && status === 'ready';
    const [menu, setMenu] = useState(false);
    const [notifications, setNotifications] = useState(false);
    const { hash, pathname } = useLocation();
    const publicLink =
        pathname === '/plans' ? '/#plans' : pathname === '/' ? '/' + (hash || '#how') : '';
    const productLink = activeSection(pathname);
    const links = marketing ? LANDING : PRODUCT;
    return (
        <header className="mt-4 -mx-2 flex min-h-16 items-center justify-between gap-1 rounded-full border border-border bg-surface py-1.5 pr-2 pl-4 tablet:mx-0 tablet:min-h-19 tablet:pr-4 tablet:pl-5">
            <Link
                to="/"
                className="grid size-target place-items-center"
                aria-label="FoodLinza — главная"
            >
                <Logo />
            </Link>
            <nav className="hidden lg:flex" aria-label="Основное меню">
                {links.map(([to, label]) =>
                    marketing ? (
                        <Link
                            key={to}
                            className="nav-item"
                            to={to}
                            aria-current={to === publicLink ? 'location' : undefined}
                        >
                            {label}
                        </Link>
                    ) : (
                        <Link
                            key={to}
                            to={to}
                            className="nav-item"
                            aria-current={to === productLink ? 'page' : undefined}
                        >
                            {label}
                        </Link>
                    ),
                )}
            </nav>
            <div className="flex items-center gap-0.5 tablet:gap-2">
                <MotionToggle />
                <ThemeToggle />
                {marketing ? (
                    <div className="hidden gap-2 tablet:flex">
                        <Link
                            to={active ? '/profile' : '/login'}
                            className="action compact secondary min-w-22"
                        >
                            {active ? 'Моя кухня' : 'Войти'}
                        </Link>
                        <Link
                            to={active ? '/upload' : '/register'}
                            className="action compact min-w-27"
                        >
                            Начать
                        </Link>
                    </div>
                ) : (
                    <div className="hidden items-center gap-1 lg:flex">
                        <IconButton
                            icon={Bell}
                            label={ready ? 'Уведомления · Рецепт готов' : 'Уведомления'}
                            title={ready ? 'Рецепт готов' : 'Уведомления'}
                            onClick={() => setNotifications(true)}
                        />
                        <Link
                            to="/profile"
                            aria-label="Профиль"
                            className="grid size-target place-items-center rounded-full bg-surface-secondary text-label font-bold"
                        >
                            <Avatar />
                        </Link>
                    </div>
                )}
                <div className={marketing ? 'tablet:hidden' : 'lg:hidden'}>
                    <IconButton icon={Menu} label="Открыть меню" onClick={() => setMenu(true)} />
                </div>
            </div>
            {menu && (
                <Dialog appearance="menu" title="Меню" onClose={() => setMenu(false)}>
                    <nav className="grid gap-1" aria-label="Мобильное меню">
                        {[
                            ...(marketing ? LANDING : []),
                            ...PRODUCT,
                            ...EXTRA,
                            ['/login', 'Войти'],
                            ['/register', 'Начать'],
                        ].map(([to, label]) => (
                            <Link className="nav-item justify-start" key={to} to={to}>
                                {label}
                            </Link>
                        ))}
                    </nav>
                </Dialog>
            )}
            {notifications && (
                <Dialog title="Уведомления" onClose={() => setNotifications(false)}>
                    {ready ? (
                        <Link
                            className="quiet"
                            to="/recognition"
                            onClick={() => setNotifications(false)}
                        >
                            Рецепт готов · Открыть
                        </Link>
                    ) : (
                        INFO.Уведомления
                    )}
                </Dialog>
            )}
        </header>
    );
}
function Footer({ marketing }: { marketing: boolean }) {
    const [help, setHelp] = useState(false);
    return (
        <footer
            className={`${marketing ? 'flex' : 'hidden lg:flex'} flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-border text-label text-muted`}
        >
            <Link to="/" className="flex min-h-target items-center gap-3" aria-label="FoodLinza">
                <Logo />
                <span className="hidden desktop:inline">Готовьте то, что вдохновляет.</span>
            </Link>
            <nav
                aria-label="Помощь и документы"
                className="flex flex-col items-start gap-x-5 max-tablet:order-last max-tablet:w-full tablet:flex-row tablet:flex-wrap"
            >
                <button
                    className="min-h-target cursor-pointer hover:text-text hover:underline"
                    onClick={() => setHelp(true)}
                >
                    Помощь
                </button>
                {LEGAL_IDS.map((id) => (
                    <Link
                        key={id}
                        className="inline-flex min-h-target items-center hover:text-text hover:underline"
                        to={LEGAL[id].path}
                    >
                        {LEGAL[id].title}
                    </Link>
                ))}
            </nav>
            <span>© 2026</span>
            {help && (
                <Dialog title="Помощь" onClose={() => setHelp(false)}>
                    {INFO.Помощь}
                </Dialog>
            )}
        </footer>
    );
}

function observeHeader(slot: HTMLElement, content: HTMLElement) {
    const updateScroll = () => {
        const scrolled = window.scrollY > 0;
        if (scrolled !== (slot.dataset.scrolled === 'true')) {
            slot.dataset.scrolled = String(scrolled);
        }
    };

    // Учитываем высоту страницы без шапки, чтобы её закрепление не меняло само условие.
    const updateLayout = () => {
        const height = document.body.offsetHeight - slot.offsetHeight;
        slot.toggleAttribute('data-floating', height > document.documentElement.clientHeight);
    };
    const observer = new ResizeObserver(updateLayout);
    observer.observe(content);
    window.addEventListener('resize', updateLayout);
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateLayout();
    updateScroll();
    return () => {
        observer.disconnect();
        window.removeEventListener('resize', updateLayout);
        window.removeEventListener('scroll', updateScroll);
        slot.removeAttribute('data-floating');
        slot.removeAttribute('data-scrolled');
    };
}

export function SiteLayout(): ReactElement {
    const { pathname, hash, search } = useLocation();
    const marketing =
        ['/', '/plans', '/login', '/register', '/recover'].includes(pathname) ||
        LEGAL_IDS.some((id) => LEGAL[id].path === pathname);
    const header = useRef<HTMLDivElement>(null);
    const main = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        if (marketing || !header.current || !main.current || !('ResizeObserver' in window)) return;
        return observeHeader(header.current, main.current);
    }, [marketing]);

    useLayoutEffect(() => {
        if (hash) {
            const target = document.getElementById(hash.slice(1));
            if (target) {
                target.scrollIntoView?.();
                return;
            }
        }
        main.current?.focus({ preventScroll: true });
        if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, hash]);
    return (
        <div className="site">
            <div aria-hidden="true" className="atmosphere">
                <span className="glow dawn" />
                <span className="glow dusk" />
                <span className="light-ribbons" />
                <span className="ripple" />
                <span className="reflection" />
            </div>
            <PageMetadata />
            <a
                className="sr-only focus:not-sr-only focus:bg-brand focus:p-3 focus:text-on-brand"
                href="#main-content"
            >
                К содержанию
            </a>
            <div ref={header}>
                <Container>
                    <Header marketing={marketing} />
                </Container>
            </div>
            <main id="main-content" ref={main} tabIndex={-1} className="route">
                <Container>
                    <Suspense fallback={<Loading />}>
                        <RouteTransition path={pathname}>
                            <CatalogContent />
                        </RouteTransition>
                    </Suspense>
                </Container>
            </main>
            <Container>
                <Footer marketing={marketing} />
            </Container>
            {!marketing && (
                <nav
                    aria-label="Быстрый доступ"
                    className="bottom-nav fixed inset-x-0 bottom-0 z-(--z-navigation) grid-cols-5 border-t border-border bg-surface lg:hidden"
                >
                    {MOBILE.map(([to, label, Icon]) => (
                        <Link
                            key={to}
                            to={pathname === to ? { pathname, hash, search } : to}
                            replace={pathname === to}
                            aria-current={to === activeSection(pathname) ? 'page' : undefined}
                            className="flex min-h-target flex-col items-center justify-center gap-1 text-badge text-muted aria-[current=page]:font-bold aria-[current=page]:text-text"
                        >
                            <span
                                className={`grid size-9 place-items-center rounded-control ${to === '/upload' ? 'bg-brand text-on-brand' : ''}`}
                            >
                                <Icon size={20} strokeWidth={1.5} />
                            </span>
                            {label}
                        </Link>
                    ))}
                </nav>
            )}
        </div>
    );
}
