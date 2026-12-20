import { useState, type ReactElement } from 'react';

import { Eye, EyeOff, LockKeyhole } from 'lucide-react';

import { IconButton } from '../icon-button';
import { Input, type InputProps } from '../input';

export type PasswordInputProps = Omit<InputProps, 'type' | 'icon' | 'action'>;

export function PasswordInput({ disabled, ...props }: PasswordInputProps): ReactElement {
    const [visible, setVisible] = useState(false);
    return (
        <Input
            {...props}
            icon={LockKeyhole}
            disabled={disabled}
            type={visible ? 'text' : 'password'}
            action={
                <IconButton
                    icon={visible ? EyeOff : Eye}
                    label={visible ? 'Скрыть пароль' : 'Показать пароль'}
                    disabled={disabled}
                    onClick={() => setVisible((previous) => !previous)}
                />
            }
        />
    );
}
