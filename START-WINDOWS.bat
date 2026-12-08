@echo off
cd /d "%~dp0"
start "ResiFlow server" cmd /k node serve.mjs
 timeout /t 2 /nobreak >nul
start "" http://localhost:8765
