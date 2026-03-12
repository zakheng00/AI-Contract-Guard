# QUICK_REFERENCE.md

## 🚀 Quick Start Commands

### Windows
```batch
:: Setup
setup.bat

:: Start all services
start-dev.bat

:: Individual services
cd frontend-react && npm run dev
cd server-node && npm run dev
cd ai-engine-python && venv\Scripts\activate && python main.py
```

### macOS/Linux
```bash
# Setup
chmod +x setup.sh
./setup.sh

# Start all services
chmod +x start-dev.sh
./start-dev.sh

# Individual services
cd frontend-react && npm run dev
cd server-node && npm run dev
cd ai-engine-python && source venv/bin/activate && python main.py
```

---

## 📍 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:5173 | Contract upload & analysis UI |
| API | http://localhost:3000/api | REST API endpoints |
| AI Engine | http://localhost:8000 | FastAPI documentation |
| API Docs | http://localhost:8000/docs | Swagger API docs |
| Database | http://localhost:5555 | Prisma Studio (optional) |

---

## 📁 Project Structure at a Glance

```
ai-contract-guard/
├── frontend-react/          # React UI (Port 5173)
├── server-node/             # Express API (Port 3000)
├── ai-engine-python/        # Python AI (Port 8000)
├── dify-config/             # Dify workflows
├── docker-compose.yml       # One-click Docker setup
├── README.md                # Main documentation
├── INSTALLATION_GUIDE.md    # Setup instructions
├── API_DOCS.md              # API reference
├── DATABASE_MIGRATION.md    # Database info
├── DIFY_SETUP.md           # Dify integration
├── CONTRIBUTING.md          # Contribution guidelines
└── CHANGELOG.md             # Version history
```

---

## 🔧 Common Tasks

### View Database
```bash
cd server-node
npx prisma studio
# Opens: http://localhost:5555
```

### Reset Database
```bash
cd server-node
npx prisma migrate reset
```

### Create Database Migration
```bash
cd server-node
npx prisma migrate dev --name your_migration_name
```

### Install Dependencies
```bash
# Frontend
cd frontend-react && npm install

# Backend
cd server-node && npm install

# Python
cd ai-engine-python && pip install -r requirements.txt
```

### Run Tests
```bash
# Frontend
npm test

# Backend
npm test

# Python
pytest
```

### Build for Production
```bash
# Frontend
npm run build

# Backend
npm run build  # or just npm start

# Python
# No build needed, run as is
```

---

## 🐛 Troubleshooting Quick Ref

| Problem | Solution |
|---------|----------|
| Port 3000 in use | `kill -9 $(lsof -t -i :3000)` or use different port |
| Port 5173 in use | `kill -9 $(lsof -t -i :5173)` or use different port |
| Port 8000 in use | `kill -9 $(lsof -t -i :8000)` or use different port |
| Database locked | `npx prisma migrate reset` |
| Python deps issue | `pip install -r requirements.txt --force-reinstall` |
| npm install fails | `rm package-lock.json && npm install` |
| Venv not activating | `python -m venv venv` then activate |

---

## 📊 Risk Levels

| Level | Points | Color | Example |
|-------|--------|-------|---------|
| **Pass** | 0 | 🟢 Green | Clear payment terms |
| **Warning** | 50 | 🟡 Yellow | Vague penalties |
| **Risk** | 100 | 🔴 Red | Missing confidentiality |

**Score = (Risks × 100 + Warnings × 50) / Total Items**

---

## 🔐 Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000/api
VITE_PDF_WORKER_SRC=https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js
```

### Backend (.env)
```
NODE_ENV=development
PORT=3000
DATABASE_URL=file:./dev.db
PYTHON_AI_URL=http://localhost:8000
DIFY_API_URL=https://api.dify.ai/v1
DIFY_API_KEY=your_key_here
```

### Python (.env)
```
PYTHON_ENV=development
PYTHON_HOST=0.0.0.0
PYTHON_PORT=8000
```

---

## 🧠 Key Files for Different Tasks

| Task | File |
|------|------|
| Add API endpoint | `server-node/src/routes/contractRoutes.js` |
| Modify database schema | `server-node/prisma/schema.prisma` |
| Update UI component | `frontend-react/src/components/` |
| Add analysis logic | `ai-engine-python/processors/clause_analyzer.py` |
| Configure Dify | `dify-config/legal_workflow.json` |
| Docker setup | `docker-compose.yml` |

---

## 📚 Documentation Quick Links

- [Full README](README.md) - Overview & architecture
- [Installation](INSTALLATION_GUIDE.md) - Setup guide
- [API Reference](API_DOCS.md) - Endpoint documentation
- [Database](DATABASE_MIGRATION.md) - Schema & migrations
- [Dify Integration](DIFY_SETUP.md) - Advanced AI setup
- [Contributing](CONTRIBUTING.md) - Developer guidelines
- [Changelog](CHANGELOG.md) - Version history

---

## 🆘 Emergency Contacts

- **Bug Reports**: GitHub Issues
- **Questions**: GitHub Discussions
- **Email**: contact@contractguard.ai
- **Community**: Discord server

---

## ⚡ Performance Tips

1. **Frontend**: Use production build (`npm run build`)
2. **Backend**: Add database indexes for frequently queried fields
3. **Python**: Cache document processing results
4. **General**: Use Docker for consistent performance across systems

---

## 🔄 Update Dependencies

```bash
# Frontend
npm install -g npm
npm update

# Backend
npm update

# Python
pip install -U -r requirements.txt
```

---

## 🎯 Next Steps After Setup

1. ✅ Run setup script
2. ✅ Start all three services
3. ✅ Test upload at http://localhost:5173
4. ✅ Check API health: http://localhost:3000/api/health
5. ✅ Review Dify integration guide
6. ✅ Explore API documentation
7. ✅ Read contributing guidelines

---

**Last Updated**: 2024-01-15  
**Status**: ✅ Ready for Development
