@echo off
cd /d "%~dp0"
if not exist "package.json" (
  echo Extraia o zip primeiro: botao direito no zip, "Extrair tudo", e abra o Abrir.bat da pasta extraida.
  pause
  exit /b
)
where npm >nul 2>nul || (
  echo Instale o Node.js LTS em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b
)
if not exist "node_modules\electron\dist\electron.exe" (
  echo Instalando. Na primeira vez demora alguns minutos...
  call npm install --no-audit --no-fund
  node -e "require('electron')"
)
if not exist "node_modules\electron\dist\electron.exe" (
  echo A instalacao nao terminou. Confira a internet e abra este arquivo de novo.
  pause
  exit /b
)
start "" "node_modules\electron\dist\electron.exe" .
