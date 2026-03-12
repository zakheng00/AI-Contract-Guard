# DIFY_SETUP.md

## Dify Integration Guide

### What is Dify?

Dify is an open-source LLM application development platform that allows you to create powerful AI workflows without extensive coding. In AI Contract Guard, Dify orchestrates the advanced contract analysis pipeline.

### Workflow Architecture

```
User Input (Contract)
       ↓
   [Process]
       ↓
[Extract Clauses] ← Dify Node 1
       ↓
[RAG Search] ← Knowledge Base ← Dify Node 2
       ↓
[Analyze & Score] ← LLM ← Dify Node 3
       ↓
[Generate Report] ← Dify Node 4
       ↓
Risk Analysis Output
```

## Setup Instructions

### 1. Create Dify Account

1. Visit https://cloud.dify.ai
2. Sign up with email or OAuth
3. Create a new workspace

### 2. Import Workflow

1. In Dify Dashboard → "Workflows" → "Create Workflow"
2. Click "Import" button
3. Upload `dify-config/legal_workflow.json`
4. Review the imported workflow
5. Click "Publish"

### 3. Create Knowledge Base

1. Go to "Knowledge" section
2. Create new knowledge base: "legal-compliance-kb"
3. Upload contract templates and compliance standards:
   - Standard contract templates (PDF/TXT)
   - Compliance frameworks
   - Best practices document

**Sample Files to Upload**:
- Standard payment terms examples
- Confidentiality clause templates
- IP rights frameworks
- Termination clause guidelines
- Liability limitation standards

### 4. Configure API Key

1. Go to Settings → API Keys
2. Create a new API key
3. Copy the key
4. Add to `server-node/.env`:
   ```
   DIFY_API_URL=https://api.dify.ai/v1
   DIFY_API_KEY=your_api_key_here
   ```

### 5. Connect to Backend

The integration happens in `server-node/src/services/pythonService.js`:

```javascript
export async function callDifyWorkflow(risks, contract) {
  const response = await axios.post(
    `${process.env.DIFY_API_URL}/workflows/analyse`,
    {
      inputs: {
        risks: JSON.stringify(risks),
        contract_name: contract.filename,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
      },
    }
  );
  return response.data;
}
```

### 6. Workflow Nodes Explained

**Node 1: Extract Clauses**
- Input: Full contract text
- Process: Use LLM to identify standard contract sections
- Output: Structured clause objects

**Node 2: RAG Knowledge Retrieval**
- Input: Extracted clauses
- Process: Search knowledge base for compliance standards
- Output: Relevant standards and best practices

**Node 3: Compliance Analysis**
- Input: Clauses + knowledge base results
- Process: LLM comparison and risk scoring
- Output: Risk findings with recommendations

**Node 4: Report Generation**
- Input: Analysis results
- Process: Format as JSON report
- Output: Ready-to-use risk analysis

## Testing the Integration

### Via Dify Dashboard

1. Open Published Workflow
2. Click "Test" button
3. Paste sample contract text
4. Review generated risks

### Via API (In Code)

```javascript
// In server-node/src/controllers/contractController.js
const difyResult = await callDifyWorkflow(risks, contract);
console.log('Dify enhanced analysis:', difyResult);
```

### Via curl

```bash
curl -X POST https://api.dify.ai/v1/workflows/analyse \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "inputs": {
      "contract_name": "sample.pdf",
      "risks": "[{\"clause_name\": \"Payment\", \"status\": \"Pass\"}]"
    }
  }'
```

## Advanced Configuration

### Custom LLM Models

In Dify Workflow Editor:
1. Click on LLM nodes
2. Select Model: GPT-4, Claude, etc.
3. Configure temperature and tokens
4. Set system prompts

### Knowledge Base RAG Settings

1. Go to Knowledge Base details
2. Configure retrieval:
   - Similarity threshold
   - Top K results
   - Rerank strategy

### Error Handling

If Dify is unavailable, fallback to Python analyzer runs automatically:

```javascript
if (error.response?.status === 503) {
  console.warn('Dify service unavailable, using Python analyzer');
  return generateMockAnalysis(); // Fallback
}
```

## Troubleshooting

### API Key Invalid
- Re-copy API key from Dify dashboard
- Check for trailing spaces
- Verify workspace hasn't been deleted

### Workflow Not Publishing
- Ensure all required fields are filled
- Check nodes are properly connected
- Verify inputs/outputs are defined

### Knowledge Base Not Retrieving
- Check documents are properly indexed
- Try increasing similarity threshold
- Test with different queries

### Rate Limiting
- Dify free tier: 100 API calls/day
- Upgrade for higher limits
- Implement caching to reduce calls

## Best Practices

1. **Knowledge Base**: Regularly update with new compliance standards
2. **Testing**: Test workflows with sample contracts before deploying
3. **Monitoring**: Track API usage in Dify dashboard
4. **Backup**: Export workflows regularly
5. **Version Control**: Keep workflow versions organized

## Documentation

- [Dify Official Docs](https://docs.dify.ai)
- [Workflow Builder Guide](https://docs.dify.ai/guides/workflow-basics)
- [RAG Integration](https://docs.dify.ai/guides/retrieval-augmented-generation)
- [API Reference](https://docs.dify.ai/api-reference)

## Support

- Dify Community: https://discord.gg/fVBNEz6r
- Issues with setup: Check GitHub Issues
- API limitations: Refer to Dify pricing page
