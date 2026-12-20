import { useState, type ReactElement } from 'react';

import { ChartNoAxesColumn, Flame, Leaf, Plus, Scale, Search, Trash2, X } from 'lucide-react';
import { Link } from 'react-router';

import { useLibrary } from '@entities/recipe';
import { useDiary } from '@features/meal-diary';
import { Sequence } from '@shared/ui/motion';
import { Button } from '@shared/ui/button';
import { FieldError } from '@shared/ui/field';
import { IconButton } from '@shared/ui/icon-button';
import { Input } from '@shared/ui/input';
import { ProgressBar } from '@shared/ui/progress-bar';

import { formatCalories } from '../model/calculate';
import { EXAMPLE_MEAL, EXAMPLES, scale, total, type Entry } from '../model/meal';
import { validateMeal } from '../model/validation';

const INDICATORS = [
    { key: 'kcal', label: 'Калории', icon: Flame },
    { key: 'protein', label: 'Белки', icon: ChartNoAxesColumn },
    { key: 'fat', label: 'Жиры', icon: Leaf },
    { key: 'carbs', label: 'Углеводы', icon: Scale },
] as const;
function MealCalculator() {
    const { recipes } = useLibrary();
    const { add } = useDiary();
    const [search, setSearch] = useState('');
    const [composition, setComposition] = useState(() =>
        EXAMPLES.map((entry, rowId) => ({ rowId, entry, quantity: String(entry.weight) })),
    );
    const rows = composition.map(({ rowId, entry, quantity }) => ({
        rowId,
        ...entry,
        quantity,
        nutrition: scale(entry.nutrition, Number(quantity) / entry.weight),
    }));
    const [portions, setPortions] = useState(EXAMPLE_MEAL.portions);
    const [message, setMessage] = useState('');
    const [title, setTitle] = useState(EXAMPLE_MEAL.title);
    const results = [
        ...EXAMPLES.map((entry) => ({ ...entry, id: 'example-' + entry.name })),
        ...recipes.map((r) => ({
            id: r.id,
            name: r.title,
            weight: 1,
            unit: 'порц.',
            nutrition: r.nutrition,
        })),
    ].filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase()));
    const size = Number(portions);
    const { name, size: portionError, weights, valid } = validateMeal(title, portions, rows);
    const portion = scale(total(rows.map((i) => i.nutrition)), valid ? 1 / size : 0);
    function append(entry: Entry) {
        setComposition([
            ...composition,
            { rowId: (composition.at(-1)?.rowId ?? -1) + 1, entry, quantity: String(entry.weight) },
        ]);
        if (!rows.length) {
            setTitle(entry.name);
            setPortions('1');
        }
        setSearch('');
        setMessage('');
    }
    return (
        <form
            noValidate
            className="stack"
            onChange={() => setMessage('')}
            onSubmit={(e) => {
                e.preventDefault();
                if (!valid || message) return;
                add(title.trim(), portion);
                setMessage('Порция добавлена в дневник');
            }}
        >
            <section className="panel stack">
                <h2 className="text-title">Калькулятор рецепта</h2>
                <div className="grid items-start gap-3 sm:grid-cols-[1fr_8rem]">
                    <Input
                        label="Название блюда"
                        error={rows.length ? name : undefined}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={100}
                    />
                    <Input
                        label="Порций"
                        error={portionError}
                        type="number"
                        min={1}
                        max={30}
                        required
                        value={portions}
                        onChange={(e) => setPortions(e.target.value)}
                    />
                </div>
                <Input
                    type="search"
                    label="Добавить продукт или готовый рецепт"
                    icon={Search}
                    placeholder="Паста, томаты, тост…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(event) => {
                        if (event.key !== 'Enter') return;
                        event.preventDefault();
                        if (search.trim() && results.length) append(results[0]);
                    }}
                    maxLength={100}
                />
                {search.trim() && (
                    <div>
                        {results.length ? (
                            results.map((r) => (
                                <button
                                    key={r.id}
                                    type="button"
                                    className="quiet w-full justify-between"
                                    onClick={() => append(r)}
                                >
                                    {r.name} · {r.weight} {r.unit}
                                    <Plus size={16} />
                                </button>
                            ))
                        ) : (
                            <p role="status" className="subtle">
                                В демокаталоге такого продукта нет.
                            </p>
                        )}
                    </div>
                )}
                {rows.length > 0 && (
                    <div>
                        <table className="meal-table w-full text-left text-caption sm:text-control">
                            <caption className="sr-only">Состав блюда</caption>
                            <thead className="text-muted max-[497px]:sr-only">
                                <tr>
                                    {['Продукт', 'Вес', 'Ккал', 'Б', 'Ж', 'У', ''].map((key) => (
                                        <th className="pr-1 pb-3 font-medium" key={key}>
                                            {key}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r, i) => (
                                    <tr className="border-t border-border" key={r.rowId}>
                                        <td>{r.name}</td>
                                        <td>
                                            <label className="inline-flex items-center gap-1">
                                                <span className="sr-only">
                                                    Количество · {r.name},{' '}
                                                </span>
                                                <input
                                                    type="number"
                                                    min={0.1}
                                                    step={0.1}
                                                    max={10000}
                                                    required
                                                    className="form-control min-h-target w-16 rounded-control border px-1"
                                                    aria-invalid={Boolean(weights[i])}
                                                    aria-describedby={
                                                        weights[i] ? 'weight-error-' + i : undefined
                                                    }
                                                    value={r.quantity}
                                                    onChange={(event) => {
                                                        const quantity = event.target.value;
                                                        setComposition((current) =>
                                                            current.map((item, index) =>
                                                                index === i
                                                                    ? { ...item, quantity }
                                                                    : item,
                                                            ),
                                                        );
                                                    }}
                                                />
                                                {r.unit}
                                            </label>
                                            <FieldError
                                                id={'weight-error-' + i}
                                                message={weights[i]}
                                            />
                                        </td>
                                        {INDICATORS.map(({ key, label }) => (
                                            <td
                                                className="pr-1"
                                                data-label={key === 'kcal' ? 'Ккал' : label[0]}
                                                key={key}
                                            >
                                                {weights[i] ? '—' : r.nutrition[key]}
                                            </td>
                                        ))}
                                        <td>
                                            <IconButton
                                                icon={X}
                                                label={'Убрать ' + r.name}
                                                onClick={() => {
                                                    setComposition(
                                                        composition.filter((_, idx) => idx !== i),
                                                    );
                                                    setMessage('');
                                                }}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <button
                            className="quiet"
                            type="button"
                            onClick={() => {
                                setComposition([]);
                                setTitle('');
                                setSearch('');
                                setMessage('');
                            }}
                        >
                            Очистить состав
                        </button>
                    </div>
                )}
                {valid ? (
                    <>
                        <p className="text-xl font-bold">На порцию · {portion.kcal} ккал</p>
                        <p className="subtle">
                            Б {portion.protein} г · Ж {portion.fat} г · У {portion.carbs} г
                        </p>
                    </>
                ) : (
                    <p className="subtle">
                        {rows.length
                            ? 'Исправьте значения для расчёта.'
                            : 'Добавьте продукты или готовый рецепт.'}
                    </p>
                )}
            </section>
            <div className="sm:max-w-72">
                <Button type="submit" icon={Plus} disabled={!valid || Boolean(message)}>
                    Добавить в дневник
                </Button>
            </div>
            {message && <p role="status">{message}</p>}
        </form>
    );
}
export function Diary(): ReactElement {
    const { goal, meals, remove } = useDiary();
    const sum = total(meals.map((meal) => meal.nutrition));
    return (
        <div className="stack">
            <Sequence className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {INDICATORS.map(({ key, label, icon: Icon }) => (
                    <section key={key} className="panel grid gap-3 p-4">
                        <h2 className="flex items-center gap-2 text-control">
                            <Icon size={16} />
                            {label}
                        </h2>
                        <p className="text-2xl tablet:text-4xl">
                            {formatCalories(sum[key])}
                            {key !== 'kcal' && ' г'}
                        </p>
                        <p className="text-caption text-muted">
                            из {formatCalories(goal.nutrition[key])} {key === 'kcal' ? 'ккал' : 'г'}
                        </p>
                        <ProgressBar value={sum[key]} max={goal.nutrition[key]} label={label} />
                    </section>
                ))}
            </Sequence>
            <div className="split">
                <MealCalculator />
                <aside className="stack">
                    <div className="panel stack bg-soft">
                        <h2 className="text-title">Ваша цель</h2>
                        <div>
                            <p>{goal.name}</p>
                            <p className="mt-2 text-2xl">
                                {formatCalories(goal.nutrition.kcal)} ккал в день
                            </p>
                        </div>
                        <Link className="action secondary" to="/nutrition">
                            Рассчитать по параметрам
                        </Link>
                    </div>
                    <p className="subtle">
                        Расчёт ориентировочный. Данные примера зависят от состава и способа
                        приготовления блюда.
                    </p>
                    <section className="panel">
                        <h2 className="mb-3 text-xl font-bold">Сегодня</h2>
                        <p className="subtle mb-2">Демодневник действует до перезагрузки.</p>
                        {meals.length ? (
                            <ul>
                                {meals.map((meal) => (
                                    <li
                                        key={meal.id}
                                        className="flex items-center justify-between gap-2 border-t border-border py-2 text-control"
                                    >
                                        <div>
                                            {meal.title}
                                            <p className="subtle">{meal.nutrition.kcal} ккал</p>
                                        </div>
                                        <IconButton
                                            label={'Удалить из дневника · ' + meal.title}
                                            icon={Trash2}
                                            onClick={() => remove(meal.id)}
                                        />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="subtle">Пока нет записей.</p>
                        )}
                    </section>
                </aside>
            </div>
        </div>
    );
}
