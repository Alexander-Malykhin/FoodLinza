import { useState, type ReactElement } from 'react';

import { useLibrary } from '@entities/recipe';
import { useForm, readText } from '@shared/lib/form';
import { LegalLink } from '@shared/ui/legal-link';
import { FieldError } from '@shared/ui/field';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { Input } from '@shared/ui/input';
import { Checkbox } from '@shared/ui/toggle';

import { validateCollection } from '../model/collection';

type Props = { id?: string; close: () => void; select: (id?: string) => void };
export function CollectionForm({ id, close, select }: Props): ReactElement {
    const { recipes, saved, collections, saveCollection, deleteCollection } = useLibrary();
    const original = collections.find((c) => c.id === id);
    const [confirm, setConfirm] = useState(false);
    const { formProps, errors, failure } = useForm(
        (data) => validateCollection(data, collections, saved, id),
        (data) => {
            const key = id ?? crypto.randomUUID();
            saveCollection({
                id: key,
                name: readText(data, 'name').trim(),
                ids: data.getAll('recipe').map(String),
            });
            select(key);
        },
    );
    return (
        <Dialog title={original ? 'Изменить коллекцию' : 'Создать коллекцию'} onClose={close}>
            <form className="stack" {...formProps}>
                <Input
                    required
                    label="Название коллекции"
                    name="name"
                    defaultValue={original?.name}
                    error={errors.name}
                />
                <fieldset className="grid">
                    <legend className="mb-2 text-label font-bold">Сохранённые рецепты</legend>
                    {recipes
                        .filter((r) => saved.includes(r.id))
                        .map((r) => (
                            <Checkbox
                                key={r.id}
                                label={r.title}
                                name="recipe"
                                value={r.id}
                                defaultChecked={(original?.ids ?? saved).includes(r.id)}
                                aria-invalid={Boolean(errors.recipe)}
                                aria-describedby={errors.recipe ? 'recipe-error' : undefined}
                            />
                        ))}
                    <FieldError id="recipe-error" message={errors.recipe} />
                </fieldset>
                <FieldError message={failure} />
                <p className="subtle">
                    Подборка доступна до перезагрузки. Закладки сохранятся на устройстве.{' '}
                    <LegalLink />
                </p>
                <Button type="submit">Сохранить коллекцию</Button>
                {original && (
                    <button
                        type="button"
                        className="quiet text-error"
                        onClick={() => {
                            if (!confirm) {
                                setConfirm(true);
                                return;
                            }
                            deleteCollection(original.id);
                            select();
                        }}
                    >
                        {confirm
                            ? 'Подтвердить удаление подборки без рецептов'
                            : 'Удалить коллекцию'}
                    </button>
                )}
            </form>
        </Dialog>
    );
}
