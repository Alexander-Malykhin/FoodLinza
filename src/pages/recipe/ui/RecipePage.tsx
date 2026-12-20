import { useEffect, useState, type ReactElement } from 'react';

import { Bookmark, Check, Heart, Minus, Pencil, Plus, Share2, ShoppingBasket } from 'lucide-react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';

import { quantity, scaledIngredients, useLibrary, type Recipe } from '@entities/recipe';
import { useDiary } from '@features/meal-diary';
import { useShopping } from '@features/shopping-list';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { Button } from '@shared/ui/button';
import { IconButton } from '@shared/ui/icon-button';
import { Checkbox } from '@shared/ui/toggle';

import { EditRecipe } from './EditRecipe';
import { ShareRecipe } from './ShareRecipe';

export function RecipePage(): ReactElement {
    const { id } = useParams();
    const { pathname } = useLocation();
    const { recipes } = useLibrary();
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe)
        return (
            <div className="page stack">
                <title>Рецепт не найден · FoodLinza</title>
                <h1 className="page-title">Рецепт не найден</h1>
                <Link className="quiet" to="/recipes">
                    Все рецепты
                </Link>
            </div>
        );
    if (pathname.startsWith('/share/')) return <ShareRecipe recipe={recipe} />;
    if (/\/edit\/?$/.test(pathname)) return <EditRecipe recipe={recipe} />;
    return <RecipeDetails recipe={recipe} />;
}
function RecipeDetails({ recipe }: { recipe: Recipe }) {
    const { id, title, minutes, nutrition, steps, image } = recipe;
    const { saved, favorites, favorite, bookmark, setRecent, cooked, setCooked } = useLibrary();
    const { add } = useShopping();
    const diary = useDiary();
    const [params] = useSearchParams();
    const [portions, setPortions] = useState(recipe.portions);
    const [checked, setChecked] = useState<number[]>([]);
    const [added, setAdded] = useState(false);
    const [logged, setLogged] = useState(false);
    const done = cooked.includes(id);
    useEffect(() => {
        setRecent((prev) => (prev[0] === id ? prev : [id, ...prev.filter((x) => x !== id)]));
    }, [id, setRecent]);
    const ingredients = scaledIngredients(recipe, portions);
    const nutrients = [
        [nutrition.kcal, 'ккал'],
        [nutrition.protein + ' г', 'Белки'],
        [nutrition.fat + ' г', 'Жиры'],
        [nutrition.carbs + ' г', 'Углеводы'],
    ];
    return (
        <article className="page recipe-details">
            <title>{title + ' · FoodLinza'}</title>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <p className="subtle">
                    <Link to="/recipes" className="hover:underline">
                        Мои рецепты
                    </Link>{' '}
                    / {title}
                </p>
                <div className="flex items-center gap-1">
                    <Link to={'/recipe/' + id + '/edit'} className="quiet mr-2">
                        <Pencil size={16} />
                        Редактировать
                    </Link>
                    <IconButton
                        label="В избранное"
                        icon={Heart}
                        aria-pressed={favorites.includes(id)}
                        onClick={() => favorite(id)}
                    />
                    <IconButton
                        label="Сохранить в коллекции"
                        icon={Bookmark}
                        aria-pressed={saved.includes(id)}
                        onClick={() => bookmark(id, !saved.includes(id))}
                    />
                </div>
            </div>
            {params.get('demo') === 'photo' && (
                <p role="status" className="mb-5 rounded-panel bg-soft p-4 text-control">
                    Пример результата. Фото не анализировалось. Проверьте состав и количество
                    продуктов перед приготовлением.
                </p>
            )}
            <div className="grid items-start gap-8 tablet:grid-cols-2">
                <img
                    className={
                        'aspect-square w-full rounded-card bg-soft ' +
                        (image === 'pasta' ? 'object-contain' : 'object-cover')
                    }
                    src={IMAGES[image]}
                    srcSet={IMAGE_SETS[image]}
                    sizes="(min-width: 1280px) 600px, (min-width: 834px) 47vw, 100vw"
                    alt={title}
                />
                <div className="stack justify-between tablet:min-h-full tablet:pt-4">
                    <div>
                        <p className="eyebrow uppercase">
                            {image === 'pasta' ? 'Вечер со вкусом Италии' : 'Ваша книга рецептов'}
                        </p>
                        <h1 className="page-title tablet:text-5xl desktop:text-[3.25rem]">
                            {title}
                        </h1>
                    </div>
                    <p className="leading-relaxed text-muted">{recipe.description}</p>
                    <div>
                        <p className="subtle mb-5">{minutes} минут · Легко · На порцию</p>
                        <dl className="grid grid-cols-4 gap-1 border-t border-border pt-5">
                            {nutrients.map(([value, key]) => (
                                <div key={key} className="flex flex-col-reverse gap-2">
                                    <dt className="text-caption text-muted">{key}</dt>
                                    <dd className="text-xl tablet:text-2xl lg:text-3xl">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <div className="my-4 flex items-center justify-between">
                            <span>Порции</span>
                            <div className="flex items-center">
                                <IconButton
                                    icon={Minus}
                                    label="Уменьшить порции"
                                    disabled={portions <= 1}
                                    onClick={() => {
                                        setPortions(portions - 1);
                                        setAdded(false);
                                    }}
                                />
                                <output
                                    className="min-w-6 text-center font-bold"
                                    aria-label="Количество порций"
                                >
                                    {portions}
                                </output>
                                <IconButton
                                    icon={Plus}
                                    label="Увеличить порции"
                                    disabled={portions >= 30}
                                    onClick={() => {
                                        setPortions(portions + 1);
                                        setAdded(false);
                                    }}
                                />
                            </div>
                        </div>
                        {added ? (
                            <Link className="action w-full" to="/shopping">
                                Открыть список покупок
                            </Link>
                        ) : (
                            <Button
                                icon={ShoppingBasket}
                                disabled={checked.length === ingredients.length}
                                onClick={() => {
                                    add(
                                        ingredients.filter((_, i) => !checked.includes(i)),
                                        id,
                                    );
                                    setAdded(true);
                                }}
                            >
                                Добавить в список покупок
                            </Button>
                        )}
                        <Link to={'/share/' + id} className="action secondary mt-4 w-full">
                            <Share2 size={18} />
                            Поделиться рецептом
                        </Link>
                    </div>
                </div>
            </div>
            <div className="mt-12 grid items-start gap-10 tablet:mt-20 lg:grid-cols-[minmax(20rem,1fr)_2fr]">
                <section className="panel">
                    <h2 className="text-2xl">Ингредиенты</h2>
                    <p className="subtle mt-2">Порций · {portions}</p>
                    <ul className="mt-3 divide-y divide-border">
                        {ingredients.map((i, n) => (
                            <li
                                className="flex min-h-16 items-center justify-between gap-3"
                                key={n}
                            >
                                <Checkbox
                                    label={i.name}
                                    checked={checked.includes(n)}
                                    onChange={() =>
                                        setChecked((prev) =>
                                            prev.includes(n)
                                                ? prev.filter((v) => v !== n)
                                                : [...prev, n],
                                        )
                                    }
                                />
                                <strong className="shrink-0 text-control">{quantity(i)}</strong>
                            </li>
                        ))}
                    </ul>
                    <p className="subtle mt-7">
                        Отметьте то, что уже есть дома. В покупки попадут только недостающие
                        продукты.
                    </p>
                </section>
                <section>
                    <h2 className="section-title mb-8">Готовим шаг за шагом</h2>
                    <ol>
                        {steps.map((text, i) => {
                            const [heading, ...rest] = text.split('. ');
                            return (
                                <li
                                    key={i}
                                    className="flex items-start gap-4 border-t border-border py-6 tablet:min-h-34"
                                >
                                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-soft text-control">
                                        {i + 1}
                                    </span>
                                    <div>
                                        <h3 className="text-xl">{heading}</h3>
                                        {rest.length > 0 && (
                                            <p className="mt-2 leading-relaxed text-muted">
                                                {rest.join('. ')}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            </div>
            <div className="mt-6 grid max-w-170 gap-3 sm:grid-cols-2">
                <Button
                    icon={Check}
                    aria-pressed={done}
                    onClick={() =>
                        setCooked(done ? cooked.filter((v) => v !== id) : [...cooked, id])
                    }
                >
                    {done ? 'Приготовлено' : 'Отметить приготовленным'}
                </Button>
                {logged ? (
                    <Link className="action secondary" to="/diary">
                        Открыть дневник
                    </Link>
                ) : (
                    <Button
                        variant="secondary"
                        onClick={() => {
                            diary.add(title, nutrition);
                            setLogged(true);
                        }}
                    >
                        Добавить порцию в дневник
                    </Button>
                )}
            </div>
        </article>
    );
}
