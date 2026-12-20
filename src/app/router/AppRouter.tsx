import { lazy, type ReactElement } from 'react';

import { Link, Route, Routes } from 'react-router';

import { HomePage, Pricing } from '@pages/home';
import { LEGAL, LEGAL_IDS } from '@shared/config/legal';
import { SiteLayout } from '@widgets/layout';

const LegalPage = lazy(() =>
    import('@pages/legal').then(({ LegalPage }) => ({ default: LegalPage })),
);
const ShoppingPage = lazy(() =>
    import('@pages/shopping').then(({ ShoppingPage }) => ({ default: ShoppingPage })),
);
const ProfilePage = lazy(() =>
    import('@pages/profile').then(({ ProfilePage }) => ({ default: ProfilePage })),
);
const SettingsPage = lazy(() =>
    import('@pages/settings').then(({ SettingsPage }) => ({ default: SettingsPage })),
);
const NutritionPage = lazy(() =>
    import('@pages/nutrition').then(({ NutritionPage }) => ({ default: NutritionPage })),
);
const RecipePage = lazy(() =>
    import('@pages/recipe').then(({ RecipePage }) => ({ default: RecipePage })),
);
const UploadPage = lazy(() =>
    import('@pages/upload').then(({ UploadPage }) => ({ default: UploadPage })),
);
const FeedPage = lazy(() => import('@pages/feed').then(({ FeedPage }) => ({ default: FeedPage })));
const LibraryPage = lazy(() =>
    import('@pages/library').then(({ LibraryPage }) => ({ default: LibraryPage })),
);
const AuthPage = lazy(() => import('@pages/auth').then(({ AuthPage }) => ({ default: AuthPage })));

export const AppRouter = (): ReactElement => {
    return (
        <Routes>
            <Route element={<SiteLayout />}>
                <Route path="/" element={<HomePage />} />
                {LEGAL_IDS.map((id) => (
                    <Route key={id} path={LEGAL[id].path} element={<LegalPage documentId={id} />} />
                ))}
                <Route path="/shopping" element={<ShoppingPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/nutrition" element={<NutritionPage />} />
                <Route path="/diary" element={<NutritionPage />} />
                <Route path="/recipe/:id" element={<RecipePage />} />
                <Route path="/recipe/:id/edit" element={<RecipePage />} />
                <Route path="/share/:id" element={<RecipePage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/recognition" element={<UploadPage />} />
                <Route path="/feed" element={<FeedPage />} />
                <Route path="/recipes" element={<LibraryPage />} />
                <Route path="/collections" element={<LibraryPage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/register" element={<AuthPage />} />
                <Route path="/recover" element={<AuthPage />} />
                <Route
                    path="/plans"
                    element={
                        <>
                            <title>Тарифы · FoodLinza</title>
                            <Pricing standalone />
                        </>
                    }
                />
                <Route
                    path="*"
                    element={
                        <div className="page stack">
                            <title>Страница не найдена · FoodLinza</title>
                            <h1 className="page-title">Страница не найдена</h1>
                            <Link to="/">На главную</Link>
                        </div>
                    }
                />
            </Route>
        </Routes>
    );
};
