# AI Contract Guard 🛡️

**Intelligent AI-Powered Contract Analysis Platform**

A sophisticated multi-tier system for automated contract review, risk analysis, and compliance validation using AI and LLMs.

## 📋 Features

- ✅ **PDF & DOCX Support**: Upload contracts in multiple formats
- ✅ **AI-Powered Analysis**: Automated clause extraction and risk detection
- ✅ **Interactive UI**: Dual-panel interface with PDF preview and risk panel
- ✅ **Version Comparison**: Track changes and risk evolution across iterations
- ✅ **Export Reports**: Generate PDF/Excel compliance reports
- ✅ **Dify Integration**: Advanced workflow orchestration (optional)
- ✅ **RESTful API**: Complete backend API for integration

### Dify-First Analysis Flow (Current)

When Dify credentials are configured, analysis runs with this sequence:

1. Backend extracts full contract text via Python API (`POST /extract-text`)
2. Backend calls Dify Workflow API (`POST /workflows/run`) with:
  - `inputs.contract` = full contract text string
  - `response_mode` = `blocking`
3. Dify returns structured JSON (candidate_name, skills, score, analysis, feedback)
4. Backend normalizes Dify output into frontend fields:
  - `risks[]`
  - `summary`
  - `riskScore` (0-100)
5. If Dify fails or output is invalid, system falls back to local Python analyzer output

## 🏗️ Architecture

```
AI Contract Guard (3-Tier)
│
├─ Frontend (React + Tailwind)
│  ├─ Components: ContractViewer, RiskPanel, UploadZone
│  ├─ Hooks: useContract (API integration)
│  └─ Utils: PDF highlighting & navigation
│
├─ Backend (Node.js + Express + Prisma)
│  ├─ Controllers: Contract management
│  ├─ Services: Python AI integration
│  ├─ Routes: RESTful endpoints
│  └─ Database: SQLite/PostgreSQL with Prisma ORM
│
└─ AI Engine (Python + FastAPI)
   ├─ Document Processing: Docling + PyPDF2
   ├─ Clause Extraction: NLP-based parsing
   ├─ Risk Analysis: Pattern matching + AI
   └─ Dify Integration: Advanced LLM workflows
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Docker & Docker Compose (optional, for containerized deployment)

### Setup (Local Development)

#### 1. **Frontend Setup**
```bash
cd frontend-react
npm install
npm run dev
# Opens: http://localhost:5173
```

#### 2. **Backend Setup**
```bash
cd server-node
npm install

# Setup database
npx prisma migrate dev --name init
npx prisma generate

# Start development server
npm run dev
# Server runs on: http://localhost:3000
```

#### 3. **Python AI Engine Setup**
```bash
cd ai-engine-python
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python main.py
# API runs on: http://localhost:8000
```

### Docker Deployment (One-Click)
```bash
docker-compose up --build

# Services will be available at:
# Frontend: http://localhost:5173
# API: http://localhost:3000
# AI Engine: http://localhost:8000
```

## 📚 Five-Phase Development Roadmap

### Phase 1: Dify Workflow Design (AI Brain) ✅
- **Status**: Workflow template created
- **Location**: `dify-config/legal_workflow.json`
- **Components**:
  - Knowledge base with contract templates and compliance standards
  - Clause extraction workflow node
  - RAG-based comparison against standards
  - Risk scoring and recommendations

**Next Steps**:
1. Import `legal_workflow.json` to Dify platform
2. Create knowledge base with standard contract templates
3. Configure Dify API credentials in `.env`

### Phase 2: Python Parsing Service (ETL Layer) ✅
- **Status**: Document processor implemented
- **Location**: `ai-engine-python/processors/document_processor.py`
- **Features**:
  - PDF parsing (Docling + PyPDF2 fallback)
  - DOCX extraction with table support
  - Clause detection and segmentation
  - Metadata preservation

**API Endpoints**:
```bash
POST /analyze
  Input: { file_path: string, file_type: "pdf"|"docx" }
  Output: { risks: Array, summary: string, riskScore: int }

POST /extract-text
  Input: { file_path: string, file_type: "pdf"|"docx" }
  Output: { filename: string, file_type: string, content: string }

POST /analyze-upload
  Input: FormData with multipart file
  Output: Analysis result JSON
```

### Phase 3: Node.js Business Logic (Logic Layer) ✅
- **Status**: Express API implemented
- **Database**: Prisma ORM with SQLite/PostgreSQL support
- **Features**:
  - File upload management
  - Analysis result persistence
  - Contract version history
  - Version comparison (in progress)

**Key Tables**:
```
Contracts
├─ id, filename, filePath, uploader, fileType, fileSize
├─ uploadedAt, updatedAt
└─ Relations: AuditResults, ContractVersion

AuditResult
├─ contractId, risks (JSON), summary, riskScore
├─ analyzedAt
└─ FK: Contract

ContractVersion
├─ contractId, versionNumber, filePath, changes (JSON)
└─ createdAt
```

**API Endpoints**:
```bash
# Upload & Analyze
POST   /api/contracts/upload          # Upload new contract
POST   /api/contracts/:id/analyze     # Trigger AI analysis
GET    /api/contracts/:id/analysis    # Get latest analysis
GET    /api/contracts/history         # Get upload history

# Export
GET    /api/contracts/:id/export?format=pdf|excel|json
```

### Phase 4: React UI (Interface Layer) ✅
- **Status**: Fully functional dual-panel interface
- **Layout**:
  - **Left Panel**: PDF Viewer with page navigation
  - **Right Panel**: Risk Analysis Report with interactive findings
  - **Header**: Contract upload with drag-and-drop support

**Key Components**:
```
ContractViewer.jsx
├─ PDF display with page navigation
├─ Highlighting support for risks
└─ Responsive page thumbnails

RiskPanel.jsx
├─ Risk list with color-coded severity
├─ Click-to-scroll PDF navigation
├─ Summary statistics (Pass/Warning/Risk)
└─ Enhanced details with suggestions

UploadZone.jsx
├─ Drag-and-drop upload
├─ File type validation
└─ Progress indication
```

**Styling**: Tailwind CSS with professional enterprise color scheme (slate + blue gradients)

### Phase 5: Polish & Demo (Final) 🚧
- [ ] Export functionality (PDF/Excel reports)
- [ ] Version comparison visualization
- [ ] Enhanced PDF highlighting (SVG annotations)
- [ ] Analytics dashboard
- [ ] User authentication
- [ ] README GIF demo

## 🔗 API Reference

### Contract Upload & Analysis
```bash
# Upload contract
curl -X POST http://localhost:3000/api/contracts/upload \
  -F "file=@contract.pdf" \
  -F "uploader=john@example.com"

# Response
{
  "message": "Contract uploaded successfully",
  "id": "cln123abc...",
  "filename": "contract.pdf",
  "uploadedAt": "2024-01-15T10:30:00Z"
}
```

```bash
# Analyze contract
curl -X POST http://localhost:3000/api/contracts/cln123abc.../analyze

# Response
{
  "contractId": "cln123abc...",
  "risks": [
    {
      "clause_name": "Confidentiality",
      "status": "Risk",
      "reason": "Missing confidentiality clause",
      "suggestion": "Add comprehensive confidentiality clause with 3-5 year duration",
      "location": { "page": 1, "x": 100, "y": 200, "width": 300, "height": 50 }
    },
    ...
  ],
  "summary": "Analysis complete. 2 passed, 2 warnings, 1 critical risk.",
  "riskScore": 62,
  "analyzedAt": "2024-01-15T10:35:00Z"
}
```

### Analytics & History
```bash
# Get contract history
curl http://localhost:3000/api/contracts/history

# Response
[
  {
    "id": "cln123abc...",
    "filename": "contract.pdf",
    "fileType": "pdf",
    "uploadedAt": "2024-01-15T10:30:00Z",
    "latestAnalysis": { ... }
  },
  ...
]
```

## 🎯 Clauses Analyzed

The system automatically reviews:
- ✓ **Payment Terms**: Amount, due date, payment method
- ✓ **Confidentiality**: Duration, scope, exceptions
- ✓ **Termination**: Notice period, conditions, consequences
- ✓ **Intellectual Property**: Ownership, derivative works
- ✓ **Warranty**: Disclaimers, guarantees, limitations
- ✓ **Liability**: Caps, exclusions, indemnification
- ✓ **Governing Law**: Jurisdiction, dispute resolution
- ✓ **Penalty Clause**: Liquidated damages percentage

## 🗂️ Project Structure

```
ai-contract-guard/
├── frontend-react/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── hooks/          # Custom hooks (useContract)
│   │   ├── utils/          # PDF highlighting logic
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
│
├── server-node/
│   ├── src/
│   │   ├── controllers/    # API request handlers
│   │   ├── services/       # Python integration
│   │   ├── middleware/     # File upload middleware
│   │   ├── routes/         # API route definitions
│   │   └── server.js       # Express app
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
│
├── ai-engine-python/
│   ├── processors/
│   │   ├── document_processor.py   # PDF/DOCX parsing
│   │   └── clause_analyzer.py      # Risk detection
│   ├── main.py             # FastAPI application
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── dify-config/
│   └── legal_workflow.json # Dify workflow definition
│
├── docker-compose.yml      # One-click deployment
└── README.md              # This file
```

## 📊 Risk Scoring

Risks are classified and scored:

| Status | Score Impact | Examples |
|--------|-------------|----------|
| **Pass** ✅ | 0 points | Clear payment terms, defined IP rights |
| **Warning** ⚠️ | 50 points | Vague penalty clause, incomplete warranties |
| **Risk** 🔴 | 100 points | Missing confidentiality, no termination clause |

**Overall Score** = (Risk×100 + Warning×50) / Total Clauses

Example: 1 Risk + 2 Warnings + 2 Pass
- Score = (1×100 + 2×50) / 5 = **60** (Medium Risk)

## 🔒 Security Considerations

- [ ] Add input validation for file uploads (ClamAV integration for malware scanning)
- [ ] Implement JWT authentication for API endpoints
- [ ] Add rate limiting to prevent abuse
- [ ] Encrypt sensitive file data at rest
- [ ] HTTPS enforcement in production
- [ ] GDPR compliance for contract storage

## 🐛 Troubleshooting

### Python Service Connection Error
```
Error: AI analyzer error: Cannot connect to http://localhost:8000
```
**Solution**: Ensure Python FastAPI service is running
```bash
cd ai-engine-python
python main.py
```

### Database Migration Failed
```bash
cd server-node
npx prisma migrate reset  # Reset database
npx prisma migrate dev    # Re-run migrations
```

### PDF Content Not Extracting
- Check file is not encrypted/password-protected
- DOCX is supported but PDF preview panel only renders PDF files
- PyPDF2 fallback is used automatically when advanced extraction is unavailable

## 📝 Configuration

### Environment Variables

**Frontend** (`.env`):
```
VITE_API_URL=http://localhost:3000/api
VITE_PDF_WORKER_SRC=https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js
```

**Backend** (`.env`):
```
NODE_ENV=development
PORT=3000
DATABASE_URL=file:./dev.db  # or postgresql://user:pass@localhost/dbname
PYTHON_AI_URL=http://localhost:8000
DIFY_API_URL=https://api.dify.ai/v1
DIFY_API_KEY=your_dify_api_key_here
```

**AI Engine** (`.env`):
```
PYTHON_ENV=development
PYTHON_HOST=0.0.0.0
PYTHON_PORT=8000
```

## 🔌 Dify Workflow Contract

Your Dify workflow should define one input variable:

- name: `contract`
- type: `string`
- value: full contract text extracted by backend

Expected Dify output (JSON only):

```json
{
  "candidate_name": "Party A or Contract Title",
  "skills": ["Confidentiality", "Liability", "Termination"],
  "score": 8.5,
  "analysis": "High-level compliance summary.",
  "feedback": [
    "Missing force majeure clause.",
    "Add indemnification language.",
    "Clarify termination notice period."
  ]
}
```

The backend maps this into UI fields:

- `skills` -> baseline clause items in `risks`
- `feedback` -> warning items in `risks`
- `analysis` -> `summary`
- `score` (1-10) -> `riskScore` (0-100)

## 🚀 Production Deployment

### Using Azure (Recommended)
```bash
# Deploy with Azure App Service
az login
az deployment group create \
  --name contract-guard-deploy \
  --resource-group rg-contract-guard \
  --template-file infrastructure/main.bicep
```

### Using Docker (Any Cloud)
```bash
# Build images
docker-compose build

# Push to registry
docker tag ai-contract-guard-frontend:latest myregistry/frontend:latest
docker push myregistry/frontend:latest

# Deploy with docker stack or Kubernetes
docker stack deploy -c docker-compose.yml contract-guard
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## ⚠️ Disclaimer

**Legal Disclaimer**: This AI system is a tool for *assisting* legal professionals and business analysts. It is **not** a substitute for professional legal advice. Always have contracts reviewed by qualified legal counsel before signing. The system's risk assessments are automated recommendations and should not be relied upon exclusively.

## 📞 Support & Contact

- **Issues**: GitHub Issues
- **Questions**: GitHub Discussions
- **Email**: contact@contractguard.ai

---

**Built with ❤️ for modern contract management**
