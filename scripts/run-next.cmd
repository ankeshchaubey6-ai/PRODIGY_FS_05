@echo off
setlocal

for %%I in ("%~dp0..") do set "ROOT=%%~fI"
set "USERPROFILE=%ROOT%"
set "HOME=%ROOT%"
set "HOMEDRIVE=C:"
set "HOMEPATH=\Projects\SMP"
set "APPDATA=%ROOT%\.appdata"
set "LOCALAPPDATA=%ROOT%\.localappdata"
set "NEXT_TELEMETRY_DISABLED=1"

if not exist "%APPDATA%" mkdir "%APPDATA%"
if not exist "%LOCALAPPDATA%" mkdir "%LOCALAPPDATA%"

"C:\nvm4w\nodejs\node.exe" "%ROOT%\node_modules\next\dist\bin\next" %*
