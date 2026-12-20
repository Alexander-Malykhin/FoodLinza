import type { ReactElement } from 'react';

import { Circle, CircleCheck, LoaderCircle, Sparkles } from 'lucide-react';
import { Link, Navigate } from 'react-router';

import { useRecognition } from '@features/recognition';
import { Button } from '@shared/ui/button';
import { ProgressBar } from '@shared/ui/progress-bar';

const STAGES = ['Фото загружено', 'Блюдо определено', 'Уточняем состав', 'Составляем рецепт'];
export function Processing(): ReactElement {
    const { error, recipeId, photo, status, progress, reset, start } = useRecognition();
    if (status === 'idle') return <Navigate to="/upload" replace />;
    if (status === 'ready')
        return <Navigate to={'/recipe/' + encodeURIComponent(recipeId) + '?demo=photo'} replace />;
    if (status === 'failed')
        return (
            <div className="page focus-page">
                <title>Не удалось распознать блюдо · FoodLinza</title>
                <section className="panel stack mx-auto max-w-5xl items-center bg-soft text-center">
                    <img
                        className="size-44 rounded-panel object-contain"
                        src={photo}
                        alt="Выбранное блюдо"
                    />
                    <h1 className="page-title">Не удалось распознать блюдо</h1>
                    <p className="subtle">{error}</p>
                    <div className="stack w-full max-w-xl">
                        <Button onClick={() => start()}>Попробовать снова</Button>
                        <Link to="/upload" onClick={reset} className="action secondary">
                            Выбрать другое фото
                        </Link>
                    </div>
                </section>
            </div>
        );
    return (
        <div className="page focus-page">
            <title>Распознавание · FoodLinza</title>
            <section className="panel stack mx-auto max-w-175 tablet:px-7 tablet:py-7">
                <div className="mx-auto grid size-18 place-items-center rounded-card bg-soft">
                    <Sparkles size={32} />
                </div>
                <h1 className="section-title text-center">Собираем ваш рецепт</h1>
                <p className="subtle mb-2">
                    Демонстрация без анализа снимка. Пример появится в профиле, даже если вы
                    вернётесь в ленту.
                </p>
                <ProgressBar value={progress} max={100} label="Распознавание" />
                <p className="text-label font-bold">Распознано {progress}%</p>
                <ol>
                    {STAGES.map((s, i) => {
                        const done = progress >= (i + 1) * 25;
                        const current = !done && progress >= i * 25;
                        const Icon = done ? CircleCheck : current ? LoaderCircle : Circle;
                        return (
                            <li
                                className="flex min-h-target items-center gap-3 text-control"
                                key={s}
                            >
                                <Icon
                                    className={current ? 'motion-safe:animate-spin' : ''}
                                    size={19}
                                />
                                {s}
                                <span className="ml-auto text-caption text-muted">
                                    {done ? 'Готово' : current ? 'В процессе' : 'Далее'}
                                </span>
                            </li>
                        );
                    })}
                </ol>
                <Link to="/feed" className="action secondary">
                    Вернуться к ленте
                </Link>
                <Link className="quiet mx-auto" to="/upload" onClick={reset}>
                    Отменить
                </Link>
            </section>
        </div>
    );
}
