@echo off
title Ekklesia Church App - Expo Go
color 0A
echo ========================================================
echo   EKKLESIA MOBILE APP - EXPO GO LAUNCHER
echo ========================================================
echo Current PC LAN IP: 192.168.0.101
echo Metro Port: 8081
echo Backend API: http://192.168.0.101/church_project/api
echo.
echo Scanning with Expo Go on your iPhone:
echo   1. Make sure iPhone is on the same Wi-Fi
echo   2. Scan the QR code shown below with your iPhone Camera
echo      or enter: exp://192.168.0.101:8081
echo ========================================================
echo.

cd /d C:\wamp\www\church
npx expo start --go --host lan --port 8081
pause
