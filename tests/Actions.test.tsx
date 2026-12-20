import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Bookmark, Plus } from 'lucide-react';
import { expect, it, vi } from 'vitest';

import { Button } from '@shared/ui/button';
import { Chip } from '@shared/ui/choice';
import { IconButton } from '@shared/ui/icon-button';

it('активирует кнопку с иконкой с клавиатуры без неявной отправки формы', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onSubmit = vi.fn();
    render(
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <Button variant="accent" icon={Bookmark} onClick={onClick}>
                Сохранить
            </Button>
        </form>,
    );
    await user.tab();
    expect(screen.getByRole('button', { name: 'Сохранить' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
});

it('блокирует повторное действие при загрузке и снова позволяет отправку', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
        <Button loading onClick={onClick}>
            Отправить
        </Button>,
    );
    const busy = screen.getByRole('button', { name: 'Загрузка...', busy: true });
    expect(busy).toBeDisabled();
    await user.click(busy);
    expect(onClick).not.toHaveBeenCalled();

    rerender(<Button onClick={onClick}>Отправить</Button>);
    await user.click(screen.getByRole('button', { name: 'Отправить', busy: false }));
    expect(onClick).toHaveBeenCalledOnce();
});

it('даёт IconButton доступное имя и реагирует на пробел', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton icon={Plus} label="Добавить" onClick={onClick} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Добавить' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledOnce();
});

it('пропускает отключённые элементы при Tab и игнорирует нажатия', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
        <>
            <Button disabled onClick={onClick}>
                Недоступно
            </Button>
            <IconButton icon={Plus} label="Добавить" disabled onClick={onClick} />
            <Chip disabled selected={false} onClick={onClick}>
                Фильтр
            </Chip>
            <Button variant="secondary">Продолжить</Button>
        </>,
    );
    for (const name of ['Недоступно', 'Добавить', 'Фильтр']) {
        const button = screen.getByRole('button', { name });
        expect(button).toBeDisabled();
        await user.click(button);
    }
    await user.tab();
    expect(screen.getByRole('button', { name: 'Продолжить' })).toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
});

it('передаёт нажатие чипа и показывает состояние, заданное родителем', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
        <Chip selected={false} onClick={onClick}>
            Для вас
        </Chip>,
    );
    await user.click(screen.getByRole('button', { name: 'Для вас', pressed: false }));
    expect(onClick).toHaveBeenCalledOnce();
    rerender(
        <Chip selected onClick={onClick}>
            Для вас
        </Chip>,
    );
    expect(screen.getByRole('button', { name: 'Для вас', pressed: true })).toBeVisible();
});
