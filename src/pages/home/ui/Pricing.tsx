import { useState, type ReactElement } from 'react';

import { Link } from 'react-router';

import { Sequence } from '@shared/ui/motion';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';

import { PLANS, type Plan } from '../api/plans';

export function Pricing({ standalone = false }: { standalone?: boolean } = {}): ReactElement {
    const Heading = standalone ? 'h1' : 'h2';
    const PlanHeading = standalone ? 'h2' : 'h3';
    const [plan, setPlan] = useState<Plan>();
    return (
        <section id="plans" className="py-12 tablet:py-18">
            <Sequence block>
                <p className="eyebrow">Подписка</p>
                <Heading className="landing-title">
                    Ваш ритм.
                    <br />
                    Ваш выбор.
                </Heading>
                <p className="mt-8 text-muted tablet:mt-14">
                    Все возможности включены. Выберите срок, который подходит вашим планам.
                </p>
            </Sequence>
            <Sequence className="mt-10 grid gap-4 sm:grid-cols-2 tablet:mt-18 lg:grid-cols-4">
                {PLANS.map((item) => (
                    <article
                        key={item.name}
                        className={`panel flex min-h-78 flex-col justify-between gap-5 tablet:min-h-83 ${item.popular ? 'bg-soft' : ''}`}
                    >
                        <div className="min-h-14">
                            <PlanHeading className="mb-1 text-lg font-bold">
                                {item.name}
                            </PlanHeading>
                            {item.popular && <Badge>Популярный выбор</Badge>}
                        </div>
                        <div>
                            <p className="text-4xl">{item.price} ₽</p>
                            <p className="mt-3 text-caption font-normal text-muted">
                                {item.monthly} ₽ / месяц
                            </p>
                        </div>
                        <p className="text-control">{item.description}</p>
                        <Button
                            aria-label={`Выбрать тариф «${item.name}»`}
                            variant={item.popular ? 'primary' : 'secondary'}
                            onClick={() => setPlan(item)}
                        >
                            Выбрать
                        </Button>
                    </article>
                ))}
            </Sequence>
            <p className="mt-7 text-caption font-normal text-muted">
                Оплата за весь выбранный период. Стоимость в месяц приведена для сравнения.
            </p>
            {plan && (
                <Dialog
                    title={plan.name + ' · ' + plan.price + ' ₽'}
                    onClose={() => setPlan(undefined)}
                >
                    <div className="stack">
                        <p>
                            Демонстрационный режим. Оплата не подключена, деньги не списываются.
                            Можно попробовать возможности кухни без подписки.
                        </p>
                        <Link className="action" to="/feed">
                            Посмотреть рецепты
                        </Link>
                    </div>
                </Dialog>
            )}
        </section>
    );
}
