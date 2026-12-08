@echo off
echo ========================================
echo Green A-Eye - Iniciando Aplicacion (Gemini API)
echo ========================================
echo.

REM Verificar Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js no esta instalado
    pause
    exit /b 1
)

if not exist ".env.local" (
    echo AVISO: No se encontro .env.local
    echo Crea .env.local a partir de .env.local.example y configura GEMINI_API_KEY.
    echo.
)

echo Iniciando Next.js en http://localhost:3000 ...
npm run dev
