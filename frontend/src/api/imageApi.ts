import axios from 'axios';
import type { AnalysisResponse } from '../types/synth';

const api = axios.create({
  baseURL: '/api/v1',
});

export async function uploadAndAnalyze(file: File): Promise<AnalysisResponse> {
  const formData = new FormData();
  formData.append('image', file);

  const response = await api.post<AnalysisResponse>('/images/analyze/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function getAnalysis(id: string): Promise<AnalysisResponse> {
  const response = await api.get<AnalysisResponse>(`/images/analyze/${id}/`);
  return response.data;
}
