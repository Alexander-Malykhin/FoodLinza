import { numberError, requiredText } from '@shared/lib/form';

export const recipeRules = {
    title: (value: string) => requiredText(value, 100, 'Укажите название.'),
    product: (value: string) => requiredText(value, 70, 'Введите название продукта.'),
    unit: (value: string) => requiredText(value, 12, 'Укажите единицу измерения.'),
    step: (value: string) => requiredText(value, 1200, 'Опишите шаг приготовления.'),
    amount: (value: string) => numberError(value, 0.01, 99999, 2),
    minutes: (value: string) => numberError(value, 1, 1440),
    portions: (value: string) => numberError(value, 1, 30),
};
