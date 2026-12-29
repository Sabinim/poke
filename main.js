const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');

// menos avisos internos do navegador no terminal
app.commandLine.appendSwitch('log-level', '3');

// Sites que podem abrir dentro dos paineis: o jogo e os dois logins externos dele
const PERMITIDOS = ['pokeidle.io', 'discord.com', 'accounts.google.com'];
const permitido = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && PERMITIDOS.some((h) => u.hostname === h || u.hostname.endsWith('.' + h));
  } catch { return false; }
};
const abreFora = (url) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); };

app.on('web-contents-created', (_e, contents) => {
  contents.on('will-attach-webview', (ev, wp, params) => {
    delete wp.preload;
    Object.assign(wp, { nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true, backgroundThrottling: false });
    if (!permitido(params.src) || !/^persist:conta[1-4]$/.test(params.partition || '')) ev.preventDefault();
  });
  contents.setWindowOpenHandler(({ url }) => {
    if (contents.getType() === 'webview' && permitido(url)) return { action: 'allow' };
    abreFora(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (ev, url) => {
    if (contents.getType() === 'window') { ev.preventDefault(); return; }
    if (!permitido(url)) { ev.preventDefault(); abreFora(url); }
  });
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  let win;
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    for (let i = 1; i <= 4; i++) {
      // camera, microfone, localizacao etc. ficam bloqueados; so copiar texto passa
      session.fromPartition('persist:conta' + i).setPermissionRequestHandler((_wc, p, cb) => cb(p === 'clipboard-sanitized-write'));
    }
    win = new BrowserWindow({
      width: 1500, height: 900, autoHideMenuBar: true, backgroundColor: '#0d1117',
      webPreferences: { webviewTag: true, backgroundThrottling: false }
    });
    win.maximize();
    win.loadFile(path.join(__dirname, 'index.html'));
  });
  app.on('window-all-closed', () => app.quit());
}
