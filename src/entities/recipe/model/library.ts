import { createContext, useContext, useEffect, useState } from 'react';

import { failureMessage } from '@shared/api';

import { demoRecipeApi, type RecipeApi } from '../api/recipes';
import type { Ingredient, Recipe } from './types';

type Collection = { id: string; name: string; ids: string[] };
const SAVED_KEY = 'foodlinza.bookmarks.v1';
function readIds(recipes: Recipe[]): string[] {
    try {
        const data: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
        if (Array.isArray(data)) return recipes.filter((r) => data.includes(r.id)).map((r) => r.id);
    } catch {
        return [];
    }
    return [];
}
export function scaledIngredients(recipe: Recipe, portions: number): Ingredient[] {
    return recipe.ingredients.map((i) => ({
        ...i,
        amount: Number(((i.amount * portions) / recipe.portions).toFixed(2)),
    }));
}
export function quantity(item: Ingredient): string {
    return item.amount.toLocaleString('ru-RU') + ' ' + item.unit;
}
export function useLibraryModel(api: RecipeApi = demoRecipeApi) {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [edited, setEdited] = useState<string[]>([]);
    const [saved, setSaved] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [catalogError, setCatalogError] = useState('');
    const [attempt, setAttempt] = useState(0);
    function retry() {
        setCatalogError('');
        setLoading(true);
        setAttempt((n) => n + 1);
    }
    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        async function load() {
            try {
                const items = await api.list(signal);
                if (signal.aborted) return;
                setSaved(readIds(items));
                setRecipes(items);
            } catch (error) {
                if (!signal.aborted) setCatalogError(failureMessage(error));
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }
        void load();
        return () => controller.abort();
    }, [attempt, api]);
    const [collections, setCollections] = useState<Collection[]>([]);
    function saveCollection(collection: Collection) {
        setCollections((current) => [...current.filter((c) => c.id !== collection.id), collection]);
    }
    function deleteCollection(id: string) {
        setCollections((current) => current.filter((c) => c.id !== id));
    }
    const [favorites, setFavorites] = useState<string[]>([]);
    const [recent, setRecent] = useState<string[]>([]);
    const [cooked, setCooked] = useState<string[]>([]);
    function bookmark(id: string, active: boolean) {
        const ids = active ? [...new Set([id, ...saved])] : saved.filter((value) => value !== id);
        setSaved(ids);
        if (!active)
            setCollections((current) =>
                current.map((c) => ({ ...c, ids: c.ids.filter((v) => v !== id) })),
            );
        try {
            localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
        } catch {
            /* Сохраняем в памяти до перезагрузки. */
        }
    }
    async function edit(draft: Recipe, signal: AbortSignal) {
        const recipe = await api.save(draft, signal);
        if (signal.aborted) return;
        setEdited((ids) => (ids.includes(recipe.id) ? ids : [...ids, recipe.id]));
        setRecipes((current) => current.map((r) => (r.id === recipe.id ? recipe : r)));
        bookmark(recipe.id, true);
    }
    function favorite(id: string) {
        setFavorites((current) =>
            current.includes(id) ? current.filter((x) => x !== id) : [id, ...current],
        );
    }
    return {
        loading,
        catalogError,
        retry,
        edited,
        collections,
        saveCollection,
        deleteCollection,
        recipes,
        saved,
        recent,
        setRecent,
        favorites,
        favorite,
        edit,
        bookmark,
        cooked,
        setCooked,
    };
}
export const LibraryContext = createContext<ReturnType<typeof useLibraryModel> | null>(null);
export function useLibrary(): ReturnType<typeof useLibraryModel> {
    const library = useContext(LibraryContext);
    if (!library) throw new Error('Требуется LibraryProvider');
    return library;
}
