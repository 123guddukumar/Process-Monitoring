@echo off
pyinstaller --onefile src/agent.py --name ProcessAgent.exe
echo Build complete. The EXE is in the dist folder.
pause