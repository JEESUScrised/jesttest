# Пересдача: тестирование (Hysteria / DivineVPN)

Проект содержит тесты на **Jest** для логики приложения Hysteria/DivineVPN: **10 юнит-тестов** и **2 функциональных теста**. Тестовые данные построены с использованием техник тестирования (граничные значения, классы эквивалентности, невалидный ввод).

## Структура

```
peresdacha testing/
├── package.json
├── jest.config.js
├── utils.js              # Утилиты: formatBytes, formatUptime, escapeHtml
├── hysteria2-parser.js   # Парсер Hysteria2 URI (parse, toUri, toSingBoxConfig)
├── __tests__/
│   ├── utils.test.js           # Юнит-тесты утилит
│   ├── hysteria2-parser.test.js # Юнит-тесты парсера
│   └── functional.test.js      # Функциональные тесты
└── README.md
```

## Установка и запуск тестов

```bash
cd "C:\Users\user\Desktop\peresdacha testing"
npm install
npm test
```

С отчётом покрытия:

```bash
npm run test:coverage
```

## Результаты тестирования

**Команда:** `npm test`

```
PASS __tests__/utils.test.js
  formatBytes
    √ возвращает "0 B" для 0 байт
    √ возвращает байты для значений < 1024
    √ возвращает KB на границе 1024
    √ возвращает KB для значений в диапазоне 1024..1MB-1
    √ возвращает MB на границе 1MB
    √ возвращает GB для больших значений
  formatUptime
    √ возвращает секунды для 0 и малых значений
    √ возвращает минуты и секунды на границе 60 секунд
    √ возвращает часы и минуты для 3600+ секунд
  escapeHtml
    √ экранирует угловые скобки (XSS)
    √ экранирует амперсанд
    √ экранирует кавычки
    √ возвращает обычную строку без изменений

PASS __tests__/hysteria2-parser.test.js
  Hysteria2Parser.parse
    √ возвращает null для невалидного формата
    √ парсит минимальную ссылку hy2://password@host:443
    √ парсит ссылку с query-параметрами sni и insecure
    √ подставляет порт по умолчанию 1935 при отсутствии порта
    √ парсит user:password в auth как единый пароль
  Hysteria2Parser.toUri
    √ формирует валидный URI из минимального config
    √ возвращает null при отсутствии server или port
  Hysteria2Parser.toSingBoxConfig
    √ возвращает минимальный outbound для sing-box
    √ добавляет obfs при наличии obfs и obfsPassword

PASS __tests__/functional.test.js
  Функциональные тесты
    √ полный цикл: парсинг ссылки → toUri → повторный парсинг
    √ парсинг ссылки → toSingBoxConfig даёт валидную структуру outbound

Test Suites: 3 passed, 3 total
Tests:       24 passed, 24 total
```

## Техники тестирования и тестовые данные

- **Граничные значения:** `formatBytes` — 0, 1023, 1024, 1MB, 1GB; `formatUptime` — 0, 59, 60, 3600.
- **Классы эквивалентности:** валидные URI (hysteria2://, hy2://) и невалидные (http://, пустая строка).
- **Негативные сценарии:** неверный формат ссылки, отсутствие server/port в config.
- **Функциональные сценарии:** круг «парсинг → toUri → парсинг» и построение конфигурации sing-box из ссылки.

## Ссылка на GitHub

https://github.com/JEESUScrised/jesttest
