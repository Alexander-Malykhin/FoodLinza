import type { ReactElement } from 'react';

import { Link2, Share2, X } from 'lucide-react';
import { Link } from 'react-router';

import { useLibrary, quantity, type Recipe } from '@entities/recipe';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { CopyButton } from '@shared/ui/copy-button';
import { Input } from '@shared/ui/input';

export function ShareRecipe({ recipe }: { recipe: Recipe }): ReactElement {
    const path = '/recipe/' + recipe.id;
    const link = new URL(path, window.location.origin).href;
    const edited = useLibrary().edited.includes(recipe.id);
    const text = [
        recipe.title,
        recipe.minutes + ' мин · порций ' + recipe.portions,
        ...recipe.ingredients.map((i) => i.name + ' · ' + quantity(i)),
        ...recipe.steps.map((s, i) => i + 1 + '. ' + s),
    ].join('\n');
    return (
        <div className="page focus-page">
            <title>Поделиться рецептом · FoodLinza</title>
            <section className="panel stack mx-auto max-w-170 tablet:mt-3 tablet:p-8">
                <div className="flex items-center justify-between">
                    <Share2 size={22} />
                    <Link
                        aria-label="Закрыть"
                        className="grid size-target place-items-center"
                        to={path}
                    >
                        <X />
                    </Link>
                </div>
                <h1 className="section-title text-xl tablet:text-3xl">Вкусным стоит делиться</h1>
                <p className="subtle">
                    Отправьте рецепт друзьям. Они смогут открыть его даже без аккаунта.
                </p>
                <div className="my-1 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <img
                        src={IMAGES[recipe.image]}
                        srcSet={IMAGE_SETS[recipe.image]}
                        sizes="(min-width: 640px) 128px, 168px"
                        className="share-image mx-auto w-42 rounded-panel object-contain sm:mx-0 sm:w-32"
                        alt=""
                    />
                    <div>
                        <h2 className="text-xl font-bold">{recipe.title}</h2>
                        <p className="subtle mt-2">
                            {recipe.minutes} минут · Порций {recipe.portions}
                        </p>
                    </div>
                </div>
                <Input
                    icon={Link2}
                    label="Ссылка на рецепт"
                    readOnly
                    value={link}
                    onFocus={(e) => e.target.select()}
                />
                <CopyButton text={link} label="Скопировать ссылку" />
                <p className="subtle">Локальная ссылка на исходный пример.</p>
                {edited && (
                    <div className="stack">
                        <p className="subtle">Чтобы отправить свою версию, скопируйте её текст.</p>
                        <CopyButton text={text} label="Скопировать свой рецепт" />
                    </div>
                )}
            </section>
        </div>
    );
}
