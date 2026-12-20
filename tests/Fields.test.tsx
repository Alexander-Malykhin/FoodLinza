import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Mail } from 'lucide-react';
import { expect, it, vi } from 'vitest';

import fieldStyles from '@app/styles/fields.css?inline';
import { Input } from '@shared/ui/input';
import { PasswordInput } from '@shared/ui/password-input';
import { Select } from '@shared/ui/select';
import { Checkbox, Switch } from '@shared/ui/toggle';

const OPTIONS = [
    { label: 'Низкая', value: 'low' },
    { label: 'Умеренная', value: 'moderate' },
    { label: 'Высокая', value: 'high', disabled: true },
];

it('связывает подпись, подсказку и ошибку с нужным полем, сохраняет ввод', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const field = (
        <Input label="Почта" type="email" icon={Mail} hint="Ваш адрес" onChange={onChange} />
    );
    const { rerender } = render(field);
    const input = screen.getByRole('textbox', { name: 'Почта' });
    await user.click(screen.getByText('Почта'));
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription('Ваш адрес');
    await user.keyboard('test');
    expect(onChange).toHaveBeenCalled();
    rerender(<Input label="Почта" type="email" hint="Ваш адрес" error="Неверный адрес" />);
    expect(input).toHaveValue('test');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Неверный адрес');
    expect(screen.getByRole('alert')).toHaveTextContent('Неверный адрес');
    await user.type(input, '@example.com');
    rerender(field);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(input).toBeValid();
    expect(input).toHaveAccessibleDescription('Ваш адрес');
});

it('различает несколько полей и не даёт редактировать отключённое', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
        <>
            <Input label="Название" hint="Название блюда" />
            <Input label="Имя" hint="Ваше имя" disabled onChange={onChange} />
        </>,
    );
    const field = screen.getByRole('textbox', { name: 'Имя' });
    expect(field).toHaveAccessibleDescription('Ваше имя');
    await user.type(field, 'Тест');
    expect(field).toHaveValue('');
    expect(onChange).not.toHaveBeenCalled();
});

it('показывает и скрывает пароль без потери текста и отправки формы', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <PasswordInput label="Пароль" autoComplete="new-password" />
        </form>,
    );
    const input = screen.getByLabelText('Пароль');
    expect(input).toHaveAttribute('type', 'password');
    await user.type(input, 'Example!42');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Показать пароль' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: 'Пароль' })).toHaveValue('Example!42');
    await user.click(screen.getByRole('button', { name: 'Скрыть пароль' }));
    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveValue('Example!42');
    expect(onSubmit).not.toHaveBeenCalled();
});

it('отключает поле пароля вместе с кнопкой видимости', () => {
    render(<PasswordInput label="Пароль" disabled error="Проверьте пароль" />);
    expect(screen.getByLabelText('Пароль')).toBeDisabled();
    expect(screen.getByLabelText('Пароль')).toHaveAccessibleDescription('Проверьте пароль');
    expect(screen.getByRole('button', { name: 'Показать пароль' })).toBeDisabled();
});

it('передаёт значение селекта и блокирует выбор недоступного пункта', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Select label="Активность" options={OPTIONS} onChange={onChange} hint="За неделю" />);
    const select = screen.getByRole('combobox', { name: 'Активность' });
    expect(select).toHaveAccessibleDescription('За неделю');
    await user.selectOptions(select, 'moderate');
    await user.selectOptions(select, 'high');
    expect(select).toHaveDisplayValue('Умеренная');
    expect(onChange).toHaveBeenCalledOnce();
});

it('обрабатывает пустой список и ошибку селекта', () => {
    render(<Select label="Активность" options={[]} disabled error="Нет вариантов" />);
    const select = screen.getByRole('combobox', { name: 'Активность' });
    expect(select).toBeDisabled();
    expect(select).toHaveAccessibleDescription('Нет вариантов');
    expect(select).toBeInvalid();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
});

it.each([
    ['checkbox', Checkbox],
    ['switch', Switch],
] as const)(
    '%s переключается через подпись и пробел, соблюдает disabled',
    async (role, Control) => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const { rerender } = render(<Control label="Выбор" onChange={onChange} />);
        const input = screen.getByRole(role, { name: 'Выбор' });
        await user.tab();
        expect(input).toHaveFocus();
        await user.keyboard(' ');
        expect(input).toBeChecked();
        await user.click(screen.getByText('Выбор'));
        expect(input).not.toBeChecked();
        rerender(<Control label="Выбор" disabled onChange={onChange} />);
        await user.click(screen.getByText('Выбор'));
        expect(input).not.toBeChecked();
        expect(onChange).toHaveBeenCalledTimes(2);
    },
);

it('показывает в фокусе только цвет и свечение ошибки до исправления', async () => {
    const styles = document.createElement('style');
    // jsdom не загружает тему Tailwind. Подставляем различимые значения для проверки каскада.
    styles.textContent = `:root {
        --input-focus-glow: green;
        --input-focus-border: green;
        --input-error-glow: red;
        --input-error-border: red;
    }${fieldStyles}`;
    document.head.append(styles);
    try {
        const { rerender } = render(<Input label="Почта" />);
        const input = screen.getByRole('textbox');
        await userEvent.setup().click(input);
        const focusStyle = () => {
            const style = getComputedStyle(input);
            expect(style.borderColor).toBe('rgb(0, 128, 0)');
            expect(style.boxShadow).toContain('rgb(0, 128, 0)');
        };
        focusStyle();
        rerender(<Input label="Почта" error="Проверьте почту." />);
        expect(input).toHaveFocus();
        expect(input).toHaveAccessibleDescription('Проверьте почту.');
        const invalid = getComputedStyle(input);
        expect(invalid.borderColor).toBe('rgb(255, 0, 0)');
        expect(invalid.boxShadow).not.toContain('rgb(0, 128, 0)');
        expect(invalid.getPropertyValue('--field-glow')).toContain('red');
        rerender(<Input label="Почта" />);
        expect(input).toHaveFocus();
        expect(input).not.toHaveAccessibleDescription();
        focusStyle();
    } finally {
        styles.remove();
    }
});
