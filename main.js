const { app, BrowserWindow, shell, session, ipcMain, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');

app.commandLine.appendSwitch('log-level', '3');

const PERMITIDOS = ['pokeidle.io', 'discord.com', 'accounts.google.com'];
const permitido = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && PERMITIDOS.some((h) => u.hostname === h || u.hostname.endsWith('.' + h));
  } catch { return false; }
};
const abreFora = (url) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); };
const particaoPermitida = (p) => /^persist:(?:conta[1-4]|grupo\d+_conta[1-4])$/.test(p || '');


const credenciaisProxyPorSessao = new Map();
let configuracoesProxy = null;
const arquivoProxy = () => path.join(app.getPath('userData'), 'proxies-grupos.enc');

function lerConfiguracoesProxy() {
  if (configuracoesProxy) return configuracoesProxy;
  configuracoesProxy = {};
  try {
    if (!safeStorage.isEncryptionAvailable()) return configuracoesProxy;
    configuracoesProxy = JSON.parse(safeStorage.decryptString(fs.readFileSync(arquivoProxy())));
    if (!configuracoesProxy || typeof configuracoesProxy !== 'object') configuracoesProxy = {};
  } catch { configuracoesProxy = {}; }
  return configuracoesProxy;
}
function salvarConfiguracoesProxy() {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('O Windows não disponibilizou a criptografia segura para salvar as credenciais do proxy.');
  fs.writeFileSync(arquivoProxy(), safeStorage.encryptString(JSON.stringify(configuracoesProxy || {})));
}
function validarProxy(grupoId, proxy) {
  if (!/^\d{1,8}$/.test(String(grupoId))) throw new Error('Grupo inválido.');
  if (!proxy || typeof proxy !== 'object') throw new Error('Configuração de proxy inválida.');
  if (!proxy.enabled) return { enabled: false, type: 'http', host: '', port: '', username: '', password: '' };
  const type = String(proxy.type || '').toLowerCase();
  if (!['http', 'https', 'socks5'].includes(type)) throw new Error('Tipo de proxy inválido.');
  const host = String(proxy.host || '').trim();
  const port = Number(proxy.port);
  if (!host || !/^[a-zA-Z0-9.-]+$/.test(host)) throw new Error('Informe um endereço de proxy válido. Use domínio ou IP IPv4.');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('A porta deve estar entre 1 e 65535.');
  const username = String(proxy.username || ''), password = String(proxy.password || '');
  if ((username && !password) || (!username && password)) throw new Error('Preencha usuário e senha juntos.');
  if (type === 'socks5' && (username || password)) throw new Error('O SOCKS5 do Electron não aceita autenticação por usuário e senha. Use SOCKS5 sem autenticação ou escolha HTTP/HTTPS.');
  return { enabled: true, type, host, port, username, password };
}
function particoesDoGrupo(grupoId) {
  const id = String(grupoId);
  if (id === '1') return [1,2,3,4].map(n => 'persist:conta' + n);
  return [1,2,3,4].map(n => 'persist:grupo' + id + '_conta' + n);
}
async function aplicarProxyNoGrupo(grupoId, proxy) {
  await Promise.all(particoesDoGrupo(grupoId).map(async particao => {
    const sessao = session.fromPartition(particao);
    if (proxy.enabled) {
      const esquema = proxy.type === 'socks5' ? 'socks5' : proxy.type;
      await sessao.setProxy({ mode: 'fixed_servers', proxyRules: esquema + '://' + proxy.host + ':' + proxy.port });
      if (proxy.username && proxy.password) credenciaisProxyPorSessao.set(sessao, { username: proxy.username, password: proxy.password });
      else credenciaisProxyPorSessao.delete(sessao);
    } else {
      await sessao.setProxy({ mode: 'direct' });
      credenciaisProxyPorSessao.delete(sessao);
    }
    await sessao.closeAllConnections();
  }));
}
ipcMain.handle('proxy:inicializar-grupo', async (_event, grupoId) => {
  const salvo = lerConfiguracoesProxy()[String(grupoId)] || { enabled:false, type:'http', host:'', port:'', username:'', password:'' };
  const proxy = validarProxy(grupoId, salvo);
  await aplicarProxyNoGrupo(grupoId, proxy);
  return proxy;
});
ipcMain.handle('proxy:salvar-grupo', async (_event, grupoId, dados) => {
  const proxy = validarProxy(grupoId, dados);
  const configs = lerConfiguracoesProxy();
  configs[String(grupoId)] = proxy;
  salvarConfiguracoesProxy();
  await aplicarProxyNoGrupo(grupoId, proxy);
  return proxy;
});
app.on('login', (event, webContents, details, authInfo, callback) => {
  if (!authInfo || !authInfo.isProxy || !webContents) return;
  const credenciais = credenciaisProxyPorSessao.get(webContents.session);
  if (!credenciais) return;
  event.preventDefault();
  if (details && details.firstAuthAttempt === false) callback();
  else callback(credenciais.username, credenciais.password);
});

app.on('web-contents-created', (_e, contents) => {
  contents.setBackgroundThrottling(true);

  // Define 15 FPS como teto adicional do compositor; o limite principal dos callbacks
  // requestAnimationFrame de cada jogo é aplicado no index.html do gerenciador.
  contents.on('did-attach-webview', (_event, guestContents) => {
    try { guestContents.setFrameRate(15); } catch {}
  });

  contents.on('will-attach-webview', (ev, wp, params) => {
    delete wp.preload;
    Object.assign(wp, {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      backgroundThrottling: true
    });
    if ((params.src && !permitido(params.src)) || !particaoPermitida(params.partition)) {
      ev.preventDefault();
      return;
    }
    // Cada webview usa uma partição persistente exclusiva para não misturar logins.
    const contaSession = session.fromPartition(params.partition);
    contaSession.setPermissionRequestHandler((_wc, permission, callback) => {
      callback(permission === 'clipboard-sanitized-write');
    });
  });

  contents.setWindowOpenHandler(({ url }) => {
    if (contents.getType() === 'webview' && permitido(url)) return { action: 'allow' };
    abreFora(url);
    return { action: 'deny' };
  });

  contents.on('will-navigate', (ev, url) => {
    if (contents.getType() === 'window') {
      ev.preventDefault();
      return;
    }
    if (!permitido(url)) {
      ev.preventDefault();
      abreFora(url);
    }
  });
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  let win;
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    win = new BrowserWindow({
      width: 1500,
      height: 900,
      autoHideMenuBar: true,
      backgroundColor: '#0d1117',
      webPreferences: {
        preload: path.resolve(app.getAppPath(), 'preload.js'),
        webviewTag: true,
        nodeIntegration: false,
        contextIsolation: true,
        // A janela principal carrega apenas o index.html local; o isolamento de contexto
        // e o nodeIntegration desativado continuam protegendo o renderer.
        // Os webviews do jogo permanecem sandboxed em will-attach-webview.
        sandbox: false,
        webSecurity: true,
        backgroundThrottling: true
      }
    });
    win.webContents.on('preload-error', (_event, preloadPath, error) => {
      console.error('[PokeIdle] Falha ao carregar preload:', preloadPath, error);
    });
    win.maximize();
    win.loadFile(path.join(__dirname, 'index.html'));

    const os = require('os');
    const gb = (bytes) => (bytes / 1073741824).toFixed(1).replace('.', ',');
    setInterval(() => {
      if (!win || win.isDestroyed()) return;
      const metrics = app.getAppMetrics();
      const cpu = metrics.reduce((sum, process) => sum + process.cpu.percentCPUUsage, 0);
      const ram = metrics.reduce((sum, process) => sum + (process.memory.privateBytes || process.memory.workingSetSize), 0) * 1024;
      const texto = 'App: CPU ' + cpu.toFixed(1).replace('.', ',') + '% · RAM ' + gb(ram) +
        ' GB  |  PC: RAM ' + gb(os.totalmem() - os.freemem()) + ' de ' + gb(os.totalmem()) + ' GB';
      win.webContents.executeJavaScript(
        '{const e=document.getElementById("uso");if(e)e.textContent=' + JSON.stringify(texto) + '}'
      ).catch(() => {});
    }, 5000);
  });

  app.on('window-all-closed', () => app.quit());
}