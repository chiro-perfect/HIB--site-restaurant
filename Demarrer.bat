@echo off
setlocal
cd /d "%~dp0"
echo HIB sera disponible sur http://127.0.0.1:3000
echo Fermez le serveur avec Ctrl+C.
if exist runtime\node.exe (
  runtime\node.exe server.js
) else (
  node server.js
)
if errorlevel 1 pause