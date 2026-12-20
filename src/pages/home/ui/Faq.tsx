import type { ReactElement } from 'react';

import { Plus } from 'lucide-react';
import { Link } from 'react-router';

const FAQ = [
    [
        'Можно загрузить видео?',
        'Пока рецепт можно получить по фото. Распознавание по видео появится скоро.',
    ],
    [
        'Можно изменить рецепт?',
        'Да. Продукты, количества, порции и шаги остаются под вашим контролем.',
    ],
    [
        'Как рассчитываются калории и БЖУ?',
        'По составу и количеству продуктов. Дневная цель учитывает ваши параметры и активность. В деморежиме значения рецептов приведены для примера.',
    ],
    ['Как поделиться с другом?', 'Скопируйте ссылку. Рецепт откроется даже без аккаунта.'],
];
export function Faq(): ReactElement {
    return (
        <section className="faq pb-20">
            <h2 className="landing-title mb-12">Всё просто. Правда.</h2>
            {FAQ.map(([question, answer]) => (
                <details className="group border-t border-border py-4" key={question}>
                    <summary className="flex min-h-target cursor-pointer list-none items-center justify-between gap-4 text-xl tablet:text-2xl">
                        {question}
                        <Plus
                            className="rounded-full border border-border p-1 group-open:rotate-45 group-open:bg-brand group-open:text-on-brand"
                            size={30}
                            aria-hidden="true"
                        />
                    </summary>
                    <p className="subtle max-w-3xl pt-2 pb-4">{answer}</p>
                </details>
            ))}
            <div className="mt-16 rounded-card bg-soft p-7">
                <h2 className="landing-title">
                    Вдохновение рядом.
                    <br />
                    Кухня ждёт.
                </h2>
                <Link to="/upload" className="action mt-10 w-full sm:max-w-80">
                    Получить рецепт
                </Link>
            </div>
        </section>
    );
}
