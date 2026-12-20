export type Failure =
    'http' | 'network' | 'timeout' | 'cancelled' | 'invalid' | 'configuration' | 'unexpected';
export type FieldErrors = Partial<Record<string, string>>;

export class ApiError extends Error {
    readonly kind: Failure;
    readonly status?: number;
    readonly fields: FieldErrors;
    constructor(kind: Failure, status?: number, fields: FieldErrors = {}) {
        super(kind);
        this.name = 'ApiError';
        this.kind = kind;
        this.status = status;
        this.fields = fields;
    }
}

export function failureMessage(cause: unknown): string {
    if (cause instanceof ApiError) {
        switch (cause.kind) {
            case 'network':
                return 'Нет соединения. Проверьте подключение к интернету.';
            case 'timeout':
                return 'Ответ не пришёл вовремя. Проверьте результат перед повтором.';
            case 'invalid':
                return 'Получены некорректные данные. Обновите страницу позже.';
            case 'http':
                switch (cause.status) {
                    case 401:
                        return 'Требуется вход в аккаунт.';
                    case 403:
                        return 'Нет доступа к этому действию.';
                    case 404:
                        return 'Запрошенные данные не найдены.';
                    case 409:
                        return 'Данные уже изменились. Проверьте их перед сохранением.';
                    case 413:
                        return 'Файл слишком большой. Выберите другой.';
                    case 429:
                        return 'Слишком много запросов. Повторите позже.';
                    case 400:
                    case 422:
                        return 'Проверьте введённые данные.';
                    default:
                        if ((cause.status ?? 0) >= 500)
                            return 'Сервис временно недоступен. Повторите позже.';
                }
        }
    }
    return 'Не удалось выполнить действие. Повторите позже.';
}
