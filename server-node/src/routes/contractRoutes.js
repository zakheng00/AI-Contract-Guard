import express from 'express';
import {
  uploadContract,
  analyzeContract,
  getAnalysis,
  getContractHistory,
  exportReport,
} from '../controllers/contractController.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

/**
 * Contract Routes
 * Prefix: /api/contracts
 */

// POST /api/contracts/upload - Upload new contract
router.post('/upload', upload.single('file'), uploadContract);

// POST /api/contracts/:id/analyze - Analyze contract
router.post('/:id/analyze', analyzeContract);

// GET /api/contracts/:id/analysis - Get analysis results
router.get('/:id/analysis', getAnalysis);

// GET /api/contracts/history - Get upload history
router.get('/history', getContractHistory);

// GET /api/contracts/:id/export - Export report
router.get('/:id/export', exportReport);

export default router;
