import { http } from './http';
import {
  IdeationResult,
  NewTaskResponse,
  SettingsPayload,
  SettingsResponse,
  TaskStatusResponse,
  SongRecord
} from '../types/api';

export const getSettings = async () => {
  const { data } = await http.get<SettingsResponse>('/settings');
  return data;
};

export const updateSettings = async (payload: SettingsPayload) => {
  await http.put('/settings', payload);
};

export const ideate = async (theme: string) => {
  const { data } = await http.post<IdeationResult>('/ideation', { theme });
  return data;
};

export const submitGeneration = async (payload: {
  title: string;
  style: string;
  prompt: string;
  instrumental: boolean;
  vocalGender: 'm' | 'f';
  model: string;
  styleWeight: number;
  weirdnessConstraint: number;
  negativeTags: string;
}) => {
  const { data } = await http.post<NewTaskResponse>('/generate', payload);
  return data;
};

export const fetchTaskStatus = async (taskId: string) => {
  const { data } = await http.get<TaskStatusResponse>(`/generate/status/${taskId}`);
  return data;
};

export const fetchLibrary = async () => {
  const { data } = await http.get<SongRecord[]>('/library');
  return data;
};
