import { useEffect, useRef, useState, type FormEvent, type SyntheticEvent } from 'react';

import { ApiError, failureMessage, type FieldErrors } from '../../api';

type Rules = (data: FormData) => FieldErrors;
type Submit = (data: FormData, signal: AbortSignal) => void | Promise<void>;

function focusFirst(form: HTMLFormElement, issues: FieldErrors) {
    for (const element of form.elements) {
        if (element instanceof HTMLElement && issues[element.getAttribute('name') ?? '']) {
            element.focus();
            return;
        }
    }
}

export function useForm(validate: Rules, submit: Submit) {
    const touched = useRef(new Set<string>());
    const submitted = useRef(false);
    const pending = useRef<AbortController | null>(null);
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [failure, setFailure] = useState('');
    const remote = useRef<FieldErrors>({});
    useEffect(
        () => () => {
            pending.current?.abort();
        },
        [],
    );
    function check(event: SyntheticEvent<HTMLFormElement>, blur: boolean) {
        const field = event.target;
        if (
            !(
                field instanceof HTMLInputElement ||
                field instanceof HTMLSelectElement ||
                field instanceof HTMLTextAreaElement
            ) ||
            !field.name ||
            pending.current
        )
            return;
        if (blur) touched.current.add(field.name);
        else {
            delete remote.current[field.name];
            setFailure('');
        }
        const issues = validate(new FormData(event.currentTarget));
        const visible = Object.fromEntries(
            Object.entries(issues).filter(
                ([key, message]) => message && (submitted.current || touched.current.has(key)),
            ),
        );
        setErrors({ ...visible, ...remote.current });
    }
    function reset() {
        touched.current.clear();
        submitted.current = false;
        remote.current = {};
        setErrors({});
        setFailure('');
    }
    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending.current) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        submitted.current = true;
        const issues = validate(data);
        setErrors(issues);
        setFailure('');
        remote.current = {};
        if (Object.values(issues).some(Boolean)) {
            focusFirst(form, issues);
            return;
        }
        const controller = new AbortController();
        pending.current = controller;
        try {
            const result = submit(data, controller.signal);
            if (result) {
                setBusy(true);
                await result;
            }
            if (!controller.signal.aborted) reset();
        } catch (error) {
            if (
                controller.signal.aborted ||
                (error instanceof ApiError && error.kind === 'cancelled')
            )
                return;
            setFailure(failureMessage(error));
            if (error instanceof ApiError) {
                remote.current = Object.fromEntries(
                    Object.entries(error.fields).filter(([name]) => form.elements.namedItem(name)),
                );
                setErrors(remote.current);
                requestAnimationFrame(() => {
                    if (form.isConnected) focusFirst(form, remote.current);
                });
            }
        } finally {
            pending.current = null;
            if (!controller.signal.aborted) setBusy(false);
        }
    }
    return {
        errors,
        busy,
        failure,
        reset,
        formProps: {
            noValidate: true,
            'aria-busy': busy,
            onSubmit,
            onBlur: (event: SyntheticEvent<HTMLFormElement>) => check(event, true),
            onChange: (event: SyntheticEvent<HTMLFormElement>) => check(event, false),
        },
    };
}
