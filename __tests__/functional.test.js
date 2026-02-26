/**
 * Функциональные тесты: сценарии «конец в конец» для парсера и конфигурации.
 */

const Hysteria2Parser = require('../hysteria2-parser.js');

describe('Функциональные тесты', () => {
  test('полный цикл: парсинг ссылки → toUri → повторный парсинг даёт эквивалентную конфигурацию', () => {
    const originalUri = 'hysteria2://user:pass@example.com:443?sni=example.com&insecure=1';
    const config1 = Hysteria2Parser.parse(originalUri);
    expect(config1).not.toBeNull();
    const generatedUri = Hysteria2Parser.toUri(config1);
    expect(generatedUri).not.toBeNull();
    const config2 = Hysteria2Parser.parse(generatedUri);
    expect(config2).not.toBeNull();
    expect(config2.server).toBe(config1.server);
    expect(config2.port).toBe(config1.port);
    expect(config2.password).toBe(config1.password);
    expect(config2.sni).toBe(config1.sni);
    expect(config2.insecure).toBe(config1.insecure);
  });

  test('парсинг ссылки → toSingBoxConfig даёт валидную структуру outbound для sing-box', () => {
    const uri = 'hy2://secret@vpn.example.com:1935?sni=vpn.example.com&obfs=salamander&obfs-password=obfs123';
    const config = Hysteria2Parser.parse(uri);
    expect(config).not.toBeNull();
    const outbound = Hysteria2Parser.toSingBoxConfig(config);
    expect(outbound).toBeDefined();
    expect(outbound.type).toBe('hysteria2');
    expect(outbound.server).toBe('vpn.example.com');
    expect(outbound.server_port).toBe(1935);
    expect(outbound.password).toBe('secret');
    expect(outbound.tls).toBeDefined();
    expect(outbound.tls.server_name).toBe('vpn.example.com');
    expect(outbound.obfs).toEqual({ type: 'salamander', password: 'obfs123' });
  });
});
