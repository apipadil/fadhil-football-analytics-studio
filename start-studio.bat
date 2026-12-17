@echo off
cd /d "%~dp0"
if not exist "dist\index.html" (
    echo [+] Building production bundle...
    call npm run build
)
start "" http://127.0.0.1:5174/
node scripts\studio-server.mjs
pause
