import { useRef, useState, type ReactElement } from 'react';

import { Camera, Check, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';

import { Avatar, useAccount, readProfile, validateProfile } from '@entities/account';
import { useDiary } from '@features/meal-diary';
import { useRecognition } from '@features/recognition';
import { ThemeSwitcher } from '@features/theme-switcher';
import { useForm } from '@shared/lib/form';
import { LegalLink } from '@shared/ui/legal-link';
import { FieldError } from '@shared/ui/field';
import { useImagePicker } from '@shared/lib/image';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { Switch } from '@shared/ui/toggle';

const SECTIONS = [
    ['profile', 'Профиль'],
    ['appearance', 'Внешний вид'],
    ['food', 'Питание'],
    ['notifications', 'Уведомления'],
    ['security', 'Безопасность'],
];
export function SettingsPage(): ReactElement {
    const { profile, saveProfile, leave, setAvatar, avatar } = useAccount();
    const { reset } = useRecognition();
    const { goal } = useDiary();
    const location = useLocation();
    const file = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const { error: fileError, clear: clearPhoto, checking, select } = useImagePicker(setAvatar);
    const [status, setStatus] = useState('');
    const { formProps, errors, failure, busy } = useForm(validateProfile, async (data, signal) => {
        setStatus('');
        await saveProfile(readProfile(data), signal);
        if (!signal.aborted) setStatus('Изменения сохранены в этой вкладке.');
    });
    return (
        <div className="page">
            <title>Настройки · FoodLinza</title>
            <h1 className="page-title">Настройки</h1>
            <p className="mt-3 mb-10 text-muted">Настройте свою кухню под себя.</p>
            <div className="grid items-start gap-6 lg:grid-cols-[15rem_1fr]">
                <nav aria-label="Настройки" className="hidden lg:grid lg:gap-2">
                    {SECTIONS.map(([key, title]) => (
                        <Link
                            className="nav-item justify-start rounded-control"
                            key={key}
                            to={'#' + key}
                            aria-current={
                                (location.hash || '#profile') === '#' + key ? 'location' : undefined
                            }
                        >
                            {title}
                        </Link>
                    ))}
                </nav>
                <div className="stack">
                    <form className="panel stack" {...formProps} onInput={() => setStatus('')}>
                        <section className="stack" id="profile">
                            <h2 className="text-title">Личные данные</h2>
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="size-16 text-xl">
                                        <Avatar
                                            onError={() => {
                                                setAvatar();
                                                clearPhoto('Выберите другое изображение.');
                                            }}
                                        />
                                    </div>
                                    <input
                                        hidden
                                        ref={file}
                                        type="file"
                                        accept="image/png,image/jpeg"
                                        aria-label="Фото профиля"
                                        aria-invalid={Boolean(fileError)}
                                        aria-describedby={fileError ? 'avatar-error' : undefined}
                                        onChange={(e) => {
                                            void select(e.target.files);
                                            e.target.value = '';
                                        }}
                                    />
                                    <button
                                        className="action secondary compact"
                                        type="button"
                                        aria-describedby={fileError ? 'avatar-error' : undefined}
                                        onClick={() => file.current?.click()}
                                    >
                                        {checking ? 'Проверяем фото…' : 'Изменить фото'}
                                        <Camera size={17} />
                                    </button>
                                    {avatar && (
                                        <button
                                            className="quiet"
                                            type="button"
                                            onClick={() => {
                                                setAvatar();
                                                clearPhoto('');
                                            }}
                                        >
                                            Убрать фото
                                        </button>
                                    )}
                                </div>
                                <FieldError id="avatar-error" message={fileError} />
                                <p className="text-caption text-muted">
                                    Фото и данные профиля остаются в браузере. <LegalLink />
                                </p>
                            </div>
                            <Input
                                label="Имя"
                                name="name"
                                required
                                readOnly={busy}
                                defaultValue={profile.name}
                                error={errors.name}
                            />
                            <Input
                                label="Электронная почта"
                                type="email"
                                icon={Mail}
                                name="email"
                                required
                                readOnly={busy}
                                error={errors.email}
                                defaultValue={profile.email}
                            />
                        </section>
                        <section id="appearance" className="stack mt-3">
                            <h2 className="text-title">Внешний вид</h2>
                            <p className="subtle">Тема интерфейса</p>
                            <div className="[&_label]:flex-1">
                                <ThemeSwitcher />
                            </div>
                        </section>
                        <section id="food" className="mt-3">
                            <h2 className="text-title">Питание и цели</h2>
                            <Link
                                className="quiet mt-3 w-full justify-between gap-3"
                                to="/nutrition"
                            >
                                <span className="subtle">Дневная цель</span>
                                {goal.nutrition.kcal} ккал
                            </Link>
                        </section>
                        <section
                            id="notifications"
                            className="grid border-t border-border pt-3 [&_label]:justify-between"
                        >
                            <Switch
                                name="notifications"
                                disabled={busy}
                                label="Рецепт готов"
                                defaultChecked={profile.notifications}
                            />
                            <p className="subtle">
                                Показывать уведомление в приложении о завершении распознавания.
                            </p>
                        </section>
                        <p className="subtle">
                            Деморежим. Изменения профиля доступны до перезагрузки. Тема сохраняется
                            на устройстве.
                        </p>
                        <FieldError message={failure} />
                        <Button loading={busy} disabled={checking} type="submit" icon={Check}>
                            Сохранить изменения
                        </Button>
                        {status && <p role="status">{status}</p>}
                    </form>
                    <section id="security" className="panel">
                        <h2 className="text-xl font-bold">Безопасность</h2>
                        <p className="subtle mt-2">
                            Пароли не сохраняются. Защищённый вход и управление паролем недоступны в
                            деморежиме.
                        </p>
                        <div className="flex flex-wrap justify-between gap-3">
                            <Link to="/profile" className="quiet">
                                Вернуться в профиль
                            </Link>
                            <button
                                className="quiet"
                                onClick={() => {
                                    reset();
                                    leave();
                                    void navigate('/');
                                }}
                            >
                                Выйти из демопрофиля
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
