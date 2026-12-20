import { useState, type ReactElement } from 'react';

import { Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';

import { useAccount } from '@entities/account';
import { useAuthForm } from '@features/auth';
import { IMAGES, IMAGE_SETS } from '@shared/config/images';
import { Alert } from '@shared/ui/alert';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { FieldError } from '@shared/ui/field';
import { Input } from '@shared/ui/input';
import { LegalLink } from '@shared/ui/legal-link';
import { PasswordInput } from '@shared/ui/password-input';
import { Checkbox } from '@shared/ui/toggle';

const registrationChoices = [
    { name: 'terms', label: 'Принимаю', text: 'пользовательское соглашение' },
    { name: 'consent', label: 'Даю', text: 'согласие на обработку имени и почты' },
] as const;

export function AuthPage(): ReactElement {
    const { pathname } = useLocation();
    const register = pathname === '/register';
    const recover = pathname === '/recover';
    const [google, setGoogle] = useState(false);
    const { enter } = useAccount();
    const navigate = useNavigate();
    const title = recover ? 'Забыли пароль?' : register ? 'Начнём готовить?' : 'С возвращением';
    const { formProps, errors, failure, busy, success, clearSuccess } = useAuthForm(
        register ? 'register' : recover ? 'recover' : 'login',
        () => void navigate('/profile'),
    );
    return (
        <div className="page focus-page grid items-start lg:grid-cols-2">
            <title>{title + ' · FoodLinza'}</title>
            <aside className="hidden rounded-card bg-soft p-10 lg:block">
                <p className="max-w-98 text-[2.5rem] leading-tight">
                    Ваша следующая победа на кухне на один шаг ближе.
                </p>
                <img
                    className="mx-auto w-full max-w-110"
                    src={IMAGES.pasta}
                    srcSet={IMAGE_SETS.pasta}
                    sizes="440px"
                    loading="lazy"
                    alt="Паста с томатами"
                    width="1480"
                    height="1480"
                />
                <p className="mb-2">Сохраняйте вкусное. Готовьте любимое.</p>
                <p className="subtle">Ваши идеи — в одном месте.</p>
            </aside>
            <div className="stack mx-auto w-full max-w-106">
                <h1 className="section-title">{title}</h1>
                <p className="subtle">
                    {recover
                        ? 'Укажите почту, которую вы использовали при регистрации.'
                        : register
                          ? 'Создайте свою книгу любимых рецептов.'
                          : 'Ваши рецепты и вкусные планы уже ждут.'}
                </p>
                <p className="rounded-panel bg-soft px-3 py-1.5 text-caption text-muted">
                    Демо. Только тестовые данные. <LegalLink />
                </p>
                <form
                    className="flex flex-col gap-1.5 [@media(max-height:58rem)]:gap-1"
                    method="post"
                    {...formProps}
                    autoComplete="off"
                >
                    {register && (
                        <Input
                            name="name"
                            label="Имя"
                            error={errors.name}
                            readOnly={busy}
                            required
                        />
                    )}
                    <Input
                        name="email"
                        icon={Mail}
                        label="Электронная почта"
                        placeholder="name@example.com"
                        type="email"
                        error={errors.email}
                        readOnly={busy}
                        required
                        onChange={clearSuccess}
                    />
                    {!recover && (
                        <PasswordInput
                            name="password"
                            autoComplete={register ? 'new-password' : 'current-password'}
                            error={errors.password}
                            readOnly={busy}
                            label="Пароль"
                            placeholder={register ? undefined : 'Введите пароль'}
                            hint={register ? 'Минимум 8 символов, буквы и цифры' : undefined}
                            minLength={register ? 8 : 1}
                            required
                        />
                    )}
                    {register && (
                        <>
                            <PasswordInput
                                name="confirm"
                                label="Повторите пароль"
                                required
                                autoComplete="new-password"
                                error={errors.confirm}
                                readOnly={busy}
                            />
                            {registrationChoices.map(({ name, label, text }) => (
                                <div key={name}>
                                    <div className="flex items-center gap-1 text-control [&>a]:inline-flex [&>a]:min-h-target [&>a]:items-center [&>label]:shrink-0">
                                        <Checkbox
                                            name={name}
                                            required
                                            disabled={busy}
                                            aria-invalid={Boolean(errors[name])}
                                            aria-describedby={
                                                errors[name] ? name + '-error' : undefined
                                            }
                                            label={label}
                                            aria-label={label + ' ' + text}
                                        />
                                        <LegalLink documentId={name}>{text}</LegalLink>
                                    </div>
                                    <FieldError message={errors[name]} id={name + '-error'} />
                                </div>
                            ))}
                        </>
                    )}
                    {!recover && !register && (
                        <div className="flex flex-wrap items-center justify-between gap-x-2">
                            <Checkbox name="remember" disabled={busy} label="Запомнить меня" />
                            <Link className="quiet" to="/recover">
                                Забыли пароль?
                            </Link>
                        </div>
                    )}
                    <FieldError message={failure} />
                    <Button loading={busy} type="submit">
                        {recover ? 'Отправить ссылку' : register ? 'Создать аккаунт' : 'Войти'}
                    </Button>
                </form>
                {success && (
                    <Alert variant="success" title="Форма проверена">
                        В деморежиме письмо для сброса пароля не отправляется.
                    </Alert>
                )}
                {recover ? (
                    <Link className="action secondary" to="/login">
                        Вернуться ко входу
                    </Link>
                ) : (
                    <>
                        <div className="flex items-center gap-4 text-caption text-muted [@media(max-height:58rem)]:sr-only">
                            <hr className="flex-1 border-border" />
                            или
                            <hr className="flex-1 border-border" />
                        </div>
                        <Button variant="secondary" disabled={busy} onClick={() => setGoogle(true)}>
                            Продолжить с Google
                        </Button>
                        <p className="text-center text-label text-muted">
                            {register ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}{' '}
                            <Link
                                className="quiet text-text"
                                to={register ? '/login' : '/register'}
                            >
                                {register ? 'Войти' : 'Зарегистрироваться'}
                            </Link>
                        </p>
                    </>
                )}
                {google && (
                    <Dialog title="Вход с Google" onClose={() => setGoogle(false)}>
                        <div className="stack">
                            <p>Подключение Google недоступно. Открыть демонстрационную кухню?</p>
                            <Button
                                onClick={() => {
                                    enter('', '', false);
                                    void navigate('/profile');
                                }}
                            >
                                Открыть демопрофиль
                            </Button>
                        </div>
                    </Dialog>
                )}
            </div>
        </div>
    );
}
