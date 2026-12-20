import type { ReactElement } from 'react';

import { Bookmark } from 'lucide-react';
import { Link } from 'react-router';

import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { IconButton } from '@shared/ui/icon-button';

import { useLibrary } from '../model/library';
import type { Recipe } from '../model/types';

type Props = { recipe: Recipe; story?: { title: string; category: string; detail: string } };
export function RecipeCard({ recipe, story }: Props): ReactElement {
    const { saved, bookmark } = useLibrary();
    const active = saved.includes(recipe.id);
    return (
        <article className="recipe-card relative min-w-0">
            <Link className="group block rounded-panel" to={'/recipe/' + recipe.id}>
                <div className="overflow-clip rounded-panel">
                    <img
                        loading="lazy"
                        src={IMAGES[recipe.image]}
                        srcSet={IMAGE_SETS[recipe.image]}
                        sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 100vw"
                        alt=""
                        className={'recipe-photo ' + (recipe.image === 'pasta' ? 'contain' : '')}
                    />
                </div>
                {story && (
                    <p className="mt-4 text-caption text-muted uppercase">{story.category}</p>
                )}
                <h2 className="mt-3 text-xl font-medium group-hover:underline">
                    {story?.title ?? recipe.title}
                </h2>
                <p className="subtle mt-2">
                    {story?.detail ??
                        recipe.minutes + ' минут · ' + recipe.nutrition.kcal + ' ккал'}
                </p>
            </Link>
            <div className="absolute top-2 right-2">
                <IconButton
                    variant="surface"
                    label={'Сохранить в коллекции · ' + recipe.title}
                    icon={Bookmark}
                    aria-pressed={active}
                    onClick={() => bookmark(recipe.id, !active)}
                />
            </div>
        </article>
    );
}
