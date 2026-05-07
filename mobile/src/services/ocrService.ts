import api from './api';
import { ParsedMedicine } from '../utils/prescriptionParser';

export interface OcrRecord {
  _id: string;
  parsedMedicines: ParsedMedicine[];
  source: 'camera' | 'gallery';
  confidence: number;
  createdAt: string;
}

// Save OCR scan result to backend history
export const saveOcrRecord = async (payload: {
  rawText: string;
  parsedMedicines: ParsedMedicine[];
  source: 'camera' | 'gallery';
  confidence: number;
}): Promise<OcrRecord> => {
  const { data } = await api.post('/ocr/save', payload);
  return data.record;
};

// Get OCR history
export const getOcrHistory = async (): Promise<OcrRecord[]> => {
  const { data } = await api.get('/ocr/history');
  return data.records;
};

// Delete an OCR record
export const deleteOcrRecord = async (id: string): Promise<void> => {
  await api.delete(`/ocr/${id}`);
};

// Refine OCR text using Gemini
export const refineOcr = async (text: string): Promise<ParsedMedicine[]> => {
  // We call the ML service directly or via proxy. 
  // For now, let's assume the backend has a proxy at /api/v1/ocr/refine
  const { data } = await api.post('/ocr/refine', { text });
  return data.medicines;
};
