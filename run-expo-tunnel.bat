@echo off
title Ekklesia Church App - Expo Go (Tunnel Mode)
color 0B
echo ========================================================
echo   EKKLESIA MOBILE APP - EXPO GO (TUNNEL MODE)
echo ========================================================
echo Connecting via Expo Cloud Tunnel...
echo Works on ANY network (Wi-Fi, Mobile Hotspot, 4G/5G).
echo Bypasses Windows Firewall and Wi-Fi router restrictions!
echo ========================================================
echo.

cd /d C:\wamp\www\church
npx expo start --go --tunnel
pause
