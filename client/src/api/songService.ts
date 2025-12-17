import { http } from './http';
import {
  SongBrief,
  SongDraft,
  SongDraftBundle,
  SunoPromptResult,
  SettingsPayload,
  SettingsResponse,
  ProjectPayload,
  ProjectDetail,
  ProjectSummary
} from '../types/api';

export const getSettings = async () => {
  const { data } = await http.get<SettingsResponse>('/settings');
  return data;
};

export const updateSettings = async (payload: SettingsPayload) => {
  await http.put('/settings', payload);
};

export const createSongDraft = async (brief: SongBrief) => {
  const { data } = await http.post<SongDraftBundle>('/composer/draft', { brief });
  return data;
};

export const refineSongDraft = async (payload: { brief: SongBrief; lyrics: string; instruction: string }) => {
  const { data } = await http.post<SongDraftBundle>('/composer/refine', payload);
  return data;
};

export const generateSunoPrompt = async (payload: { brief: SongBrief; lyrics: string; title?: string }) => {
  const { data } = await http.post<SunoPromptResult>('/composer/prompt', payload);
  return data;
};

export const listProjects = async () => {
  const { data } = await http.get<{ projects: ProjectSummary[] }>('/projects');
  return data.projects;
};

export const getProject = async (id: number) => {
  const { data } = await http.get<ProjectDetail>(`/projects/${id}`);
  return data;
};

export const createProject = async (payload: ProjectPayload) => {
  const { data } = await http.post<ProjectDetail>('/projects', payload);
  return data;
};

export const updateProject = async (id: number, payload: ProjectPayload) => {
  const { data } = await http.put<ProjectDetail>(`/projects/${id}`, payload);
  return data;
};

export const deleteProject = async (id: number) => {
  await http.delete(`/projects/${id}`);
};
