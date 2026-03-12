import { useState, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * useContract Hook
 * Handles API calls for contract upload and analysis
 * Manages loading states and error handling
 */
export function useContract() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [contractData, setContractData] = useState(null);
  const [riskAnalysis, setRiskAnalysis] = useState(null);

  const uploadContract = useCallback(async (file) => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API_BASE_URL}/contracts/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setContractData(response.data);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Upload failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeContract = useCallback(async (contractId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/contracts/${contractId}/analyze`
      );

      setRiskAnalysis(response.data.risks || response.data);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Analysis failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getContractHistory = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/contracts/history`);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    }
  }, []);

  const exportReport = useCallback(async (contractId, format = 'pdf') => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/contracts/${contractId}/export?format=${format}`,
        { responseType: 'blob' }
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contract-report.${format}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    contractData,
    riskAnalysis,
    uploadContract,
    analyzeContract,
    getContractHistory,
    exportReport,
    clearError,
  };
}
