import { useState, type ReactElement } from 'react';

import { Plus, Share2, Trash2 } from 'lucide-react';

import { quantity, useLibrary } from '@entities/recipe';
import { useShopping } from '@features/shopping-list';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { useForm } from '@shared/lib/form';
import { LegalLink } from '@shared/ui/legal-link';
import { FieldError } from '@shared/ui/field';
import { Button } from '@shared/ui/button';
import { CopyButton } from '@shared/ui/copy-button';
import { Dialog } from '@shared/ui/dialog';
import { IconButton } from '@shared/ui/icon-button';
import { Input } from '@shared/ui/input';
import { ProgressBar } from '@shared/ui/progress-bar';
import { Checkbox } from '@shared/ui/toggle';

import { validateProduct } from '../model/validation';

export function ShoppingPage(): ReactElement {
    const { items, add, check, remove, sources } = useShopping();
    const { recipes } = useLibrary();
    const [dialog, setDialog] = useState<'share' | 'recipe'>();
    const [value, setValue] = useState('');
    const [message, setMessage] = useState('');
    const count = items.filter((i) => i.done).length;
    const groups = [...new Set(items.map((i) => i.group))];
    const text = items.map((i) => (i.done ? '✓ ' : '□ ') + i.name + ' · ' + quantity(i)).join('\n');
    const { formProps, errors, failure } = useForm(validateProduct, () => {
        add([{ name: value.trim(), amount: 1, unit: 'шт.', group: 'Прочее' }]);
        setMessage('Добавлено · ' + value.trim());
        setValue('');
    });
    return (
        <div className="page">
            <title>Список покупок · FoodLinza</title>
            <div className="mb-9 flex flex-wrap items-center justify-between gap-5">
                <div>
                    <h1 className="page-title">Всё для вкусного ужина</h1>
                    <p className="mt-3 text-muted">
                        Ингредиенты ваших рецептов в одном удобном списке.
                    </p>
                </div>
                <button
                    type="button"
                    className="action secondary"
                    onClick={() => setDialog('share')}
                >
                    Поделиться
                    <Share2 size={18} />
                </button>
            </div>
            <div className="split lg:grid-cols-[minmax(0,2fr)_minmax(0,1.05fr)]">
                <section className="panel stack">
                    <div>
                        <h2 className="section-title">Покупки на неделю</h2>
                        <p className="subtle mt-2" aria-live="polite">
                            {count} из {items.length} куплено
                        </p>
                    </div>
                    <ProgressBar value={count} max={items.length} label="Покупки" />
                    <form {...formProps}>
                        <Input
                            name="product"
                            error={errors.product}
                            label="Добавить продукт"
                            value={value}
                            onChange={(e) => {
                                setMessage('');
                                setValue(e.target.value);
                            }}
                            placeholder="Название продукта"
                            maxLength={70}
                            required
                            action={
                                <IconButton type="submit" icon={Plus} label="Добавить в покупки" />
                            }
                        />
                        <FieldError message={failure} />
                        <p className="text-caption text-muted">
                            <LegalLink />
                        </p>
                    </form>
                    {message && (
                        <p className="text-label text-success" role="status">
                            {message}
                        </p>
                    )}
                    {!items.length && (
                        <p className="subtle">
                            Список пуст. Введите название продукта или добавьте рецепт.
                        </p>
                    )}
                    {groups.map((group) => (
                        <section key={group}>
                            <h3 className="mb-2 font-bold">{group}</h3>
                            <ul>
                                {items
                                    .filter((i) => i.group === group)
                                    .map((i) => (
                                        <li
                                            key={i.id}
                                            className="flex items-center justify-between gap-2 border-b border-border last:border-0"
                                        >
                                            <div
                                                className={i.done ? 'text-muted line-through' : ''}
                                            >
                                                <Checkbox
                                                    checked={i.done}
                                                    onChange={() => check(i.id)}
                                                    label={i.name}
                                                />
                                            </div>
                                            <div className="flex min-w-0 max-w-1/2 items-center gap-1">
                                                <span className="text-label font-bold wrap-anywhere">
                                                    {quantity(i)}
                                                </span>
                                                <IconButton
                                                    icon={Trash2}
                                                    label={'Удалить · ' + i.name}
                                                    onClick={() => remove(i.id)}
                                                />
                                            </div>
                                        </li>
                                    ))}
                            </ul>
                        </section>
                    ))}
                </section>
                <aside className="stack rounded-card bg-soft p-6">
                    <h2 className="text-title">
                        {sources.length
                            ? 'Из ' +
                              sources.length +
                              (sources.length === 1 ? ' рецепта' : ' рецептов')
                            : 'Из ваших рецептов'}
                    </h2>
                    <p className="subtle">
                        {recipes
                            .filter((r) => sources.includes(r.id))
                            .map((r) => r.title)
                            .join(', ')}
                    </p>
                    <img
                        className="mx-auto w-36"
                        src={IMAGES.pasta}
                        srcSet={IMAGE_SETS.pasta}
                        sizes="144px"
                        alt=""
                        width="1480"
                        height="1480"
                    />
                    <Button icon={Plus} variant="secondary" onClick={() => setDialog('recipe')}>
                        Добавить рецепт
                    </Button>
                </aside>
            </div>
            {dialog === 'recipe' && (
                <Dialog title="Добавить рецепт" onClose={() => setDialog(undefined)}>
                    <p className="subtle mb-3">
                        Ингредиенты добавятся к текущему списку. Количество одинаковых продуктов
                        суммируется.
                    </p>
                    {recipes.map((r) => (
                        <button
                            type="button"
                            className="quiet w-full justify-between border-t border-border py-3 text-left"
                            key={r.id}
                            onClick={() => {
                                add(r.ingredients, r.id);
                                setMessage('Добавлено · ' + r.title);
                                setDialog(undefined);
                            }}
                        >
                            <img
                                className="size-12 rounded-control object-cover"
                                src={IMAGES[r.image]}
                                srcSet={IMAGE_SETS[r.image]}
                                sizes="48px"
                                loading="lazy"
                                alt=""
                            />
                            {r.title}
                            <Plus size={18} />
                        </button>
                    ))}
                </Dialog>
            )}
            {dialog === 'share' && (
                <Dialog title="Поделиться списком" onClose={() => setDialog(undefined)}>
                    {text ? (
                        <div className="stack">
                            <p className="subtle whitespace-pre-line">{text}</p>
                            <CopyButton text={text} label="Скопировать список" />
                        </div>
                    ) : (
                        <p>Список пока пуст.</p>
                    )}
                </Dialog>
            )}
        </div>
    );
}
