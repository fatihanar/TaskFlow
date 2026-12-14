@echo off
cd /d "%~dp0"
if not exist node_modules\express (npm.cmd ci || exit /b 1)
npm.cmd start
