import { useId, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';

import { ChoiceLabel } from './ChoiceLabel';

type TabItem = {
    value: string;
    label: string;
    content: ReactNode;
    disabled?: boolean;
};

export type TabsProps = {
    label: string;
    items: readonly TabItem[];
    value: string;
    onValueChange: (value: string) => void;
};

export function Tabs({ label, items, value, onValueChange }: TabsProps): ReactElement | null {
    const id = useId();
    const enabled = items.filter((item) => !item.disabled);
    const active = enabled.find((item) => item.value === value) ?? enabled[0];

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, item: TabItem) {
        const index = enabled.indexOf(item);
        let next: TabItem;
        switch (event.key) {
            case 'ArrowRight':
                next = enabled[(index + 1) % enabled.length];
                break;
            case 'ArrowLeft':
                next = enabled[(index + enabled.length - 1) % enabled.length];
                break;
            case 'Home':
                next = enabled[0];
                break;
            case 'End':
                next = enabled[enabled.length - 1];
                break;
            default:
                return;
        }

        event.preventDefault();
        document.getElementById(`${id}-tab-${items.indexOf(next)}`)?.focus();
        if (next !== active) onValueChange(next.value);
    }

    if (!items.length) return null;
    return (
        <div>
            <div role="tablist" aria-label={label} className="flex flex-wrap gap-2.5">
                {items.map((item, index) => (
                    <button
                        key={item.value}
                        id={`${id}-tab-${index}`}
                        type="button"
                        role="tab"
                        disabled={item.disabled}
                        aria-selected={item === active}
                        aria-controls={`${id}-panel-${index}`}
                        tabIndex={item === active ? 0 : -1}
                        onClick={() => {
                            if (item !== active) onValueChange(item.value);
                        }}
                        onKeyDown={(event) => handleKeyDown(event, item)}
                        className="group min-h-target min-w-target cursor-pointer rounded-full
                            disabled:cursor-not-allowed disabled:opacity-50 tablet:min-w-tab"
                    >
                        <ChoiceLabel selected={item === active}>{item.label}</ChoiceLabel>
                    </button>
                ))}
            </div>
            {items.map((item, index) => (
                <div
                    key={item.value}
                    id={`${id}-panel-${index}`}
                    role="tabpanel"
                    aria-labelledby={`${id}-tab-${index}`}
                    tabIndex={0}
                    hidden={item !== active}
                    className="mt-3 wrap-anywhere"
                >
                    {item.content}
                </div>
            ))}
        </div>
    );
}
