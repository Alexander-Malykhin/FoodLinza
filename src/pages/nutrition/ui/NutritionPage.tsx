import { useState, type ReactElement } from 'react';

import { Check, CircleCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';

import { useDiary } from '@features/meal-diary';
import { useForm } from '@shared/lib/form';
import { LegalLink } from '@shared/ui/legal-link';
import { Sequence } from '@shared/ui/motion';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { Select } from '@shared/ui/select';

import {
    ACTIVITIES,
    calculate,
    restingEnergy,
    GOALS,
    MACROS,
    formatCalories,
} from '../model/calculate';
import { validateCalculator } from '../model/validation';
import { Diary } from './Diary';

const DEFAULTS = { age: 30, height: 170, weight: 65, male: false, activity: 1.55, goal: GOALS[1] };
function Calculator() {
    const navigate = useNavigate();
    const { setGoal } = useDiary();
    const [male, setMale] = useState(false);
    const [activity, setActivity] = useState(ACTIVITIES[2]);
    const [goal, chooseGoal] = useState(GOALS[1]);
    const [applied, setApplied] = useState(DEFAULTS);
    const [dirty, setDirty] = useState(false);
    const result = calculate(applied);
    const { formProps, errors } = useForm(validateCalculator, (data) => {
        setApplied({
            age: Number(data.get('age')),
            weight: Number(data.get('weight')),
            height: Number(data.get('height')),
            activity: Number(activity.value),
            male,
            goal,
        });
        setDirty(false);
    });
    return (
        <>
            <div className="split lg:grid-cols-[minmax(0,1.43fr)_minmax(0,1fr)]">
                <form className="stack panel" {...formProps} onInput={() => setDirty(true)}>
                    <div>
                        <h2 className="text-2xl">Ваши параметры</h2>
                        <p className="subtle mt-2">Данные можно изменить в любой момент.</p>
                    </div>
                    <div className="grid items-start gap-4 sm:grid-cols-3">
                        <Input
                            name="age"
                            error={errors.age}
                            label="Возраст, лет"
                            type="number"
                            defaultValue={DEFAULTS.age}
                            min={19}
                            max={78}
                            required
                        />
                        <Input
                            name="height"
                            error={errors.height}
                            label="Рост, см"
                            type="number"
                            defaultValue={DEFAULTS.height}
                            min={120}
                            max={230}
                            required
                        />
                        <Input
                            name="weight"
                            error={errors.weight}
                            label="Вес, кг"
                            type="number"
                            step={0.1}
                            defaultValue={DEFAULTS.weight}
                            min={35}
                            max={300}
                            required
                        />
                    </div>
                    <fieldset className="grid min-w-0 grid-cols-2 gap-2">
                        <legend className="mb-3 text-label font-bold">Пол для расчёта</legend>
                        {['Женский', 'Мужской'].map((s, i) => (
                            <button
                                type="button"
                                className="min-h-12 cursor-pointer rounded-control border border-border px-3 text-control font-bold text-muted aria-pressed:border-brand aria-pressed:bg-soft aria-pressed:text-text dark:aria-pressed:text-brand"
                                key={s}
                                aria-pressed={male === Boolean(i)}
                                onClick={() => {
                                    setMale(Boolean(i));
                                    setDirty(true);
                                }}
                            >
                                {s}
                            </button>
                        ))}
                    </fieldset>
                    <Select
                        name="activity"
                        error={errors.activity}
                        label="Физическая активность"
                        options={ACTIVITIES}
                        value={activity.value}
                        hint={activity.hint + ' · ×' + activity.value.replace('.', ',')}
                        onChange={(e) => {
                            setDirty(true);
                            setActivity(
                                ACTIVITIES.find((a) => a.value === e.target.value) ?? ACTIVITIES[2],
                            );
                        }}
                    />
                    <fieldset className="grid min-w-0 gap-2 sm:grid-cols-3">
                        <legend className="mb-3 text-label font-bold">Ваша цель</legend>
                        {GOALS.map((g) => (
                            <button
                                type="button"
                                className="relative flex cursor-pointer flex-col items-start rounded-panel border border-border p-4 text-left aria-pressed:border-brand aria-pressed:bg-soft sm:min-h-23 dark:aria-pressed:text-brand"
                                key={g.name}
                                aria-pressed={goal === g}
                                onClick={() => {
                                    chooseGoal(g);
                                    setDirty(true);
                                }}
                            >
                                {goal === g && (
                                    <CircleCheck
                                        aria-hidden="true"
                                        size={16}
                                        className="absolute top-4 right-3"
                                    />
                                )}
                                <strong className="pr-4 text-control">{g.label}</strong>{' '}
                                <span className="subtle mt-1 block">{g.caption}</span>
                            </button>
                        ))}
                    </fieldset>
                    <Button type="submit">Рассчитать калории и БЖУ</Button>
                    <p className="text-label text-muted">
                        {dirty
                            ? 'Изменения ещё не применены.'
                            : 'Расчёт обновится после нажатия кнопки'}
                    </p>
                </form>
                <section
                    aria-live="polite"
                    className="stack rounded-card bg-soft p-5 tablet:p-6 lg:min-h-full lg:gap-6"
                >
                    <div>
                        <p className="mb-3 inline-flex rounded-full px-3 py-1.5 text-caption font-bold uppercase dark:bg-surface dark:text-brand">
                            Ваш дневной ориентир
                        </p>
                        <h2 className="text-[1.625rem]">{applied.goal.name}</h2>
                        <p
                            key={result.kcal}
                            className="result-number mt-3 text-5xl sm:text-[4rem] sm:leading-none dark:text-brand"
                        >
                            {formatCalories(result.kcal)}
                        </p>
                        <p className="mt-2 font-bold text-muted">ккал в день</p>
                    </div>
                    <div>
                        <h3 className="mb-4 text-lg font-bold">Баланс макронутриентов</h3>
                        <div className="grid gap-2 min-[380px]:grid-cols-3">
                            {MACROS.map((m) => (
                                <div
                                    key={m.key}
                                    className="grid items-center gap-2 rounded-panel bg-surface px-2.5 py-4 max-[379px]:grid-cols-3 sm:px-3 sm:py-5"
                                >
                                    <p className="text-caption font-bold text-muted">{m.label}</p>
                                    <p
                                        className={
                                            'text-lg sm:text-[1.75rem] ' +
                                            (m.key === 'fat' ? 'text-accent' : 'dark:text-brand')
                                        }
                                    >
                                        {result[m.key]} г
                                    </p>
                                    <p className="text-caption font-bold text-muted">
                                        {m.percent}%
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <p className="subtle">
                        Ориентировочный расчёт для взрослых по формуле Миффлина — Сан Жеора. Доли
                        БЖУ и поправки на цель взяты из примера. Для индивидуального рациона
                        обратитесь к специалисту.
                    </p>
                    <p className="flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-label">
                        <span className="text-muted">Основной обмен</span>
                        <strong>{formatCalories(Math.round(restingEnergy(applied)))} ккал</strong>
                    </p>
                    <Button
                        icon={Check}
                        disabled={dirty}
                        onClick={() => {
                            setGoal({ name: applied.goal.name, nutrition: result });
                            void navigate('/diary');
                        }}
                    >
                        Применить к дневнику
                    </Button>
                </section>
            </div>
            <section className="mt-10">
                <h2 className="section-title">Как цель меняет результат</h2>
                <p className="subtle mt-2 mb-7">Для тех же параметров тела и активности.</p>
                <Sequence className="grid gap-4 sm:grid-cols-3">
                    {GOALS.map((g) => {
                        const comparison = calculate({ ...applied, goal: g });
                        return (
                            <div
                                key={g.name}
                                className={'panel ' + (applied.goal === g ? 'bg-soft' : '')}
                            >
                                <p className="subtle">{g.name}</p>
                                <p className="mt-2 text-2xl">
                                    {formatCalories(comparison.kcal)} ккал
                                </p>
                                <p className="mt-2 text-label text-muted">
                                    Б {comparison.protein} г · Ж {comparison.fat} г · У{' '}
                                    {comparison.carbs} г
                                </p>
                            </div>
                        );
                    })}
                </Sequence>
            </section>
        </>
    );
}
export function NutritionPage(): ReactElement {
    const diary = useLocation().pathname === '/diary';
    return (
        <div className="page">
            <title>{(diary ? 'Дневник питания' : 'Калькулятор КБЖУ') + ' · FoodLinza'}</title>
            <p className="eyebrow">КБЖУ / {diary ? 'Дневник и рецепты' : 'Дневная норма'}</p>
            <h1 className="page-title">
                {diary ? 'Баланс в каждом дне' : 'Питание под вашу цель'}
            </h1>
            <p className="mt-3 text-muted">
                {diary
                    ? 'Считайте БЖУ рецептов и собирайте рацион под свою цель.'
                    : 'Узнайте ориентир по калориям и БЖУ с учётом ваших параметров.'}
            </p>
            <p className="subtle mt-2">
                Используйте тестовые значения без сведений о здоровье. <LegalLink />
            </p>
            <nav className="my-7 flex flex-wrap gap-2" aria-label="Питание">
                <Link to="/nutrition" aria-current={!diary ? 'page' : undefined} className="pill">
                    Дневная норма
                </Link>
                <Link to="/diary" aria-current={diary ? 'page' : undefined} className="pill">
                    Дневник и рецепты
                </Link>
            </nav>
            {diary ? <Diary /> : <Calculator />}
        </div>
    );
}
