@echo off
title Mockup Studio - Local Social Chat Maker
cd /d "%~dp0"
echo Starting Mockup Studio on http://localhost:5173 ...
start "" http://localhost:5173
npm run dev
