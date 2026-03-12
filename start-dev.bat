@echo off
REM Start all services for development (Windows)

setlocal enabledelayedexpansion

echo 🛡️  AI Contract Guard - Starting Development Stack
echo ==================================================
echo.

REM Create logs directory if not exists
if not exist "logs" mkdir logs

REM Start Frontend
echo Starting Frontend (React)...
start "AI Contract Guard - Frontend" cmd /k "cd frontend-react && npm run dev"
timeout /t 2 >nul
echo ✓ Frontend started

REM Start Backend
echo Starting Backend (Node.js + Express)...
start "AI Contract Guard - Backend" cmd /k "cd server-node && npm run dev"
timeout /t 2 >nul
echo ✓ Backend started

REM Start AI Engine
echo Starting AI Engine (Python + FastAPI)...
start "AI Contract Guard - AI Engine" cmd /k "cd ai-engine-python && venv\Scripts\activate && python main.py"
timeout /t 2 >nul
echo ✓ AI Engine started

echo.
echo ✅ All services started!
echo.
echo 📍 Access points:
echo   Frontend: http://localhost:5173
echo   API: http://localhost:3000
echo   AI Engine: http://localhost:8000/docs
echo.
echo Each service has its own terminal window.
echo Close terminal windows to stop services.
echo.
pause
