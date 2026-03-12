#!/bin/bash
# Start all services for development

echo "🛡️  AI Contract Guard - Starting Development Stack"
echo "==================================================="
echo ""

# Function to handle cleanup
cleanup() {
    echo ""
    echo "Shutting down services..."
    kill $FRONTEND_PID $BACKEND_PID $AI_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start Frontend
echo "Starting Frontend (React)..."
cd frontend-react
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
echo "✓ Frontend started (PID: $FRONTEND_PID)"

# Start Backend
echo "Starting Backend (Node.js + Express)..."
cd server-node
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..
echo "✓ Backend started (PID: $BACKEND_PID)"

# Start AI Engine
echo "Starting AI Engine (Python + FastAPI)..."
cd ai-engine-python
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
python main.py > ../logs/ai-engine.log 2>&1 &
AI_PID=$!
cd ..
echo "✓ AI Engine started (PID: $AI_PID)"

echo ""
echo "✅ All services started!"
echo ""
echo "📍 Access points:"
echo "  Frontend: http://localhost:5173"
echo "  API: http://localhost:3000"
echo "  AI Engine: http://localhost:8000/docs"
echo ""
echo "📋 Logs available at:"
echo "  logs/frontend.log"
echo "  logs/backend.log"
echo "  logs/ai-engine.log"
echo ""
echo "Press Ctrl+C to stop all services..."
echo ""

# Keep script running
wait
