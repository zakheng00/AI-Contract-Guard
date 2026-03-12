import os
import sys

# Ensure processors module can be imported
sys.path.insert(0, os.path.dirname(__file__))

# Initialize the processors module
from processors.document_processor import DocumentProcessor
from processors.clause_analyzer import analyze_clauses

__all__ = ["DocumentProcessor", "analyze_clauses"]
