/**
 * Юнит-тесты для Hysteria2Parser
 * Техники: невалидный ввод, валидные форматы, граничные значения.
 */

const Hysteria2Parser = require('../hysteria2-parser.js');

describe('Hysteria2Parser.parse', () => {
  test('возвращает null для невалидного формата (не hysteria2:// и не hy2://)', () => {
    expect(Hysteria2Parser.parse('http://example.com')).toBeNull();
    expect(Hysteria2Parser.parse('hysteria://x@y:443')).toBeNull();
    expect(Hysteria2Parser.parse('invalid')).toBeNull();
  });
  test('парсит минимальную ссылку hy2://password@host:443', () => {
    const config = Hysteria2Parser.parse('hy2://mypassword@server.example.com:443');
    expect(config).not.toBeNull();
    expect(config.server).toBe('server.example.com');
    expect(config.port).toBe(443);
    expect(config.password).toBe('mypassword');
    expect(config.type).toBe('hysteria2');
  });
  test('парсит ссылку с query-параметрами sni и insecure', () => {
    const config = Hysteria2Parser.parse('hysteria2://pass@host.com:1935?sni=example.com&insecure=1');
    expect(config).not.toBeNull();
    expect(config.sni).toBe('example.com');
    expect(config.insecure).toBe(true);
  });
  test('подставляет порт по умолчанию 1935 при отсутствии порта', () => {
    const config = Hysteria2Parser.parse('hy2://pwd@hostonly');
    expect(config).not.toBeNull();
    expect(config.port).toBe(1935);
    expect(config.server).toBe('hostonly');
  });
  test('парсит user:password в auth как единый пароль', () => {
    const config = Hysteria2Parser.parse('hy2://user:pass123@server:443');
    expect(config).not.toBeNull();
    expect(config.password).toBe('user:pass123');
  });
});

describe('Hysteria2Parser.toUri', () => {
  test('формирует валидный URI из минимального config', () => {
    const uri = Hysteria2Parser.toUri({ server: 'test.server', port: 443, password: 'secret' });
    expect(uri).toMatch(/^hysteria2:\/\//);
    expect(uri).toContain('test.server');
    expect(uri).toContain('443');
  });
  test('возвращает null при отсутствии server или port', () => {
    expect(Hysteria2Parser.toUri({ port: 443 })).toBeNull();
    expect(Hysteria2Parser.toUri({ server: 'x' })).toBeNull();
  });
});

describe('Hysteria2Parser.toSingBoxConfig', () => {
  test('возвращает минимальный outbound для sing-box', () => {
    const out = Hysteria2Parser.toSingBoxConfig({ server: 'srv', port: 1935, password: 'p' });
    expect(out.type).toBe('hysteria2');
    expect(out.server).toBe('srv');
    expect(out.server_port).toBe(1935);
    expect(out.password).toBe('p');
  });
  test('добавляет obfs при наличии obfs и obfsPassword', () => {
    const out = Hysteria2Parser.toSingBoxConfig({
      server: 's', port: 1935, password: 'p',
      obfs: 'salamander', obfsPassword: 'obfs-secret',
    });
    expect(out.obfs).toEqual({ type: 'salamander', password: 'obfs-secret' });
  });
});
