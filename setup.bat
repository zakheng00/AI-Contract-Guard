@echo off
REM AI Contract Guard - Setup Script (Windows)
REM Automated setup for local development

setlocal enabledelayedexpansion

echo 🛡️  AI Contract Guard - Setup Script
echo =====================================
echo.

REM Check prerequisites
echo Checking prerequisites...

where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js 18+
    exit /b 1
)

where python >nul 2>nul
if errorlevel 1 (
    echo ❌ Python3 not found. Please install Python 3.11+
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
for /f "tokens=*" %%i in ('python --version') do set PYTHON_VER=%%i

echo ✓ Node.js %NODE_VER%
echo ✓ Python %PYTHON_VER%
echo.

REM Frontend Setup
echo 📦 Setting up Frontend...
cd frontend-react
call npm install
cd ..
echo ✓ Frontend dependencies installed
echo.

REM Backend Setup
echo 📦 Setting up Backend...
cd server-node
call npm install

echo Setting up database...
call npx prisma generate
call npx prisma migrate dev --name init --skip-seed

cd ..
echo ✓ Backend dependencies installed and database initialized
echo.

REM Python Setup
echo 📦 Setting up Python AI Engine...
cd ai-engine-python

python -m venv venv

echo Activating Python virtual environment...
call venv\Scripts\activate.bat

call pip install -r requirements.txt

call venv\Scripts\deactivate.bat
cd ..
echo ✓ Python environment set up
echo.

REM Create .env files
echo 📋 Creating .env files from examples...

if not exist "frontend-react\.env" (
    copy frontend-react\.env.example frontend-react\.env
    echo ✓ Created frontend-react\.env
)

if not exist "server-node\.env" (
    copy server-node\.env.example server-node\.env
    echo ✓ Created server-node\.env
)

if not exist "ai-engine-python\.env" (
    copy ai-engine-python\.env.example ai-engine-python\.env
    echo ✓ Created ai-engine-python\.env
)

echo.
echo ✅ Setup complete!
echo.
echo 🚀 To start development:
echo.
echo Terminal 1 - Frontend:
echo   cd frontend-react ^& npm run dev
echo.
echo Terminal 2 - Backend:
echo   cd server-node ^& npm run dev
echo.
echo Terminal 3 - AI Engine:
echo   cd ai-engine-python
echo   venv\Scripts\activate
echo   python main.py
echo.
echo 📍 Access the application:
echo   Frontend: http://localhost:5173
echo   API: http://localhost:3000
echo   AI Engine: http://localhost:8000/docs
echo.

pause
