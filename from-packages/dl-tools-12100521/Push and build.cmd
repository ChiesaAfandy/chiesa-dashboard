@echo off
rem One double-click: lands any waiting delivery, pushes, installs only if needed, builds, opens the installer folder.
rem The steps live in tools\push-and-build.cjs, so this file never changes while it runs.
title Chiesa Dashboard - push and build
cd /d "%~dp0"
node tools\push-and-build.cjs
pause
