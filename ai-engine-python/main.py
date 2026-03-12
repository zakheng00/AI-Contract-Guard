"""
FastAPI server for AI contract analysis
Endpoint: POST /analyze - Analyze contract document
"""

from fastapi import FastAPI, HTTPException, Form, UploadFile, File
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, List
import os
from pathlib import Path
import tempfile

from processors.document_processor import DocumentProcessor
from processors.clause_analyzer import analyze_clauses

app = FastAPI(
    title="AI Contract Guard - Python Engine",
    description="Contract analysis powered by AI",
    version="1.0.0",
)

# Initialize document processor
processor = DocumentProcessor()


class AnalysisRequest(BaseModel):
    """Request body for contract analysis"""
    file_path: str
    file_type: Optional[str] = None


class ExtractTextResponse(BaseModel):
    """Text extraction response for Dify input"""
    filename: str
    file_type: str
    content: str


class RiskItem(BaseModel):
    """Individual risk/finding"""
    clause_name: str
    status: str  # "Pass", "Warning", "Risk"
    reason: str
    suggestion: Optional[str] = None
    location: Optional[dict] = None  # Page, coordinates


class AnalysisResponse(BaseModel):
    """Analysis response"""
    risks: List[RiskItem]
    summary: str
    riskScore: int


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "service": "contract-analyzer"}


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_contract(request: AnalysisRequest):
    """
    Analyze a contract document
    
    Args:
        request: AnalysisRequest with file path and type
        
    Returns:
        AnalysisResponse with risks and recommendations
    """
    try:
        # Process document
        doc_data = processor.process_document(request.file_path)

        # Extract clauses
        clauses = processor.extract_clauses(doc_data["content"])

        # Analyze clauses
        risks = analyze_clauses(clauses, doc_data)

        # Calculate risk score
        risk_counts = {
            "Pass": sum(1 for r in risks if r["status"] == "Pass"),
            "Warning": sum(1 for r in risks if r["status"] == "Warning"),
            "Risk": sum(1 for r in risks if r["status"] == "Risk"),
        }

        # Score calculation: Risk = 100, Warning = 50, Pass = 0
        total_score = (
            risk_counts["Risk"] * 100 +
            risk_counts["Warning"] * 50
        ) / (len(risks) or 1)

        # Generate summary
        summary = f"Analysis complete. {risk_counts['Pass']} items passed, "
        summary += f"{risk_counts['Warning']} warnings, {risk_counts['Risk']} risks found."

        return AnalysisResponse(
            risks=risks,
            summary=summary,
            riskScore=int(total_score),
        )

    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")


@app.post("/extract-text", response_model=ExtractTextResponse)
async def extract_contract_text(request: AnalysisRequest):
    """Extract full contract text for Dify workflow input."""
    try:
        doc_data = processor.process_document(request.file_path)
        return ExtractTextResponse(
            filename=doc_data.get("filename", Path(request.file_path).name),
            file_type=doc_data.get("file_type", request.file_type or "unknown"),
            content=doc_data.get("content", ""),
        )
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text extraction error: {str(e)}")


@app.post("/analyze-upload")
async def analyze_uploaded_contract(file: UploadFile = File(...)):
    """
    Analyze an uploaded contract file
    
    Args:
        file: Uploaded contract file (PDF or DOCX)
        
    Returns:
        AnalysisResponse with risks and recommendations
    """
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=Path(file.filename).suffix) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        try:
            # Process document
            doc_data = processor.process_document(tmp_path)

            # Extract clauses
            clauses = processor.extract_clauses(doc_data["content"])

            # Analyze clauses
            risks = analyze_clauses(clauses, doc_data)

            # Calculate risk score
            risk_counts = {
                "Pass": sum(1 for r in risks if r["status"] == "Pass"),
                "Warning": sum(1 for r in risks if r["status"] == "Warning"),
                "Risk": sum(1 for r in risks if r["status"] == "Risk"),
            }

            total_score = (
                risk_counts["Risk"] * 100 +
                risk_counts["Warning"] * 50
            ) / (len(risks) or 1)

            summary = f"Analysis complete. {risk_counts['Pass']} items passed, "
            summary += f"{risk_counts['Warning']} warnings, {risk_counts['Risk']} risks found."

            return AnalysisResponse(
                risks=risks,
                summary=summary,
                riskScore=int(total_score),
            )

        finally:
            # Clean up tmp file
            os.unlink(tmp_path)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
