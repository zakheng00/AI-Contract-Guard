/**
 * Python Service
 * Manages communication with Python AI engine
 */

import axios from 'axios';

const PYTHON_AI_BASE_URL = process.env.PYTHON_AI_URL || 'http://localhost:8000';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function safeJsonParse(value) {
  if (typeof value !== 'string') {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function normalizeDifyOutput(raw, contractName = 'Contract') {
  const outputs = raw?.data?.outputs || raw?.outputs || raw;

  let payload = outputs;
  if (typeof payload === 'string') {
    payload = safeJsonParse(payload) || payload;
  }

  if (payload?.text && typeof payload.text === 'string') {
    payload = safeJsonParse(payload.text) || payload;
  }

  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const candidateName = payload.candidate_name || contractName;
  const skills = Array.isArray(payload.skills) ? payload.skills : [];
  const feedback = Array.isArray(payload.feedback) ? payload.feedback : [];
  const analysis = typeof payload.analysis === 'string' ? payload.analysis : '';
  const score = Number(payload.score);
  const riskScore = Number.isFinite(score)
    ? clamp(Math.round(score * 10), 0, 100)
    : 0;

  const risks = [];

  skills.forEach((skill) => {
    if (typeof skill === 'string' && skill.trim()) {
      risks.push({
        clause_name: skill.trim(),
        status: 'Pass',
        reason: 'Clause identified by Dify workflow.',
        suggestion: null,
      });
    }
  });

  feedback.forEach((item, idx) => {
    if (typeof item === 'string' && item.trim()) {
      risks.push({
        clause_name: `Compliance Feedback ${idx + 1}`,
        status: 'Warning',
        reason: item.trim(),
        suggestion: null,
      });
    }
  });

  if (risks.length === 0 && analysis) {
    risks.push({
      clause_name: candidateName,
      status: 'Warning',
      reason: analysis,
      suggestion: null,
    });
  }

  return {
    risks,
    summary: analysis || `Dify analysis completed for ${candidateName}.`,
    riskScore,
  };
}

export async function extractContractText(filePath, fileType) {
  const response = await axios.post(
    `${PYTHON_AI_BASE_URL}/extract-text`,
    {
      file_path: filePath,
      file_type: fileType,
    },
    {
      timeout: 300000,
    }
  );

  return response.data?.content || '';
}

/**
 * Call Python analyzer service
 * @param {string} filePath - Path to the contract file
 * @param {string} fileType - File type (pdf or docx)
 * @returns {Object} - Analysis result with risks and summary
 */
export async function callPythonAnalyzer(filePath, fileType) {
  try {
    console.log(`Calling Python analyzer for: ${filePath}`);

    const response = await axios.post(
      `${PYTHON_AI_BASE_URL}/analyze`,
      {
        file_path: filePath,
        file_type: fileType,
      },
      {
        timeout: 300000, // 5 minutes timeout for large files
      }
    );

    return response.data;
  } catch (error) {
    if (error.response?.status === 503) {
      // Python service not available, return mock data for demo
      console.warn('Python service unavailable, returning mock data');
      return generateMockAnalysis();
    }

    console.error('Python service error:', error.message);
    throw new Error(`AI analyzer error: ${error.message}`);
  }
}

export async function analyzeContractWithDify(filePath, fileType, contract) {
  const baseAnalysis = await callPythonAnalyzer(filePath, fileType);

  if (!process.env.DIFY_API_URL || !process.env.DIFY_API_KEY) {
    return baseAnalysis;
  }

  try {
    const contractText = await extractContractText(filePath, fileType);
    if (!contractText || !contractText.trim()) {
      console.warn('No contract text extracted for Dify. Fallback to Python analysis.');
      return baseAnalysis;
    }

    const difyResponse = await callDifyWorkflow(contractText, contract);
    const normalized = normalizeDifyOutput(difyResponse, contract?.filename);

    if (normalized) {
      return normalized;
    }

    console.warn('Dify output was not in expected JSON structure. Fallback to Python analysis.');
    return baseAnalysis;
  } catch (error) {
    console.error('Dify pipeline failed, fallback to Python analysis:', error.message);
    return baseAnalysis;
  }
}

/**
 * Generate mock analysis for demo purposes
 * Remove this when Python service is ready
 */
function generateMockAnalysis() {
  return {
    risks: [
      {
        clause_name: 'Payment Terms',
        status: 'Pass',
        reason: 'Payment terms are clearly defined',
        suggestion: null,
        location: { page: 1, x: 100, y: 200, width: 300, height: 50 },
      },
      {
        clause_name: 'Confidentiality Clause',
        status: 'Risk',
        reason: 'Missing confidentiality clause which is standard in contracts',
        suggestion: 'Add a comprehensive confidentiality clause with 3-5 year duration',
        location: { page: 2, x: 150, y: 300, width: 350, height: 60 },
      },
      {
        clause_name: 'Penalty Clause',
        status: 'Warning',
        reason: 'Penalty percentage (15%) is below standard (20%)',
        suggestion: 'Consider increasing penalty to at least 20% of contract value',
        location: { page: 1, x: 200, y: 450, width: 400, height: 40 },
      },
      {
        clause_name: 'Term and Termination',
        status: 'Pass',
        reason: 'Clear termination conditions with 30-day notice period',
        suggestion: null,
        location: { page: 3, x: 100, y: 150, width: 350, height: 70 },
      },
      {
        clause_name: 'Intellectual Property',
        status: 'Warning',
        reason: 'IP rights ownership needs clarification',
        suggestion: 'Specify which party retains IP rights, especially for derived works',
        location: { page: 2, x: 120, y: 500, width: 380, height: 55 },
      },
    ],
    summary:
      'Contract analysis complete. 2 items passed compliance checks, 2 warnings identified, 1 critical risk found. Recommend addressing the confidentiality clause before signing.',
    riskScore: 62,
  };
}

/**
 * Call Dify workflow for advanced analysis
 * @param {string} contractText - Full contract text
 * @param {Object} contract - Contract metadata
 * @returns {Object} - Enhanced analysis from Dify
 */
export async function callDifyWorkflow(contractText, contract) {
  try {
    const response = await axios.post(
      `${process.env.DIFY_API_URL}/workflows/run`,
      {
        response_mode: 'blocking',
        user: contract?.uploader || 'contract-guard',
        inputs: {
          contract: contractText,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
        },
        timeout: 300000,
      }
    );

    return response.data;
  } catch (error) {
    console.error('Dify workflow error:', error.message);
    throw new Error(`Dify workflow error: ${error.message}`);
  }
}
