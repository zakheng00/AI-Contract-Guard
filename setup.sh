#!/bin/bash
# AI Contract Guard - Setup Script
# Automated setup for local development

set -e

echo "🛡️  AI Contract Guard - Setup Script"
echo "===================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python 3.11+"
    exit 1
fi

echo "✓ Node.js $(node --version)"
echo "✓ Python $(python3 --version)"
echo ""

# Frontend Setup
echo "📦 Setting up Frontend..."
cd frontend-react
npm install
cd ..
echo "✓ Frontend dependencies installed"
echo ""

# Backend Setup
echo "📦 Setting up Backend..."
cd server-node
npm install

# Initialize database
echo "Setting up database..."
npx prisma generate
npx prisma migrate dev --name init --skip-seed

cd ..
echo "✓ Backend dependencies installed and database initialized"
echo ""

# Python Setup
echo "📦 Setting up Python AI Engine..."
cd ai-engine-python

# Create virtual environment
python3 -m venv venv

# Activate venv (platform-specific)
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi

# Install dependencies
pip install -r requirements.txt

deactivate
cd ..
echo "✓ Python environment set up"
echo ""

# Create .env files from examples
echo "📋 Creating .env files from examples..."

if [ ! -f "frontend-react/.env" ]; then
    cp frontend-react/.env.example frontend-react/.env
    echo "✓ Created frontend-react/.env"
fi

if [ ! -f "server-node/.env" ]; then
    cp server-node/.env.example server-node/.env
    echo "✓ Created server-node/.env"
fi

if [ ! -f "ai-engine-python/.env" ]; then
    cp ai-engine-python/.env.example ai-engine-python/.env
    echo "✓ Created ai-engine-python/.env"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 To start development:"
echo ""
echo "Terminal 1 - Frontend:"
echo "  cd frontend-react && npm run dev"
echo ""
echo "Terminal 2 - Backend:"
echo "  cd server-node && npm run dev"
echo ""
echo "Terminal 3 - AI Engine:"
echo "  cd ai-engine-python"
echo "  source venv/bin/activate  # Windows: venv\\Scripts\\activate"
echo "  python main.py"
echo ""
echo "📍 Access the application:"
echo "  Frontend: http://localhost:5173"
echo "  API: http://localhost:3000"
echo "  AI Engine: http://localhost:8000/docs"
echo ""
