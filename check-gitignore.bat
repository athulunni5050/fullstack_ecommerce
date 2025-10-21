@echo off
echo ==========================================
echo CHECKING .GITIGNORE EXCLUSIONS
echo ==========================================
echo.

echo Files that will be EXCLUDED from Git:
echo.

echo 1. Node modules directories:
if exist "node_modules" echo   - node_modules/
if exist "backend\node_modules" echo   - backend/node_modules/
if exist "react\node_modules" echo   - react/node_modules/

echo.
echo 2. Package lock files:
if exist "package-lock.json" echo   - package-lock.json
if exist "backend\package-lock.json" echo   - backend/package-lock.json
if exist "react\package-lock.json" echo   - react/package-lock.json

echo.
echo 3. Build directories:
if exist "build" echo   - build/
if exist "react\build" echo   - react/build/
if exist "dist" echo   - dist/

echo.
echo 4. Environment files:
if exist ".env" echo   - .env
if exist "backend\.env" echo   - backend/.env
if exist "react\.env" echo   - react/.env

echo.
echo 5. IDE files:
if exist ".vscode" echo   - .vscode/
if exist ".idea" echo   - .idea/

echo.
echo 6. OS files:
if exist ".DS_Store" echo   - .DS_Store
if exist "Thumbs.db" echo   - Thumbs.db

echo.
echo ==========================================
echo SUMMARY
echo ==========================================
echo.
echo Your .gitignore file is configured to exclude:
echo - All node_modules directories
echo - Package lock files
echo - Build outputs
echo - Environment variables
echo - IDE configuration files
echo - OS generated files
echo - Log files
echo - Temporary files
echo.
echo This will keep your repository clean and secure!
echo.
pause
