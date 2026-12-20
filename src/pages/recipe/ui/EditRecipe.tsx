import { useState, type ReactElement } from 'react';

import { Check, CircleAlert, Clock, Plus, Trash2, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { useLibrary, type Recipe } from '@entities/recipe';
import { useRecognition } from '@features/recognition';
import { IMAGES } from '@shared/config/images';
import { useForm } from '@shared/lib/form';
import { LegalLink } from '@shared/ui/legal-link';
import { FieldError } from '@shared/ui/field';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { IconButton } from '@shared/ui/icon-button';
import { Input } from '@shared/ui/input';

import { recipeEditor } from '../model/editor';

const FIELD_CLASSES = 'form-control min-w-0 w-full rounded-control border px-2 text-control';
export function EditRecipe({ recipe }: { recipe: Recipe }): ReactElement {
    const { edit } = useLibrary();
    const navigate = useNavigate();
    const { photo, recipeId } = useRecognition();
    const source = recipe.id === recipeId && photo ? photo : IMAGES[recipe.image];
    const path = '/recipe/' + recipe.id;
    const [preview, setPreview] = useState(false);
    const [products, setProducts] = useState(() =>
        recipe.ingredients.map((item, key) => ({ ...item, key: String(key) })),
    );
    const [steps, setSteps] = useState(() =>
        recipe.steps.map((text, key) => ({ text, key: String(key) })),
    );
    const editor = recipeEditor(recipe, products, steps);
    const { errors, failure, busy, formProps } = useForm(editor.validate, async (data, signal) => {
        await edit(editor.read(data), signal);
        if (!signal.aborted) void navigate(path, { replace: true });
    });
    function attributes(name: string) {
        return {
            name,
            'aria-invalid': Boolean(errors[name]),
            'aria-describedby': errors[name] ? name + '-error' : undefined,
        };
    }
    return (
        <article className="page">
            <title>Редактирование рецепта · FoodLinza</title>
            <h1 className="page-title">Уточните ваш рецепт</h1>
            <p className="mt-3 mb-10 text-muted">
                Проверьте распознанные продукты и шаги перед сохранением.
            </p>
            <form className="grid items-start gap-8 lg:grid-cols-[2fr_1fr]" {...formProps}>
                <fieldset className="stack" disabled={busy}>
                    <div className="mb-3 flex gap-3 rounded-panel bg-soft p-5">
                        <CircleAlert size={20} />
                        <div>
                            <p className="text-control font-bold">
                                Некоторые количества требуют проверки
                            </p>
                            <p className="subtle mt-1">
                                На фото не видны точные порции. Проверьте вес продуктов. КБЖУ
                                примера при изменении состава остаются справочными.
                            </p>
                        </div>
                    </div>
                    <Input
                        label="Название рецепта"
                        required
                        name="title"
                        error={errors.title}
                        defaultValue={recipe.title}
                        maxLength={100}
                    />
                    <h2 className="text-2xl">Ингредиенты</h2>
                    <div className="grid gap-3">
                        {products.map((item, i) => (
                            <div
                                key={item.key}
                                className="grid min-w-0 grid-cols-[1fr_1fr_auto] items-center gap-1 sm:grid-cols-[1fr_6rem_5rem_auto]"
                            >
                                <input
                                    className={FIELD_CLASSES + ' col-span-full sm:col-auto'}
                                    {...attributes('product' + item.key)}
                                    aria-label={'Продукт ' + (i + 1)}
                                    required
                                    placeholder="Продукт"
                                    defaultValue={item.name}
                                    maxLength={70}
                                />
                                <input
                                    className={FIELD_CLASSES}
                                    {...attributes('amount' + item.key)}
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    max="99999"
                                    aria-label={'Количество ' + (i + 1)}
                                    required
                                    defaultValue={item.amount}
                                />
                                <input
                                    className={FIELD_CLASSES}
                                    {...attributes('unit' + item.key)}
                                    aria-label={'Единица измерения ' + (i + 1)}
                                    required
                                    defaultValue={item.unit}
                                    maxLength={12}
                                />
                                <IconButton
                                    icon={Trash2}
                                    label={'Удалить продукт ' + (i + 1)}
                                    disabled={products.length === 1}
                                    onClick={() =>
                                        setProducts(products.filter((p) => p.key !== item.key))
                                    }
                                />
                                <div className="col-span-full flex flex-wrap gap-x-3">
                                    {['product', 'amount', 'unit'].map((field) => (
                                        <FieldError
                                            key={field}
                                            id={field + item.key + '-error'}
                                            message={errors[field + item.key]}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button
                        variant="secondary"
                        icon={Plus}
                        onClick={() =>
                            setProducts([
                                ...products,
                                {
                                    key: crypto.randomUUID(),
                                    group: 'Прочее',
                                    name: '',
                                    amount: 1,
                                    unit: 'г',
                                },
                            ])
                        }
                    >
                        Добавить продукт
                    </Button>
                    <h2 className="mt-3 text-2xl">Шаги приготовления</h2>
                    {steps.map((step, i) => (
                        <div key={step.key} className="flex flex-wrap items-end gap-1">
                            <label className="grid flex-1 gap-2 text-label font-bold">
                                Шаг {i + 1}
                                <textarea
                                    rows={5}
                                    {...attributes('step' + step.key)}
                                    required
                                    maxLength={1200}
                                    className={FIELD_CLASSES + ' p-3 font-normal'}
                                    defaultValue={step.text}
                                />
                            </label>
                            <IconButton
                                icon={Trash2}
                                label={'Удалить шаг ' + (i + 1)}
                                disabled={steps.length === 1}
                                onClick={() => setSteps(steps.filter((s) => s.key !== step.key))}
                            />
                            <div className="basis-full empty:hidden">
                                <FieldError
                                    id={'step' + step.key + '-error'}
                                    message={errors['step' + step.key]}
                                />
                            </div>
                        </div>
                    ))}
                    <Button
                        variant="secondary"
                        icon={Plus}
                        onClick={() => setSteps([...steps, { text: '', key: crypto.randomUUID() }])}
                    >
                        Добавить шаг
                    </Button>
                </fieldset>
                <fieldset disabled={busy} className="stack">
                    <img
                        className="mx-auto max-h-72 rounded-panel object-contain"
                        src={source}
                        alt="Исходное блюдо"
                    />
                    <h2 className="text-xl font-bold">Исходное фото</h2>
                    <Button variant="secondary" onClick={() => setPreview(true)}>
                        Открыть фото
                    </Button>
                    <Input
                        label="Время приготовления, мин"
                        icon={Clock}
                        type="number"
                        name="minutes"
                        error={errors.minutes}
                        min={1}
                        max={1440}
                        required
                        defaultValue={recipe.minutes}
                    />
                    <Input
                        label="Количество порций"
                        icon={Users}
                        type="number"
                        name="portions"
                        error={errors.portions}
                        min={1}
                        max={30}
                        required
                        defaultValue={recipe.portions}
                    />
                </fieldset>
                <div className="stack">
                    <FieldError message={failure} />
                    <p className="subtle">
                        Изменения доступны в этой вкладке до перезагрузки. <LegalLink />
                    </p>
                    <Button loading={busy} type="submit" icon={Check}>
                        Сохранить рецепт
                    </Button>
                    <Link className="quiet mx-auto" to={path}>
                        Отменить
                    </Link>
                </div>
            </form>
            {preview && (
                <Dialog title="Исходное фото" onClose={() => setPreview(false)}>
                    <img className="w-full rounded-panel" src={source} alt={recipe.title} />
                </Dialog>
            )}
        </article>
    );
}
