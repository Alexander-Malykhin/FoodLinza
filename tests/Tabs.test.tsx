import { useState } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { Tabs } from '@shared/ui/choice';

const ITEMS = [
    { value: 'one', label: 'Для вас', content: 'Рекомендации' },
    { value: 'two', label: 'Новые', content: 'Новинки', disabled: true },
    { value: 'three', label: 'Избранное', content: 'Мои рецепты' },
];

function InteractiveTabs() {
    const [value, setValue] = useState('one');
    return <Tabs items={ITEMS} label="Рецепты" value={value} onValueChange={setValue} />;
}

it('связывает вкладки с панелями и меняет содержимое по клику', async () => {
    const user = userEvent.setup();
    render(<InteractiveTabs />);
    expect(screen.getByRole('tablist', { name: 'Рецепты' })).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'Новые' }));
    expect(screen.getByRole('tabpanel', { name: 'Для вас' })).toHaveTextContent('Рекомендации');
    await user.click(screen.getByRole('tab', { name: 'Избранное' }));
    expect(screen.getByRole('tabpanel', { name: 'Избранное' })).toHaveTextContent('Мои рецепты');
    expect(screen.queryByRole('tabpanel', { name: 'Для вас' })).not.toBeInTheDocument();
});

it('перемещает фокус через недоступные вкладки, по кругу и по Home и End', async () => {
    const user = userEvent.setup();
    render(<InteractiveTabs />);
    await user.tab();
    expect(screen.getByRole('tab', { name: 'Для вас', selected: true })).toHaveFocus();
    for (const [key, name] of [
        ['ArrowRight', 'Избранное'],
        ['ArrowRight', 'Для вас'],
        ['ArrowLeft', 'Избранное'],
        ['Home', 'Для вас'],
        ['End', 'Избранное'],
    ]) {
        await user.keyboard(`{${key}}`);
        expect(screen.getByRole('tab', { name, selected: true })).toHaveFocus();
    }
    await user.tab();
    expect(screen.getByRole('tabpanel', { name: 'Избранное' })).toHaveFocus();
});

it('при исчезновении активного пункта показывает первую доступную вкладку', () => {
    const onValueChange = vi.fn();
    const props = { value: 'missing', label: 'Рецепты', onValueChange };
    const { rerender } = render(<Tabs {...props} items={ITEMS.slice(1)} />);
    expect(screen.getByRole('tab', { selected: true })).toHaveAccessibleName('Избранное');
    rerender(<Tabs {...props} items={ITEMS.filter((item) => item.disabled)} />);
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
    rerender(<Tabs {...props} items={[]} />);
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
});
