import type { ReactElement } from 'react';

import { Settings } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';

import { Avatar, useAccount } from '@entities/account';
import { RecipeCard, useLibrary } from '@entities/recipe';
import { useRecognition } from '@features/recognition';
import { Sequence } from '@shared/ui/motion';
import { Chip } from '@shared/ui/choice';

const TABS = ['Мои рецепты', 'Сохранённое', 'Коллекции', 'Избранное', 'История'];
export function ProfilePage(): ReactElement {
    const { profile, bio, active } = useAccount();
    const { recipes, saved, favorites, recent, cooked } = useLibrary();
    const { status } = useRecognition();
    const [params, setParams] = useSearchParams();
    const tab = TABS.find((t) => t === params.get('tab')) ?? TABS[0];
    const ids =
        tab === 'История'
            ? recent
            : tab === 'Избранное'
              ? favorites
              : tab === 'Сохранённое'
                ? saved
                : recipes.map((r) => r.id);
    return (
        <div className="page">
            <title>Моя кухня · FoodLinza</title>
            <h1 className="page-title">Ваша кулинарная история</h1>
            <p className="mt-3 text-muted">
                Любимые вкусы, сохранённые идеи и собственные открытия.
            </p>
            <section className="panel mt-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="size-18 shrink-0 text-xl tablet:size-23 tablet:text-2xl">
                            <Avatar />
                        </div>
                        <div>
                            <h2 className="section-title">{profile.name}</h2>
                            <p className="subtle mt-2">
                                Демопрофиль{active ? ' · Вход в деморежиме' : ''}
                            </p>
                        </div>
                    </div>
                    <Link to="/settings" className="action secondary compact">
                        Настройки
                        <Settings size={16} />
                    </Link>
                </div>
                <p className="subtle mt-4">{bio}</p>
            </section>
            {status !== 'idle' && (
                <Link className="quiet mt-4" to="/recognition">
                    {status === 'ready'
                        ? 'Рецепт по фото готов · Открыть'
                        : status === 'failed'
                          ? 'Ошибка распознавания · Повторить'
                          : 'Собираем ваш рецепт…'}
                </Link>
            )}
            <dl className="mt-6 grid grid-cols-3 gap-3">
                {[
                    [recipes.length, 'Рецептов'],
                    [saved.length, 'Сохранено'],
                    [cooked.length, 'Приготовлено'],
                ].map(([value, label]) => (
                    <div className="flex flex-col-reverse gap-2" key={label}>
                        <dt className="text-caption text-muted">{label}</dt>
                        <dd className="text-3xl">{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="mt-9 mb-6 flex flex-wrap items-center gap-2">
                {TABS.map((t) =>
                    t === 'Коллекции' ? (
                        <Link className="pill" key={t} to="/collections">
                            {t}
                        </Link>
                    ) : (
                        <Chip key={t} selected={t === tab} onClick={() => setParams({ tab: t })}>
                            {t}
                        </Chip>
                    ),
                )}
            </div>
            <Sequence className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {ids.map((id) => {
                    const recipe = recipes.find((r) => r.id === id);
                    return (
                        recipe && (
                            <div className="panel p-2 pb-5 tablet:p-2 tablet:pb-6" key={id}>
                                <RecipeCard recipe={recipe} />
                            </div>
                        )
                    );
                })}
            </Sequence>
            {!ids.length && (
                <div className="panel stack items-center text-center">
                    <h2 className="section-title">Здесь скоро будет вкусно.</h2>
                    <Link to="/feed" className="action">
                        Заглянуть в ленту
                    </Link>
                </div>
            )}
        </div>
    );
}
