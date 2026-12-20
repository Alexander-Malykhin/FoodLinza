import type { ReactElement } from 'react';

import { Link, useSearchParams } from 'react-router';

import { RecipeCard, useLibrary } from '@entities/recipe';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { Sequence } from '@shared/ui/motion';
import { Chip } from '@shared/ui/choice';

import { STORIES, WEEKLY_STORY } from '../api/stories';

const CATEGORIES = ['Все', 'Рецепты', 'Советы', 'Новости'];
export function FeedPage(): ReactElement {
    const { recipes } = useLibrary();
    const [params, setParams] = useSearchParams();
    const active = CATEGORIES.find((c) => c === params.get('category')) ?? 'Все';
    const featured = recipes.find((recipe) => recipe.id === WEEKLY_STORY.id);
    const stories = STORIES.filter(
        (s) =>
            (active === 'Все' || s.category === active) &&
            recipes.some((recipe) => recipe.id === s.id),
    );
    return (
        <div className="page">
            <title>Лента рецептов · FoodLinza</title>
            <p className="eyebrow">Журнал рецептов</p>
            <h1 className="page-title tablet:text-5xl">Идеи, которые хочется попробовать.</h1>
            <p className="mt-4 text-muted">
                Немного вдохновения, простых рецептов и любви к повседневному.
            </p>
            {featured && (
                <section className="panel mt-10 grid items-center gap-4 tablet:grid-cols-2 tablet:px-12">
                    <div className="stack items-start">
                        <p className="subtle">История недели</p>
                        <h2 className="page-title tablet:text-5xl">{WEEKLY_STORY.title}</h2>
                        <p className="max-w-100 leading-relaxed text-muted">{WEEKLY_STORY.intro}</p>
                        <Link
                            to={'/recipe/' + featured.id}
                            className="action w-full tablet:mt-4 tablet:w-64"
                        >
                            Открыть историю
                        </Link>
                    </div>
                    <img
                        className="mx-auto w-full max-w-112"
                        src={IMAGES[WEEKLY_STORY.image]}
                        srcSet={IMAGE_SETS[WEEKLY_STORY.image]}
                        sizes="(min-width: 448px) 448px, 100vw"
                        alt={featured.title}
                        width="1480"
                        height="1480"
                    />
                </section>
            )}
            <div className="my-7 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                    <Chip
                        key={c}
                        selected={active === c}
                        onClick={() => setParams(c === 'Все' ? {} : { category: c })}
                    >
                        {c}
                    </Chip>
                ))}
            </div>
            <Sequence className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {stories.map((s) => {
                    const recipe = recipes.find((r) => r.id === s.id);
                    return recipe && <RecipeCard key={s.id} recipe={recipe} story={s} />;
                })}
            </Sequence>
            {!stories.length && (
                <p role="status" className="panel text-center">
                    {active === 'Новости'
                        ? 'Свежих новостей пока нет.'
                        : 'В этом разделе пока нет историй.'}
                </p>
            )}
        </div>
    );
}
