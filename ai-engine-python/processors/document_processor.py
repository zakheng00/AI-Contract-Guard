"""
PDF and DOCX Document Processor
Extracts text and metadata from contract documents
"""

import os
from pathlib import Path
from typing import Dict, List, Any, Optional

try:
    from docling.document_converter import DocumentConverter
    from docling.datamodel.base_models import InputFormat
    HAS_DOCLING = True
except ImportError:
    HAS_DOCLING = False

try:
    from docx import Document as DocxDocument
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

try:
    import PyPDF2
    HAS_PYPDF = True
except ImportError:
    HAS_PYPDF = False


class DocumentProcessor:
    """
    Main document processor class
    Handles both PDF and DOCX files
    """

    def __init__(self):
        self.docling_converter = None
        if HAS_DOCLING:
            try:
                self.docling_converter = DocumentConverter()
            except Exception as e:
                print(f"Warning: Could not initialize Docling: {e}")

    def process_document(self, file_path: str) -> Dict[str, Any]:
        """
        Process a contract document (PDF or DOCX)
        
        Args:
            file_path: Path to the document
            
        Returns:
            Dictionary with extracted content and metadata
        """
        file_path = Path(file_path)

        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")

        file_ext = file_path.suffix.lower()

        if file_ext == ".pdf":
            return self.process_pdf(str(file_path))
        elif file_ext == ".docx":
            return self.process_docx(str(file_path))
        else:
            raise ValueError(f"Unsupported file format: {file_ext}")

    def process_pdf(self, file_path: str) -> Dict[str, Any]:
        """
        Process PDF document using Docling if available, else PyPDF2
        """
        if HAS_DOCLING and self.docling_converter:
            return self._process_pdf_with_docling(file_path)
        elif HAS_PYPDF:
            return self._process_pdf_with_pypdf(file_path)
        else:
            raise ImportError("Neither Docling nor PyPDF2 is installed")

    def _process_pdf_with_docling(self, file_path: str) -> Dict[str, Any]:
        """Process PDF using Docling (superior table extraction)"""
        try:
            result = self.docling_converter.convert(file_path)
            
            text_content = result.document.export_to_markdown()
            
            return {
                "filename": Path(file_path).name,
                "file_type": "pdf",
                "content": text_content,
                "page_count": len(result.pages) if hasattr(result, "pages") else 1,
                "metadata": {
                    "processor": "docling",
                    "has_tables": self._detect_tables_in_content(text_content),
                },
            }
        except Exception as e:
            print(f"Docling processing failed: {e}. Falling back to PyPDF2...")
            if HAS_PYPDF:
                return self._process_pdf_with_pypdf(file_path)
            raise

    def _process_pdf_with_pypdf(self, file_path: str) -> Dict[str, Any]:
        """Process PDF using PyPDF2 (fallback)"""
        with open(file_path, "rb") as file:
            reader = PyPDF2.PdfReader(file)
            num_pages = len(reader.pages)

            text_content = ""
            for page_num, page in enumerate(reader.pages, 1):
                text_content += f"\n--- Page {page_num} ---\n"
                text_content += page.extract_text()

        return {
            "filename": Path(file_path).name,
            "file_type": "pdf",
            "content": text_content,
            "page_count": num_pages,
            "metadata": {
                "processor": "pypdf2",
                "has_tables": False,
            },
        }

    def process_docx(self, file_path: str) -> Dict[str, Any]:
        """Process DOCX document"""
        if not HAS_DOCX:
            raise ImportError("python-docx is not installed")

        doc = DocxDocument(file_path)

        text_content = ""
        for para in doc.paragraphs:
            if para.text.strip():
                text_content += para.text + "\n"

        # Extract tables
        for table in doc.tables:
            text_content += "\n--- TABLE ---\n"
            for row in table.rows:
                row_text = " | ".join(cell.text for cell in row.cells)
                text_content += row_text + "\n"

        return {
            "filename": Path(file_path).name,
            "file_type": "docx",
            "content": text_content,
            "page_count": 1,  # DOCX doesn't have pages
            "metadata": {
                "processor": "docx",
                "paragraph_count": len(doc.paragraphs),
                "table_count": len(doc.tables),
            },
        }

    def extract_clauses(self, content: str) -> List[Dict[str, str]]:
        """
        Extract key clauses from contract content
        
        Args:
            content: Full contract text
            
        Returns:
            List of extracted clauses with headers and content
        """
        # Common legal clause patterns
        clause_keywords = [
            "Payment Terms",
            "Confidentiality",
            "Termination",
            "Intellectual Property",
            "Warranty",
            "Liability",
            "Governing Law",
            "Dispute Resolution",
            "Force Majeure",
            "Penalties",
            "Indemnification",
        ]

        clauses = []
        lines = content.split("\n")

        current_clause = None
        current_content = []

        for line in lines:
            line_lower = line.lower()

            # Check if line contains a clause keyword
            found_keyword = False
            for keyword in clause_keywords:
                if keyword.lower() in line_lower:
                    # Save previous clause
                    if current_clause:
                        clauses.append({
                            "name": current_clause,
                            "content": "\n".join(current_content).strip(),
                        })

                    current_clause = keyword
                    current_content = [line]
                    found_keyword = True
                    break

            if not found_keyword and current_clause:
                current_content.append(line)

        # Save last clause
        if current_clause:
            clauses.append({
                "name": current_clause,
                "content": "\n".join(current_content).strip(),
            })

        return clauses

    @staticmethod
    def _detect_tables_in_content(content: str) -> bool:
        """Simple check for table markers in extracted content"""
        return "---TABLE---" in content.upper() or "|" in content
