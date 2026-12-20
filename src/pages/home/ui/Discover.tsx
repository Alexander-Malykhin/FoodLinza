import { useState, type ReactElement } from 'react';

import { BookOpen, ChartNoAxesColumn, House, ShoppingBasket } from 'lucide-react';
import { Link } from 'react-router';

import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { Sequence } from '@shared/ui/motion';
import { Checkbox } from '@shared/ui/toggle';

import { EXAMPLE, STORIES } from '../model/examples';

const STEPS = [
    [
        'Выберите фото блюда',
        'Для лучшего результата снимайте при дневном свете. Блюдо должно быть хорошо видно целиком.',
    ],
    [
        'Разложим всё по полочкам',
        'Название, состав и понятные шаги — в одном рецепте, который можно уточнить.',
    ],
    ['Остаётся приготовить', 'Настройте порции, соберите покупки и позовите близких к столу.'],
];

export function Discover(): ReactElement {
    const [active, setActive] = useState(0);
    return (
        <>
            <section id="how">
                <Sequence block>
                    <p className="eyebrow">Как это работает</p>
                    <h2 className="landing-title">
                        Один снимок.
                        <br />И пора готовить.
                    </h2>
                    <p className="mt-7 text-muted tablet:mt-14">
                        Сфотографируйте блюдо или выберите снимок из галереи.
                        <br />
                        Мы предложим рецепт, который можно уточнить.
                    </p>
                </Sequence>
                <Sequence className="mt-9 grid items-start gap-8 tablet:mt-20 lg:grid-cols-2 lg:gap-14">
                    <div
                        data-step={active}
                        className="story-scene relative aspect-[1.27] rounded-card bg-soft"
                    >
                        <img
                            loading="lazy"
                            src={IMAGES.toast}
                            width={742}
                            height={602}
                            srcSet={IMAGE_SETS.toast}
                            sizes="auto, (min-width: 1024px) 400px, 62vw"
                            alt="Тост с яйцом и авокадо"
                            className="absolute top-[6%] left-[4%] w-[62%] rounded-panel"
                        />
                        <div className="absolute right-[6%] bottom-[10%] w-[52%] rounded-card bg-surface px-[5%] pb-[6%]">
                            <img
                                loading="lazy"
                                src={IMAGES.pasta}
                                width={840}
                                height={840}
                                srcSet={IMAGE_SETS.pasta}
                                sizes="auto, (min-width: 1024px) 200px, 28vw"
                                alt=""
                                className="mx-auto w-2/3"
                            />
                            <strong className="text-label tablet:text-lg">Рецепт уже у вас</strong>
                            <p className="mt-2 text-caption text-muted">Продукты · Шаги</p>
                        </div>
                    </div>
                    <div>
                        <ol>
                            {STEPS.map(([title, text], i) => (
                                <li className="border-t border-border" key={title}>
                                    <button
                                        type="button"
                                        className="group flex w-full cursor-pointer items-start gap-5 py-5 text-left tablet:py-7"
                                        aria-pressed={active === i}
                                        onPointerEnter={(event) => {
                                            if (event.pointerType === 'mouse') setActive(i);
                                        }}
                                        onClick={() => setActive(i)}
                                    >
                                        <span className="mt-1 shrink-0 whitespace-nowrap text-caption group-aria-pressed:text-accent">
                                            0{i + 1}
                                        </span>
                                        <span>
                                            <span className="block text-xl tablet:text-2xl">
                                                {title}
                                            </span>
                                            <span className="subtle mt-3 block">{text}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                        <Link to="/upload" className="action mt-5 w-full sm:max-w-68">
                            Выбрать фото
                        </Link>
                        <p className="mt-4 text-caption text-muted">
                            В деморежиме доступны примеры рецептов.
                        </p>
                    </div>
                </Sequence>
            </section>
            <section id="features">
                <Sequence block>
                    <p className="eyebrow">Ваше пространство для вкусного</p>
                    <h2 className="landing-title">
                        Одна кухня.
                        <br />
                        Много возможностей.
                    </h2>
                </Sequence>
                <Sequence className="mt-10 grid gap-6 tablet:mt-20 tablet:grid-cols-2">
                    <Link to="/recipes" className="panel stack">
                        <BookOpen />
                        <h3 className="section-title">Ваша книга рецептов</h3>
                        <p className="subtle">
                            Любимые вкусы, сохранённые находки и блюда, которые хочется повторить.
                        </p>
                        <div className="mt-auto grid grid-cols-2 gap-4">
                            {(['toast', 'oats'] as const).map((image) => (
                                <img
                                    key={image}
                                    src={IMAGES[image]}
                                    srcSet={IMAGE_SETS[image]}
                                    sizes="auto, (min-width: 834px) 300px, 45vw"
                                    alt=""
                                    loading="lazy"
                                    className="h-32 w-full rounded-panel object-cover"
                                />
                            ))}
                        </div>
                    </Link>
                    <Link to="/nutrition" className="panel stack bg-soft">
                        <ChartNoAxesColumn />
                        <h3 className="section-title">Баланс без сложных таблиц</h3>
                        <p className="text-control">
                            Калории и БЖУ с учётом ваших параметров, активности и цели.
                        </p>
                        <p className="mt-auto text-5xl">{EXAMPLE.goal}</p>
                        <p className="text-caption">ккал · пример дневного ориентира</p>
                    </Link>
                    <article className="panel stack">
                        <ShoppingBasket />
                        <h3 className="section-title">
                            <Link to="/shopping">Покупки по делу</Link>
                        </h3>
                        <p className="subtle">
                            Продукты из нескольких рецептов собираются в один понятный список.
                        </p>
                        <div className="grid">
                            {EXAMPLE.ingredients.map((label, i) => (
                                <Checkbox label={label} key={label} defaultChecked={i === 0} />
                            ))}
                        </div>
                    </article>
                    <Link to="/profile" className="panel stack">
                        <House />
                        <h3 className="section-title">Кухня в вашем ритме</h3>
                        <p className="subtle">
                            Коллекции, история, настройки и маленькие победы — в личном кабинете.
                        </p>
                        <div className="mt-auto flex items-center gap-4">
                            <span className="grid size-16 place-items-center rounded-full bg-surface-secondary font-bold">
                                {EXAMPLE.initials}
                            </span>
                            <p className="text-xl">
                                {EXAMPLE.recipeCount} рецепта
                                <br />
                                <span className="subtle">и ещё столько хочется попробовать</span>
                            </p>
                        </div>
                    </Link>
                </Sequence>
            </section>
            <section>
                <Sequence block>
                    <p className="eyebrow">На каждый день и особенный случай</p>
                    <h2 className="landing-title">
                        На завтрак. На ужин.
                        <br />
                        На ваше настроение.
                    </h2>
                </Sequence>
                <Sequence className="mt-9 grid gap-6 tablet:mt-20 tablet:grid-cols-3">
                    {STORIES.map(([image, title, desc]) => (
                        <Link key={image} to={'/recipe/' + image}>
                            <div className="overflow-clip rounded-panel">
                                <img
                                    className={`recipe-photo aspect-[1.325] ${image === 'pasta' ? 'contain' : ''}`}
                                    src={IMAGES[image]}
                                    srcSet={IMAGE_SETS[image]}
                                    sizes="(min-width: 834px) 400px, 100vw"
                                    loading="lazy"
                                    alt=""
                                />
                            </div>
                            <h3 className="mt-3 text-2xl">{title}</h3>
                            <p className="subtle mt-2">{desc}</p>
                        </Link>
                    ))}
                </Sequence>
            </section>
        </>
    );
}
