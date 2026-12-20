import { useLayoutEffect, type ReactElement } from 'react';

import { Link, useLocation } from 'react-router';

import { LEGAL, LEGAL_IDS, type LegalId } from '@shared/config/legal';

import { documents } from '../model/documents';

export function LegalPage({ documentId }: { documentId: LegalId }): ReactElement {
    const { hash } = useLocation();
    const { title, date, version } = LEGAL[documentId];
    const { sections, lead } = documents[documentId];

    // При прямом открытии якоря и шрифт, и текст могут загрузиться после Layout.
    useLayoutEffect(() => {
        if (!hash) return;
        const target = document.getElementById(hash.slice(1));
        if (!target) return;
        target.scrollIntoView?.({ behavior: 'instant' });
        if (document.fonts?.status !== 'loading') return;
        let cancelled = false;
        const top = window.scrollY;
        void document.fonts.ready.then(() => {
            if (!cancelled && window.scrollY === top)
                target.scrollIntoView?.({ behavior: 'instant' });
        });
        return () => {
            cancelled = true;
        };
    }, [hash]);

    return (
        <article className="page max-w-270">
            <title>{title + ' · FoodLinza'}</title>
            <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-label text-muted">
                <span className="rounded-full bg-soft px-3 py-1.5 font-bold text-text">Проект</span>
                <span>Версия {version}</span>
                <time dateTime={date}>
                    {new Date(date).toLocaleDateString('ru-RU', {
                        dateStyle: 'long',
                        timeZone: 'UTC',
                    })}
                </time>
            </div>
            <h1 className="page-title max-w-180 text-balance max-mobile:text-[clamp(1.5rem,7.7vw,2rem)]">
                {title}
            </h1>
            <p className="mt-4 max-w-[66ch] leading-relaxed">{lead}</p>
            <p className="subtle mt-3 max-w-[70ch]">
                Реквизиты оператора не согласованы. Документ требует юридической проверки до
                публикации.
            </p>
            <div className="mt-8 grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
                <nav aria-label="Содержание" className="min-w-0 border-y border-border py-3">
                    <h2 className="mb-2 text-lg font-bold" id="contents">
                        Содержание
                    </h2>
                    <ol>
                        {sections.map(({ id, heading }, index) => (
                            <li key={id}>
                                <a
                                    href={'#' + id}
                                    className="flex min-h-target items-center gap-3 py-1.5 text-control hover:underline"
                                >
                                    <span className="w-5 shrink-0 text-muted tabular-nums">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    {heading}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>
                <div className="panel grid gap-8 tablet:p-8">
                    {sections.map(({ id, heading, paragraphs }, index) => (
                        <section key={id} id={id} tabIndex={-1} className="grid gap-3">
                            <h2 className="text-xl leading-tight font-bold tablet:text-2xl">
                                {index + 1}. {heading}
                            </h2>
                            {paragraphs.map((text) => (
                                <p key={text} className="max-w-[68ch] leading-relaxed">
                                    {text}
                                </p>
                            ))}
                        </section>
                    ))}
                    <a href="#contents" className="quiet w-fit underline underline-offset-4">
                        К содержанию документа ↑
                    </a>
                </div>
            </div>
            <nav aria-label="Другие документы" className="mt-7 flex flex-wrap gap-x-6">
                {LEGAL_IDS.filter((id) => id !== documentId).map((id) => (
                    <Link
                        className="quiet underline underline-offset-4"
                        key={id}
                        to={LEGAL[id].path}
                    >
                        {LEGAL[id].title}
                    </Link>
                ))}
            </nav>
        </article>
    );
}
