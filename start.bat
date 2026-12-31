@echo off
title Mockup Studio - Local Social Chat Maker
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    if exist "MockupStudio.html" (
        echo Node.js is not installed. Opening standalone MockupStudio.html directly...
        start "" "%~dp0MockupStudio.html"
        exit /b 0
    ) else (
        echo Node.js is not installed! Please install Node.js from https://nodejs.org/ and try again.
        pause
        exit /b 1
    )
)

if not exist "node_modules" (
    echo First-time setup: installing dependencies...
    call npm install
    if errorlevel 1 (
        echo.
        echo npm install failed. Opening standalone MockupStudio.html instead...
        if exist "MockupStudio.html" (
            start "" "%~dp0MockupStudio.html"
            exit /b 0
        )
        pause
        exit /b 1
    )
)

echo Starting Mockup Studio on http://localhost:5173 ...
call npx vite --open
if errorlevel 1 (
    echo.
    echo Server stopped with an error.
    pause
)
