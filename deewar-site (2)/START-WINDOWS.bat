@echo off
cd /d "%~dp0"
set /p ADMIN_PASSWORD=Choose admin password (min 8 chars): 
set /p ANTHROPIC_API_KEY=Anthropic API key for AI designer (press Enter to skip): 
set PORT=3000
node server/server.bundle.js
pause
