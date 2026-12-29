const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');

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

app.on('web-contents-created', (_e, contents) => {
  contents.setBackgroundThrottling(true);

  // Limita cada tela do jogo a 20 FPS para reduzir o trabalho de renderização.
  contents.on('did-attach-webview', (_event, guestContents) => {
    try { guestContents.setFrameRate(20); } catch {}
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
    if (!permitido(params.src) || !particaoPermitida(params.partition)) {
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
        webviewTag: true,
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        webSecurity: true,
        backgroundThrottling: true
      }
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