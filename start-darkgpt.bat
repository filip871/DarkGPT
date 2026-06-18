@echo off
cd /d "%~dp0"
if not exist node_modules (
    echo Instaluj?? zale??no??ci...
    call npm install
)
start "" npm run start
exit
