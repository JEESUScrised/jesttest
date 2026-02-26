/**
 * Юнит-тесты для утилит (formatBytes, formatUptime, escapeHtml)
 * Техники: граничные значения, классы эквивалентности.
 */

const { formatBytes, formatUptime, escapeHtml } = require('../utils.js');

describe('formatBytes', () => {
  test('возвращает "0 B" для 0 байт', () => {
    expect(formatBytes(0)).toBe('0 B');
  });
  test('возвращает байты для значений < 1024', () => {
    expect(formatBytes(1023)).toBe('1023 B');
  });
  test('возвращает KB на границе 1024', () => {
    expect(formatBytes(1024)).toBe('1.00 KB');
  });
  test('возвращает KB для значений в диапазоне 1024..1MB-1', () => {
    expect(formatBytes(1536)).toBe('1.50 KB');
    expect(formatBytes(1024 * 1024 - 1)).toBe('1024.00 KB');
  });
  test('возвращает MB на границе 1MB', () => {
    expect(formatBytes(1024 * 1024)).toBe('1.00 MB');
  });
  test('возвращает GB для больших значений', () => {
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1.00 GB');
    expect(formatBytes(2.5 * 1024 * 1024 * 1024)).toBe('2.50 GB');
  });
});

describe('formatUptime', () => {
  test('возвращает секунды для 0 и малых значений', () => {
    expect(formatUptime(0)).toBe('0s');
    expect(formatUptime(59)).toBe('59s');
  });
  test('возвращает минуты и секунды на границе 60 секунд', () => {
    expect(formatUptime(60)).toBe('1m 0s');
    expect(formatUptime(90)).toBe('1m 30s');
  });
  test('возвращает часы и минуты для 3600+ секунд', () => {
    expect(formatUptime(3600)).toBe('1h 0m');
    expect(formatUptime(3661)).toBe('1h 1m');
  });
});

describe('escapeHtml', () => {
  test('экранирует угловые скобки (XSS)', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
  test('экранирует амперсанд', () => {
    expect(escapeHtml('a & b')).toBe('a &amp; b');
  });
  test('экранирует кавычки', () => {
    expect(escapeHtml('"test"')).toBe('&quot;test&quot;');
  });
  test('возвращает обычную строку без изменений', () => {
    expect(escapeHtml('Hello World')).toBe('Hello World');
  });
});
