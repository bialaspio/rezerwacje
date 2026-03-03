@echo off
TITLE Uruchamianie Projektu

:: Uruchomienie Frontendu w nowym oknie
start "Frontend - npm run dev" cmd /k "npm run dev"

:: Uruchomienie Backend/Serwera w nowym oknie
start "Backend - npm run server" cmd /k "npm run server"

echo Procesy zostaly uruchomione w oddzielnych oknach.
pause