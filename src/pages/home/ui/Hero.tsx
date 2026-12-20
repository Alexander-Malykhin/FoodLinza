import type { ReactElement } from 'react';

import { Link } from 'react-router';

import { PhotoMode } from '@shared/ui/photo-mode';

import { DishScene } from './DishScene';
import { Marquee } from './Marquee';

export function Hero(): ReactElement {
    return (
        <>
            <section className="hero grid items-start pt-7 tablet:min-h-177 tablet:grid-cols-[46%_54%] tablet:pt-12 tablet:max-lg:pb-20 desktop:grid-cols-[48%_52%]">
                <div className="hero-copy relative z-1">
                    <p className="eyebrow">Ваша личная кухня</p>
                    <h1 className="text-hero">
                        <span>От фото</span> <span>до первого</span>{' '}
                        <span className="text-accent">кусочка.</span>
                    </h1>
                    <p className="mt-5 max-w-108 text-[0.9375rem] leading-relaxed text-muted tablet:mt-8 tablet:text-lg">
                        Загрузите фото блюда. Мы подберём ингредиенты и распишем шаги
                        <span className="hidden tablet:inline"> приготовления</span>.
                    </p>
                    <div className="mt-7 flex flex-col items-center tablet:mt-10 tablet:items-start">
                        <PhotoMode />
                        <Link to="/upload" className="action mt-8 w-full tablet:max-w-82">
                            Получить рецепт по фото
                        </Link>
                        <a
                            href="#how"
                            className="mt-1 inline-flex min-h-target items-center text-label text-muted hover:underline"
                        >
                            Как это работает
                        </a>
                    </div>
                </div>
                <DishScene />
            </section>
            <Marquee />
        </>
    );
}
