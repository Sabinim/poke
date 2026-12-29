@echo off
cd /d "%~dp0"
set "BASE=https://raw.githubusercontent.com/Sabinim/poke/main"
set "TMPD=%TEMP%\pokeidle4-atualiza"
if not exist "%TMPD%" mkdir "%TMPD%"
for %%f in (index.html leitor.js main.js package.json Abrir.bat) do (
  curl -fsSL "%BASE%/%%f" -o "%TMPD%\%%f" || goto erro
)
for %%f in (index.html leitor.js main.js package.json Abrir.bat) do copy /y "%TMPD%\%%f" "%%f" >nul
echo Atualizado. Feche o app se estiver aberto e abra de novo pelo Abrir.bat.
pause
exit /b
:erro
echo Nao foi possivel baixar. Nada foi alterado.
pause
