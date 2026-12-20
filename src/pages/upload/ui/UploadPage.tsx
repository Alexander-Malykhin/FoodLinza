import { useRef, useState, type ReactElement } from 'react';

import { Image as ImageIcon, RefreshCw } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';

import { SAMPLE, useRecognition } from '@features/recognition';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { useImagePicker } from '@shared/lib/image';
import { LegalLink } from '@shared/ui/legal-link';
import { Alert } from '@shared/ui/alert';
import { Button } from '@shared/ui/button';
import { PhotoMode } from '@shared/ui/photo-mode';

import { Processing } from './Processing';

const STEPS = [
    ['Распознаем блюдо', 'Предложим список ингредиентов.'],
    ['Составим рецепт', 'Подскажем, как приготовить блюдо.'],
    ['Проверьте результат', 'Уточните порции и сохраните рецепт.'],
];
export function UploadPage(): ReactElement {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { photo, choose, reset, start, status } = useRecognition();
    const input = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const { checking, error, select, clear } = useImagePicker(choose);
    if (pathname === '/recognition') return <Processing />;
    function run(fail = false) {
        start(fail);
        void navigate('/recognition');
    }
    return (
        <div className="page">
            <title>Рецепт по фото · FoodLinza</title>
            <p className="eyebrow">
                <Link to="/profile">Моя кухня</Link> / Новый рецепт
            </p>
            <h1 className="page-title tablet:text-6xl desktop:text-7xl">Рецепт по фото</h1>
            <p className="mt-4 text-muted tablet:text-xl">
                Покажите блюдо, а мы предложим ингредиенты и опишем приготовление.
            </p>
            <div className="mt-9 grid gap-6 tablet:mt-16 lg:grid-cols-[1.4fr_1fr] lg:gap-9">
                <section
                    aria-label="Загрузка блюда"
                    className="panel stack justify-between tablet:gap-7 tablet:p-8"
                >
                    <PhotoMode />
                    <input
                        ref={input}
                        hidden
                        type="file"
                        accept="image/jpeg,image/png"
                        aria-label="Файл фотографии"
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? 'photo-error' : undefined}
                        onChange={(e) => {
                            void select(e.target.files);
                            e.target.value = '';
                        }}
                    />
                    <button
                        type="button"
                        aria-describedby={error ? 'photo-error' : undefined}
                        aria-busy={checking}
                        data-invalid={Boolean(error)}
                        className={
                            'flex min-h-62 cursor-pointer flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed p-4 tablet:min-h-72 ' +
                            (dragging ? 'border-accent bg-soft' : 'border-border bg-background')
                        }
                        onClick={() => input.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setDragging(false);
                            void select(e.dataTransfer.files);
                        }}
                    >
                        {photo ? (
                            <>
                                <img
                                    className="h-52 max-w-full rounded-panel object-contain"
                                    src={photo}
                                    alt="Выбранное блюдо"
                                    onError={() => {
                                        reset();
                                        clear(
                                            'Не удалось прочитать изображение. Выберите другой файл.',
                                        );
                                    }}
                                />
                                <span className="inline-flex items-center gap-2 text-label">
                                    <RefreshCw size={16} />
                                    Заменить фото
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="grid size-16 place-items-center rounded-full bg-soft">
                                    <ImageIcon size={28} />
                                </span>
                                <span className="text-xl tablet:text-2xl">
                                    Перетащите фото сюда
                                </span>
                                <span className="subtle">или выберите снимок на устройстве</span>
                                <span className="subtle mt-3">JPG · PNG · до 10 МБ и 24 Мп</span>
                            </>
                        )}
                    </button>
                    {error && (
                        <div id="photo-error">
                            <Alert variant="error" title="Проверьте файл">
                                {error}
                            </Alert>
                        </div>
                    )}
                    <div>
                        <p className="subtle mb-3">
                            Деморежим без ИИ. Снимок остаётся на устройстве, результат — пример
                            рецепта пасты. <LegalLink />
                        </p>
                        {checking ? (
                            <Button loading>Проверяем фото</Button>
                        ) : status === 'running' ? (
                            <Link className="action w-full" to="/recognition">
                                Смотреть прогресс
                            </Link>
                        ) : photo ? (
                            <>
                                <Button onClick={() => run()}>Распознать блюдо</Button>
                                <div className="flex flex-wrap justify-between">
                                    <button
                                        className="quiet"
                                        onClick={() => {
                                            reset();
                                            clear();
                                        }}
                                    >
                                        Убрать фото
                                    </button>
                                    <button className="quiet" onClick={() => run(true)}>
                                        Показать пример ошибки
                                    </button>
                                </div>
                            </>
                        ) : (
                            <Button onClick={() => input.current?.click()}>Выбрать фото</Button>
                        )}
                    </div>
                </section>
                <aside className="stack justify-between rounded-card bg-soft p-6 tablet:p-8">
                    <p className="subtle">Пример рецепта</p>
                    <img
                        className="mx-auto w-full max-w-80"
                        src={IMAGES[SAMPLE.id]}
                        srcSet={IMAGE_SETS[SAMPLE.id]}
                        sizes="320px"
                        alt=""
                        width="1480"
                        height="1480"
                    />
                    <div>
                        <h2 className="section-title">{SAMPLE.title}</h2>
                        <p className="subtle mt-3">
                            {SAMPLE.minutes} минут · {SAMPLE.portions} порции · {SAMPLE.kcal} ккал
                        </p>
                        <button
                            className="quiet mt-2"
                            onClick={() => {
                                choose();
                                clear();
                                input.current
                                    ?.closest('section')
                                    ?.scrollIntoView?.({ block: 'start' });
                            }}
                        >
                            Попробовать на примере
                        </button>
                    </div>
                </aside>
            </div>
            <h2 className="landing-title mt-14 mb-7 tablet:text-5xl">Что дальше?</h2>
            <ol>
                {STEPS.map(([title, text], i) => (
                    <li className="flex items-start gap-6 border-t border-border py-5" key={title}>
                        <span className="subtle">0{i + 1}</span>
                        <div>
                            <h3 className="text-xl">{title}</h3>
                            <p className="subtle mt-1">{text}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    );
}
