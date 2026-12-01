@echo off
setlocal
set "NODE_OPTIONS="
set "NODE_PATH="
"%~dp0.cache\runtimes\windows-x64\node\node.exe" "%~dp0scripts\shell-update-cli.mjs"
set "RESULT=%ERRORLEVEL%"
echo.
pause
exit /b %RESULT%
