@echo off
title Ekklesia Church App (PC Web)
echo ===================================================
echo Starting Ekklesia Church Mobile App on your PC...
echo Connected to WAMP MySQL Database: church_db
echo ===================================================
cd /d C:\wamp\www\church
timeout /t 2 /nobreak >nul
start http://localhost:8081
npx expo start --web
pause
