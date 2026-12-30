@echo off
setlocal EnableExtensions
cd /d "%~dp0"

set "BASE=https://raw.githubusercontent.com/Sabinim/poke/main"
set "TMPD=%TEMP%\pokeidle-atualiza"
set "BACKUP=%TEMP%\pokeidle-backup-%RANDOM%"

echo.
echo ==========================================
echo       PokeIdle - Atualizador automatico
echo ==========================================
echo.
where curl >nul 2>nul
if errorlevel 1 (
  echo ERRO: o Windows nao encontrou o curl.
  echo Atualize o Windows ou instale o curl e tente novamente.
  goto fim_erro
)

if exist "%TMPD%" rmdir /s /q "%TMPD%"
mkdir "%TMPD%" || goto erro

echo Baixando a versao mais recente do GitHub...
for %%f in (index.html leitor.js main.js preload.js package.json Abrir.bat) do (
  echo   - %%f
  curl -fLsS --retry 3 --connect-timeout 15 "%BASE%/%%f" -o "%TMPD%\%%f" || goto erro
  if not exist "%TMPD%\%%f" goto erro
  for %%A in ("%TMPD%\%%f") do if %%~zA EQU 0 goto erro
)

echo.
echo Criando copia de seguranca dos arquivos atuais...
mkdir "%BACKUP%" || goto erro
for %%f in (index.html leitor.js main.js preload.js package.json Abrir.bat) do (
  if exist "%%f" copy /y "%%f" "%BACKUP%\%%f" >nul
)

echo Aplicando atualizacao...
for %%f in (index.html leitor.js main.js preload.js package.json Abrir.bat) do (
  copy /y "%TMPD%\%%f" "%%f" >nul || goto restaurar
)

echo.
echo ==========================================
echo       ATUALIZACAO CONCLUIDA!
echo ==========================================
echo.
echo Os arquivos foram atualizados com sucesso.
echo Se o PokeIdle estiver aberto, feche e abra novamente pelo Abrir.bat.
echo Seus logins e sessoes salvos nao foram apagados.
echo.
if exist "%BACKUP%" rmdir /s /q "%BACKUP%"
if exist "%TMPD%" rmdir /s /q "%TMPD%"
pause
exit /b 0

:restaurar
echo.
echo ERRO ao aplicar os arquivos. Tentando restaurar a versao anterior...
for %%f in (index.html leitor.js main.js preload.js package.json Abrir.bat) do (
  if exist "%BACKUP%\%%f" copy /y "%BACKUP%\%%f" "%%f" >nul
)
echo A restauracao foi executada. Confira os arquivos antes de abrir o app.
goto fim_erro

:erro
echo.
echo ERRO: nao foi possivel baixar todos os arquivos.
echo Nenhum arquivo existente foi substituido.
:fim_erro
if exist "%TMPD%" rmdir /s /q "%TMPD%"
echo.
pause
exit /b 1