/**
 * Contract Controller
 * Handles API endpoints for contract management
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeContractWithDify } from '../services/pythonService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * POST /api/contracts/upload
 * Upload a new contract file
 */
export async function uploadContract(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    const prisma = req.app.locals.prisma;
    const absoluteFilePath = path.resolve(req.file.path);

    // Determine file type
    const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'docx';

    // Save to database
    const contract = await prisma.contract.create({
      data: {
        filename: req.file.originalname,
        filePath: absoluteFilePath,
        uploader: req.body.uploader || 'anonymous',
        fileType,
        fileSize: req.file.size,
      },
    });

    res.status(201).json({
      message: 'Contract uploaded successfully',
      id: contract.id,
      filename: contract.filename,
      uploadedAt: contract.uploadedAt,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message });
  }
}

/**
 * POST /api/contracts/:id/analyze
 * Trigger AI analysis on uploaded contract
 */
export async function analyzeContract(req, res) {
  try {
    const { id } = req.params;
    const prisma = req.app.locals.prisma;

    // Get contract from database
    const contract = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contract) {
      return res.status(404).json({ message: 'Contract not found' });
    }

    if (!fs.existsSync(contract.filePath)) {
      return res.status(404).json({
        message: `Uploaded file not found on disk: ${contract.filePath}`,
      });
    }

    // Call Python service for analysis
    console.log(`Analyzing contract: ${contract.filename}`);
    const analysisResult = await analyzeContractWithDify(
      contract.filePath,
      contract.fileType,
      contract
    );

    // Save audit result to database
    const auditResult = await prisma.auditResult.create({
      data: {
        contractId: id,
        risks: JSON.stringify(analysisResult.risks || []),
        summary: analysisResult.summary || '',
        riskScore: analysisResult.riskScore || 0,
      },
    });

    // Return the analysis results
    res.json({
      contractId: id,
      risks: analysisResult.risks || [],
      summary: analysisResult.summary,
      riskScore: analysisResult.riskScore,
      analyzedAt: auditResult.analyzedAt,
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ message: error.message });
  }
}

/**
 * GET /api/contracts/:id/analysis
 * Get the latest analysis for a contract
 */
export async function getAnalysis(req, res) {
  try {
    const { id } = req.params;
    const prisma = req.app.locals.prisma;

    const auditResult = await prisma.auditResult.findFirst({
      where: { contractId: id },
      orderBy: { analyzedAt: 'desc' },
    });

    if (!auditResult) {
      return res.status(404).json({ message: 'No analysis found for this contract' });
    }

    res.json({
      ...auditResult,
      risks: JSON.parse(auditResult.risks),
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ message: error.message });
  }
}

/**
 * GET /api/contracts/history
 * Get contract upload history
 */
export async function getContractHistory(req, res) {
  try {
    const prisma = req.app.locals.prisma;

    const contracts = await prisma.contract.findMany({
      orderBy: { uploadedAt: 'desc' },
      take: 50,
      include: {
        auditResults: {
          orderBy: { analyzedAt: 'desc' },
          take: 1,
        },
      },
    });

    res.json(
      contracts.map((c) => ({
        id: c.id,
        filename: c.filename,
        fileType: c.fileType,
        uploadedAt: c.uploadedAt,
        latestAnalysis: c.auditResults[0] || null,
      }))
    );
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ message: error.message });
  }
}

/**
 * GET /api/contracts/:id/export
 * Export analysis report as PDF or Excel
 */
export async function exportReport(req, res) {
  try {
    const { id } = req.params;
    const { format = 'pdf' } = req.query;

    const prisma = req.app.locals.prisma;

    const contract = await prisma.contract.findUnique({
      where: { id },
      include: {
        auditResults: {
          orderBy: { analyzedAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!contract || contract.auditResults.length === 0) {
      return res.status(404).json({ message: 'Contract or analysis not found' });
    }

    const auditResult = contract.auditResults[0];
    const risks = JSON.parse(auditResult.risks);

    // TODO: Implement PDF/Excel generation
    // For now, return JSON representation
    const report = {
      filename: contract.filename,
      analyzedAt: auditResult.analyzedAt,
      summary: auditResult.summary,
      riskScore: auditResult.riskScore,
      risks,
    };

    if (format === 'json') {
      res.json(report);
    } else {
      // Placeholder for PDF/Excel generation
      res.status(501).json({ message: 'PDF/Excel export coming soon' });
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: error.message });
  }
}
