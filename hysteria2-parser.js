// Hysteria2 URI Parser
// Адаптация логики парсинга из v2rayN для JavaScript

class Hysteria2Parser {
  /**
   * Парсит Hysteria2 URI в объект конфигурации
   * Поддерживает форматы: hysteria2://, hy2://
   *
   * @param {string} uri - URI строка (hysteria2://password@server:port?params)
   * @returns {Object|null} - Объект конфигурации или null при ошибке
   */
  static parse(uri) {
    try {
      if (!uri.startsWith('hysteria2://') && !uri.startsWith('hy2://')) {
        throw new Error('Invalid Hysteria2 URI format. Must start with hysteria2:// or hy2://');
      }

      const urlPart = uri.replace(/^(hysteria2|hy2):\/\//, '');
      let url;
      try {
        url = new URL(`http://${urlPart}`);
      } catch (e) {
        const parts = urlPart.split('?');
        const hostPart = parts[0];
        const queryPart = parts[1] ? `?${parts[1]}` : '';
        if (hostPart.includes('@')) {
          const [authPart, hostPortPart] = hostPart.split('@');
          if (hostPortPart.includes(':')) {
            url = new URL(`http://${hostPart}${queryPart}`);
          } else {
            url = new URL(`http://${authPart}@${hostPortPart}:1935${queryPart}`);
          }
        } else if (!hostPart.includes(':')) {
          url = new URL(`http://${hostPart}:1935${queryPart}`);
        } else {
          url = new URL(`http://${hostPart}:443${queryPart}`);
        }
      }

      let port = 1935;
      if (url.port && url.port !== '') {
        port = parseInt(url.port, 10);
      } else {
        const afterAt = urlPart.split('@')[1];
        if (afterAt) {
          const hostPort = afterAt.split('?')[0].split('/')[0];
          if (hostPort.includes(':')) {
            port = parseInt(hostPort.split(':')[1], 10) || 1935;
          }
        }
      }

      let password = '';
      if (url.username || url.password) {
        if (url.password) {
          password = decodeURIComponent(url.username) + ':' + decodeURIComponent(url.password);
        } else if (url.username) {
          password = decodeURIComponent(url.username);
        }
      }

      const config = {
        type: 'hysteria2',
        server: url.hostname,
        port: port,
        password: password,
        remark: url.hash ? decodeURIComponent(url.hash.substring(1)) : '',
        obfs: null,
        obfsPassword: null,
        mport: null,
        sni: null,
        insecure: false,
        upMbps: null,
        downMbps: null,
        hopInterval: null,
      };

      const params = new URLSearchParams(url.search);
      if (params.has('sni')) config.sni = decodeURIComponent(params.get('sni'));
      if (params.has('insecure') || params.has('allowInsecure') || params.has('allow_insecure')) {
        const v = params.get('insecure') || params.get('allowInsecure') || params.get('allow_insecure');
        config.insecure = v === '1' || v === 'true';
      }
      if (params.has('obfs')) {
        config.obfs = params.get('obfs');
        if (params.has('obfs-password')) config.obfsPassword = decodeURIComponent(params.get('obfs-password'));
      }
      if (params.has('mport')) config.mport = decodeURIComponent(params.get('mport'));
      if (params.has('upmbps')) config.upMbps = parseInt(params.get('upmbps'), 10);
      if (params.has('downmbps')) config.downMbps = parseInt(params.get('downmbps'), 10);
      if (params.has('hopInterval')) config.hopInterval = params.get('hopInterval');
      if (params.has('pinSHA256')) config.pinSHA256 = params.get('pinSHA256');

      return config;
    } catch (error) {
      return null;
    }
  }

  static toUri(config) {
    try {
      if (!config || !config.server || !config.port) {
        throw new Error('Invalid config: server and port are required');
      }
      const password = config.password || '';
      const server = config.server;
      const port = config.port || 443;
      const queryParams = [];
      if (config.sni) queryParams.push(`sni=${encodeURIComponent(config.sni)}`);
      if (config.insecure) queryParams.push('insecure=1');
      if (config.obfs) {
        queryParams.push(`obfs=${encodeURIComponent(config.obfs)}`);
        if (config.obfsPassword) queryParams.push(`obfs-password=${encodeURIComponent(config.obfsPassword)}`);
      }
      if (config.mport) queryParams.push(`mport=${encodeURIComponent(config.mport.replace(/:/g, '-'))}`);
      if (config.upMbps) queryParams.push(`upmbps=${config.upMbps}`);
      if (config.downMbps) queryParams.push(`downmbps=${config.downMbps}`);
      if (config.hopInterval) queryParams.push(`hopInterval=${encodeURIComponent(config.hopInterval)}`);
      if (config.pinSHA256) queryParams.push(`pinSHA256=${encodeURIComponent(config.pinSHA256)}`);

      let uri = 'hysteria2://';
      if (password) uri += `${encodeURIComponent(password)}@`;
      uri += `${server}:${port}`;
      if (queryParams.length > 0) uri += `?${queryParams.join('&')}`;
      if (config.remark) uri += `#${encodeURIComponent(config.remark)}`;
      return uri;
    } catch (error) {
      return null;
    }
  }

  static toSingBoxConfig(config) {
    const port = config.port || 1935;
    if (!config.server) throw new Error('Server address is required');
    const outbound = {
      type: 'hysteria2',
      server: config.server,
      server_port: port,
      password: config.password || '',
    };
    if (config.obfs && config.obfsPassword) {
      outbound.obfs = { type: config.obfs === 'salamander' ? 'salamander' : config.obfs, password: config.obfsPassword };
    }
    if (config.mport) {
      const ports = config.mport.replace(/:/g, '-').split(',');
      outbound.server_ports = ports.map(p => (p.includes('-') ? p.split('-').map(x => parseInt(x.trim(), 10)).join(':') : p.trim()));
      delete outbound.server_port;
      if (config.hopInterval) outbound.hop_interval = config.hopInterval;
    }
    if (config.upMbps) outbound.up_mbps = config.upMbps;
    if (config.downMbps) outbound.down_mbps = config.downMbps;
    if (config.sni || config.insecure || config.pinSHA256) {
      outbound.tls = {};
      if (config.sni) outbound.tls.server_name = config.sni;
      if (config.insecure) outbound.tls.insecure = true;
      if (config.pinSHA256) outbound.tls.certificate_pem = [config.pinSHA256];
    }
    return outbound;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Hysteria2Parser;
}
