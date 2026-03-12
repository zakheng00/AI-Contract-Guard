# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently no authentication required (add in production).

## Endpoints

### Upload Contract
**POST** `/contracts/upload`

Upload a new contract file for analysis.

**Request:**
```bash
curl -X POST http://localhost:3000/api/contracts/upload \
  -F "file=@contract.pdf" \
  -F "uploader=john@example.com"
```

**Parameters:**
- `file` (required): PDF or DOCX file
- `uploader` (optional): User identifier

**Response:**
```json
{
  "message": "Contract uploaded successfully",
  "id": "cln123abc456...",
  "filename": "contract.pdf",
  "uploadedAt": "2024-01-15T10:30:00Z"
}
```

**Status Codes:**
- `201`: Contract uploaded successfully
- `400`: No file provided or invalid file type
- `500`: Server error

---

### Analyze Contract
**POST** `/contracts/:id/analyze`

Trigger AI analysis on an uploaded contract.

**Request:**
```bash
curl -X POST http://localhost:3000/api/contracts/cln123abc.../analyze
```

**Response:**
```json
{
  "contractId": "cln123abc...",
  "risks": [
    {
      "clause_name": "Confidentiality",
      "status": "Risk",
      "reason": "Missing confidentiality clause",
      "suggestion": "Add comprehensive confidentiality clause with 3-5 year duration",
      "location": {
        "page": 1,
        "x": 100,
        "y": 200,
        "width": 300,
        "height": 50
      }
    },
    {
      "clause_name": "Payment Terms",
      "status": "Pass",
      "reason": "Payment terms are clearly defined",
      "suggestion": null,
      "location": null
    }
  ],
  "summary": "Analysis complete. 2 items passed compliance checks, 1 critical risk found.",
  "riskScore": 62,
  "analyzedAt": "2024-01-15T10:35:00Z"
}
```

**Status Codes:**
- `200`: Analysis successful
- `404`: Contract not found
- `500`: Analysis error

---

### Get Analysis Results
**GET** `/contracts/:id/analysis`

Retrieve the latest analysis for a contract.

**Request:**
```bash
curl http://localhost:3000/api/contracts/cln123abc.../analysis
```

**Response:**
Same as analyze endpoint response.

**Status Codes:**
- `200`: Analysis found
- `404`: No analysis for this contract
- `500`: Server error

---

### Get Contract History
**GET** `/contracts/history`

Retrieve upload history with latest analysis.

**Request:**
```bash
curl http://localhost:3000/api/contracts/history
```

**Response:**
```json
[
  {
    "id": "cln123abc...",
    "filename": "contract-v1.pdf",
    "fileType": "pdf",
    "uploadedAt": "2024-01-15T10:30:00Z",
    "latestAnalysis": {
      "risks": [...],
      "summary": "...",
      "riskScore": 62,
      "analyzedAt": "2024-01-15T10:35:00Z"
    }
  },
  {
    "id": "cln789xyz...",
    "filename": "contract-v2.docx",
    "fileType": "docx",
    "uploadedAt": "2024-01-14T14:20:00Z",
    "latestAnalysis": null
  }
]
```

**Query Parameters:**
- `limit` (optional): Number of records to return (default: 50)
- `skip` (optional): Offset for pagination (default: 0)

**Status Codes:**
- `200`: History retrieved
- `500`: Server error

---

### Export Report
**GET** `/contracts/:id/export`

Export analysis report in PDF, Excel, or JSON format.

**Request:**
```bash
# JSON
curl http://localhost:3000/api/contracts/cln123abc.../export?format=json

# PDF
curl http://localhost:3000/api/contracts/cln123abc.../export?format=pdf \
  -o report.pdf

# Excel
curl http://localhost:3000/api/contracts/cln123abc.../export?format=excel \
  -o report.xlsx
```

**Query Parameters:**
- `format` (optional): "json", "pdf", or "excel" (default: "json")

**Response:**
- JSON format: Analysis object
- PDF/Excel: Binary file download

**Status Codes:**
- `200`: Export successful
- `404`: Contract not found
- `501`: Format not implemented yet
- `500`: Export error

---

## Error Responses

### Standard Error Format
```json
{
  "message": "Error description"
}
```

### Common Errors

**400 Bad Request**
```json
{
  "message": "No file provided"
}
```

**404 Not Found**
```json
{
  "message": "Contract not found"
}
```

**500 Internal Server Error**
```json
{
  "message": "Analysis error: [specific error details]"
}
```

---

## Risk Status Codes

| Status | Meaning |
|--------|---------|
| `Pass` | Clause meets standards ✓ |
| `Warning` | Clause present but incomplete ⚠️ |
| `Risk` | Critical issue requiring attention 🔴 |

---

## File Upload Limits

- **Max file size**: 50MB
- **Allowed formats**: PDF, DOCX
- **Max files per request**: 1

---

## Rate Limiting

Currently unlimited. In production, implement:
- 100 requests/minute per IP
- 10 file uploads/day per user

---

## Examples

### Complete Workflow Example

```bash
#!/bin/bash

API="http://localhost:3000/api"

# 1. Upload
echo "📤 Uploading contract..."
RESPONSE=$(curl -s -X POST $API/contracts/upload \
  -F "file=@contract.pdf" \
  -F "uploader=user@example.com")

CONTRACT_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\|"//g')
echo "Contract ID: $CONTRACT_ID"

# 2. Analyze
echo "🔍 Analyzing..."
curl -s -X POST $API/contracts/$CONTRACT_ID/analyze | jq '.risks'

# 3. Export
echo "📥 Exporting report..."
curl -s -X GET "$API/contracts/$CONTRACT_ID/export?format=json" | jq '.'
```

### Frontend Integration (JavaScript)

```javascript
const API = 'http://localhost:3000/api';

// Upload
const uploadContract = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API}/contracts/upload`, {
    method: 'POST',
    body: formData
  });
  
  return response.json();
};

// Analyze
const analyzeContract = async (contractId) => {
  const response = await fetch(
    `${API}/contracts/${contractId}/analyze`,
    { method: 'POST' }
  );
  
  return response.json();
};
```

---

## Testing with Postman

1. Import collection: [API Postman Collection](postman-collection.json)
2. Set variable: `BASE_URL=http://localhost:3000/api`
3. Run requests with pre-configured parameters

---

## Webhooks (Future)

Planned webhook support for:
- Analysis completion: `POST` to `webhook_url`
- File upload confirmation
- Risk threshold alerts

---

## Versioning

Current API version: **v1**

Future versions will maintain backward compatibility with:
```
/api/v1/contracts/upload
/api/v2/contracts/upload (new features)
```

---

## Support

For API issues:
1. Check error response details
2. Review Python service logs
3. Verify database connectivity
4. Check network connectivity between services
