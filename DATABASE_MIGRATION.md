"""
Database Migration Guide
Prisma ORM Setup for AI Contract Guard
"""

# Initial Setup (Already done in setup script)
```bash
cd server-node
npx prisma migrate dev --name init
```

# Define Schema (schema.prisma)
The schema is already defined with:
- Contract table: stores uploaded contracts
- AuditResult table: stores analysis results
- ContractVersion table: stores version history

# Generate Prisma Client
```bash
npx prisma generate
```

# View Database
```bash
npx prisma studio
```
Opens browser at http://localhost:5555

# Add New Migration
After modifying schema.prisma:
```bash
npx prisma migrate dev --name <migration_name>
```

# Push Schema Without Migration (Dev only)
```bash
npx prisma db push
```

# Reset Database (Local only)
WARNING: This deletes all data
```bash
npx prisma migrate reset
```

# Production Deployment
```bash
npx prisma migrate deploy
```

## Schema Reference

### Contract
- `id`: Unique identifier
- `filename`: Original file name
- `filePath`: Server storage path
- `uploader`: User who uploaded
- `fileType`: "pdf" or "docx"
- `fileSize`: Bytes
- `uploadedAt`: ISO timestamp
- `updatedAt`: Last modified timestamp

### AuditResult
- `id`: Unique identifier
- `contractId`: Foreign key to Contract
- `risks`: JSON array of risk findings
- `summary`: Analysis summary text
- `riskScore`: 0-100 score
- `analyzedAt`: Analysis timestamp
- `createdAt`: Record creation timestamp

### ContractVersion
- `id`: Unique identifier
- `contractId`: Foreign key to Contract
- `versionNumber`: Sequential version
- `filePath`: Storage path for this version
- `changes`: JSON description of changes
- `createdAt`: Version creation timestamp

## Querying Examples

```js
// Get contract with audit results
const contract = await prisma.contract.findUnique({
  where: { id: contractId },
  include: { auditResults: true, versionHistory: true }
});

// Get latest analysis
const latest = await prisma.auditResult.findFirst({
  where: { contractId },
  orderBy: { analyzedAt: 'desc' }
});

// Compare two versions
const versions = await prisma.contractVersion.findMany({
  where: { contractId },
  orderBy: { versionNumber: 'asc' }
});
```
