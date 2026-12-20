export type Plan = {
    name: string;
    price: string;
    monthly: string;
    description: string;
    popular?: boolean;
};
export const PLANS: Plan[] = [
    { name: 'Месяц', price: '300', monthly: '300', description: 'Попробовать' },
    { name: '3 месяца', price: '750', monthly: '250', description: 'Войти во вкус' },
    {
        name: '6 месяцев',
        price: '1 400',
        monthly: '≈233',
        description: 'Найти свой ритм',
        popular: true,
    },
    { name: 'Год', price: '2 500', monthly: '≈208', description: 'Год вкусных идей' },
];
