# INSTALLATION_GUIDE.md

## System Requirements

- **Node.js**: 18.0.0 or higher
- **Python**: 3.11 or higher via
- **npm**: 9.0.0 or higher
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk**: 2GB free space
- **OS**: Windows, macOS, or Linux

## Installation Steps

### 1. Prerequisites Installation

#### macOS (using Homebrew)
```bash
brew install node python
brew install git
```

#### Windows (using Chocolatey)
```powershell
choco install nodejs python git
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install nodejs npm python3 git
```

### 2. Clone or Setup Repository

```bash
# If cloning from Git:
git clone https://github.com/yourusername/ai-contract-guard.git
cd ai-contract-guard

# Or navigate to existing directory
cd path/to/ai-contract-guard
```

### 3. Run Setup Script

#### macOS / Linux
```bash
chmod +x setup.sh
./setup.sh
```

#### Windows
```cmd
setup.bat
```

The setup script will:
✓ Check prerequisites
✓ Install frontend dependencies
✓ Install backend dependencies
✓ Initialize database
✓ Create Python virtual environment
✓ Create .env files from templates

### 4. Manual Setup (if needed)

#### Frontend
```bash
cd frontend-react
npm install
# Create .env file
cp .env.example .env
```

#### Backend
```bash
cd server-node
npm install
npx prisma generate
npx prisma migrate dev --name init
# Create .env file
cp .env.example .env
```

#### AI Engine
```bash
cd ai-engine-python
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
# Create .env file
cp .env.example .env
```

## Starting Development

### Quick Start (All Services)
```bash
# macOS/Linux
./start-dev.sh

# Windows
start-dev.bat
```

### Individual Services

**Terminal 1 - Frontend**
```bash
cd frontend-react
npm run dev
# Access at http://localhost:5173
```

**Terminal 2 - Backend**
```bash
cd server-node
npm run dev
# Server at http://localhost:3000
```

**Terminal 3 - AI Engine**
```bash
cd ai-engine-python
source venv/bin/activate  # or venv\Scripts\activate on Windows
python main.py
# API at http://localhost:8000
```

## Verification

### Check Frontend
- Navigate to http://localhost:5173
- You should see the AI Contract Guard interface

### Check API
```bash
curl http://localhost:3000/api/health
# Response: {"status":"ok","timestamp":"..."}
```

### Check AI Engine
```bash
curl http://localhost:8000/health
# Response: {"status":"ok","service":"contract-analyzer"}
```

## Troubleshooting

### Port Already in Use
```bash
# Find what's using the port (macOS/Linux)
lsof -i :3000
lsof -i :5173
lsof -i :8000

# Kill the process
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Python Module Not Found
```bash
cd ai-engine-python
source venv/bin/activate
pip install -r requirements.txt
```

### Database Issues
```bash
cd server-node
npx prisma migrate reset
npx prisma migrate dev --name init
```

### Node Modules Corrupted
```bash
# Any service directory
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

## Next Steps

1. Read [README.md](README.md) for architecture overview
2. Check [API documentation](API_DOCS.md)
3. Review [Dify integration guide](DIFY_SETUP.md)
4. Explore [database schema](DATABASE_MIGRATION.md)

## Support

- Check logs in respective terminal windows
- Review error messages carefully
- Check GitHub Issues for similar problems
