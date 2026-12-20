import { createContext, useContext, useState } from 'react';

import type { Ingredient } from '@entities/recipe';

type Purchase = Ingredient & { id: string; done: boolean; sources: string[] };
const INITIAL_ITEMS: Purchase[] = [
    {
        name: 'Томаты черри',
        amount: 180,
        unit: 'г',
        group: 'Овощи и зелень',
        id: '1',
        sources: ['pasta'],
        done: true,
    },
    {
        name: 'Базилик',
        amount: 1,
        unit: 'пучок',
        group: 'Овощи и зелень',
        id: '2',
        sources: ['pasta'],
        done: false,
    },
    {
        name: 'Чеснок',
        amount: 1,
        unit: 'зуб.',
        group: 'Овощи и зелень',
        id: '3',
        sources: ['pasta'],
        done: false,
    },
    {
        name: 'Паппарделле',
        amount: 180,
        unit: 'г',
        group: 'Бакалея',
        id: '4',
        sources: ['pasta'],
        done: true,
    },
    {
        name: 'Соус песто',
        amount: 40,
        unit: 'г',
        group: 'Бакалея',
        id: '5',
        sources: ['pasta'],
        done: false,
    },
    {
        name: 'Оливковое масло',
        amount: 10,
        unit: 'мл',
        group: 'Бакалея',
        id: '6',
        sources: ['pasta'],
        done: false,
    },
    {
        name: 'Пармезан',
        amount: 30,
        unit: 'г',
        group: 'Молочные продукты',
        id: '7',
        sources: ['pasta'],
        done: false,
    },
    {
        name: 'Масло сливочное',
        amount: 10,
        unit: 'г',
        group: 'Молочные продукты',
        id: '8',
        sources: ['toast'],
        done: false,
    },
];
export function useShoppingModel() {
    const [items, setItems] = useState(INITIAL_ITEMS);
    const sources = [...new Set(items.flatMap((item) => item.sources))];
    function add(products: Ingredient[], recipeId?: string) {
        const entries = products.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            done: false,
            sources: recipeId ? [recipeId] : [],
        }));
        setItems((prev) => {
            const next = [...prev];
            for (const item of entries) {
                const idx = next.findIndex(
                    (i) =>
                        i.name.toLowerCase() === item.name.toLowerCase() &&
                        i.unit === item.unit &&
                        !i.done,
                );
                if (idx < 0) next.push(item);
                else
                    next[idx] = {
                        ...next[idx],
                        amount: next[idx].amount + item.amount,
                        sources: [...new Set([...next[idx].sources, ...item.sources])],
                    };
            }
            return next;
        });
    }
    function check(id: string) {
        setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
    }
    function remove(id: string) {
        setItems((prev) => prev.filter((i) => i.id !== id));
    }
    return { items, add, check, remove, sources };
}
export const ShoppingContext = createContext<ReturnType<typeof useShoppingModel> | null>(null);
export function useShopping(): ReturnType<typeof useShoppingModel> {
    const value = useContext(ShoppingContext);
    if (!value) throw new Error('Требуется ShoppingProvider');
    return value;
}
