# Consumer-metrics-calculator

## Информация

Задача для пересчёта метрик.

## Оглавление

- [Установка](#install)
- [Ключи запуска](#launch)
- [Конфигурация](#configuration)

## <a name="install"></a> Установка и использование

пример строки запуска: `node /customer-metrics-calculator/index.js -c config.toml`

## <a name="launch"></a> Таблица ключей запуска
Ключ | Описание
------------ | -------------
--version, -v | вывести номер версии приложения
--help, -h | вызвать справку по ключам запуска
--config, -c | путь к файлу конфигурации в формате toml, yaml json, (переменная среды: CMC_CONFIG_PATH)

## <a name="configuration"></a> Конфигурация

Программа настраивается через файл конфигурации трёх форматов TOML, YAML или JSON. Так же можно настраивать через переменные среды, которые будут считаться первичными.

### Пример файла конфигурации config.toml

```toml
[logger]                    # настройка логгера
    enable = true           # активация
    name = ""               # имя родительского логгера
    level = "error"         # уровень (fatal, error, warn, info, debug, trace)
    timestamp = "none"      # вывод времени "none", "unix" или "iso"
    format = "json"         # формат логов "text" или "json"
    separator = ":"         # разделитель для названий модулей
    [logger.labels]         # метаданные
        key1 = "key1-val"
        key2 = "key2-val"

[job]                   # настройка задачи 
    name = ""           # имя задачи
    enable = false      # активация

[sender]                    # настройка точек назначения (http)
    port = 80               # порт
    protocol = "http"       # протокол, http или https
    host = ""               # хост
    path = ""               # путь запроса
    timeout = "30s"         # время запроса
    buffer = 1000           # метрик в пакете
    [sender.repeat]         # настройка повторной отправки
        count = 3                   # количество попыток
        interval = "5s"             # интервал
    [sender.headers]                # заголовки запроса
        header1 = "header1-val"     
        header2 = "header2-val"

[extractor]                 # настройка точек извлечения (http)
    port = 80               # порт
    protocol = "http"       # протокол, http или https
    host = ""               # хост
    path = ""               # путь запроса
    timeout = "30s"         # время запроса
    [extractor.repeat]      # настройка повторной отправки
        count = 3                   # количество попыток
        interval = "5s"             # интервал
    [extractor.headers]             # заголовки запроса
        header1 = "header1-val"     
        header2 = "header2-val"
```

Оригинальный файл [тут](config_example.toml)

### Настройка через переменные среды

Ключи конфигурации можно задать через переменные среды ОС. Имя переменной среды формируется из двух частей, префикса `CMC_` и имени переменной в верхнем реестре. Если переменная вложена, то это обозначается символом `_`. Переменные среды имеют высший приоритет.

пример для переменной **logger.mode**: `CMC_LOGGER_MODE`
