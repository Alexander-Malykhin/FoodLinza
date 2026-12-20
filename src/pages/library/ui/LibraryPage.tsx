import { useState, type ReactElement } from 'react';

import { Plus, Search } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router';

import { RecipeCard, useLibrary } from '@entities/recipe';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { Sequence } from '@shared/ui/motion';
import { Chip } from '@shared/ui/choice';
import { Input } from '@shared/ui/input';
import { LegalLink } from '@shared/ui/legal-link';

import { CollectionForm } from './CollectionForm';

function EmptyBook() {
    return (
        <section className="panel empty-book mx-auto max-w-262 bg-soft text-center">
            <div className="stack mx-auto max-w-122 items-center">
                <img
                    src={IMAGES.pasta}
                    srcSet={IMAGE_SETS.pasta}
                    sizes="180px"
                    alt=""
                    width="180"
                    height="180"
                />
                <p className="subtle">Ваша книга рецептов</p>
                <h1 className="page-title">Здесь скоро будет вкусно.</h1>
                <p className="max-w-100 leading-relaxed text-muted">
                    Сохраняйте находки из ленты или добавьте своё фото. Рецепты, к которым хочется
                    возвращаться, будут здесь.
                </p>
                <Link to="/upload" className="action mt-4 w-full max-w-88">
                    <Plus size={18} />
                    Создать первый рецепт
                </Link>
                <Link to="/feed" className="action secondary w-full max-w-88">
                    Заглянуть в ленту
                </Link>
            </div>
        </section>
    );
}
export function LibraryPage(): ReactElement {
    const { recipes, saved, favorites, collections: folders } = useLibrary();
    const [modal, setModal] = useState<'new' | 'edit'>();
    const collections = useLocation().pathname === '/collections';
    const [params, setParams] = useSearchParams();
    const selected = folders.find((f) => f.id === params.get('group'));
    const group = selected ? { group: selected.id } : undefined;
    const search = params.get('q')?.slice(0, 100) ?? '';
    const starred = params.get('filter') === 'favorite';
    const title = collections ? 'Коллекции' : 'Рецепты';
    const list = recipes.filter(
        (r) =>
            (!collections || (selected?.ids ?? saved).includes(r.id)) &&
            (!starred || favorites.includes(r.id)) &&
            [r.title, ...r.ingredients.map((i) => i.name)]
                .join(' ')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
    );
    return (
        <div className={collections && !saved.length ? 'page focus-page' : 'page'}>
            <title>{title + ' · FoodLinza'}</title>
            {collections && !saved.length && !folders.length ? (
                <EmptyBook />
            ) : (
                <div className="stack">
                    <p className="subtle">Ваша книга рецептов</p>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h1 className="page-title">{title}</h1>
                        <Link to="/upload" className="action compact">
                            <Plus size={16} />
                            Создать рецепт
                        </Link>
                    </div>
                    <div className="max-w-144">
                        <Input
                            icon={Search}
                            label="Поиск"
                            type="search"
                            hint="Поисковый запрос виден в адресе страницы."
                            maxLength={100}
                            placeholder="Блюдо или ингредиент"
                            value={search}
                            onChange={(e) =>
                                setParams(
                                    {
                                        ...group,
                                        ...(starred ? { filter: 'favorite' } : {}),
                                        q: e.target.value,
                                    },
                                    { replace: true },
                                )
                            }
                        />
                        <p className="mt-1 text-caption text-muted">
                            <LegalLink />
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            className="pill"
                            aria-current={!collections && !starred ? 'page' : undefined}
                            to="/recipes"
                        >
                            Все рецепты
                        </Link>
                        <Link
                            className="pill"
                            aria-current={collections && !selected ? 'page' : undefined}
                            to="/collections"
                        >
                            Коллекции · {saved.length}
                        </Link>
                        <Chip
                            selected={starred}
                            onClick={() =>
                                setParams({
                                    ...group,
                                    q: search,
                                    ...(starred ? {} : { filter: 'favorite' }),
                                })
                            }
                        >
                            Избранное
                        </Chip>
                    </div>
                    {collections && (
                        <div className="flex flex-wrap items-center gap-3">
                            {folders.map((f) => (
                                <Link
                                    className="pill"
                                    aria-current={selected === f ? 'page' : undefined}
                                    key={f.id}
                                    to={'/collections?group=' + f.id}
                                >
                                    {f.name} · {f.ids.length}
                                </Link>
                            ))}
                            {selected && (
                                <button className="quiet" onClick={() => setModal('edit')}>
                                    Изменить коллекцию
                                </button>
                            )}
                            <button className="quiet" onClick={() => setModal('new')}>
                                <Plus size={16} />
                                Создать коллекцию
                            </button>
                            {modal && (
                                <CollectionForm
                                    id={modal === 'edit' ? selected?.id : undefined}
                                    close={() => setModal(undefined)}
                                    select={(id) => {
                                        setParams(id ? { group: id } : {});
                                        setModal(undefined);
                                    }}
                                />
                            )}
                        </div>
                    )}
                    <Sequence className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map((r) => (
                            <RecipeCard key={r.id} recipe={r} />
                        ))}
                    </Sequence>
                    {!list.length && (
                        <div className="panel" role="status">
                            <p>По вашему запросу ничего не нашлось.</p>
                            <button className="quiet" onClick={() => setParams({})}>
                                Сбросить фильтры
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
