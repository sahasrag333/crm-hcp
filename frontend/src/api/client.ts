import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

export interface HCP {
  id: number;
  name: string;
  specialty?: string;
  hospital?: string;
  email?: string;
  phone?: string;
  territory?: string;
}

export interface Interaction {
  id: number;
  hcp_id?: number;
  hcp_name?: string;
  interaction_type?: string;
  date?: string;
  time?: string;
  attendees?: string;
  topics_discussed?: string;
  materials_shared?: string;
  samples_distributed?: string;
  sentiment?: string;
  outcomes?: string;
  follow_up_actions?: string;
  ai_summary?: string;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  reply: string;
  formUpdates: Record<string, string>;
  tool_used?: string;
}

export const getHCPs = (search?: string) =>
  api.get<HCP[]>('/hcps/', { params: search ? { search } : {} });

export const createHCP = (data: Omit<HCP, 'id'>) =>
  api.post<HCP>('/hcps/', data);

export const getInteractions = (hcp_name?: string) =>
  api.get<Interaction[]>('/interactions/', {
    params: hcp_name ? { hcp_name } : {},
  });

export const createInteraction = (data: Partial<Interaction>) =>
  api.post<Interaction>('/interactions/', data);

export const updateInteraction = (id: number, data: Partial<Interaction>) =>
  api.put<Interaction>(`/interactions/${id}`, data);

export const sendChatMessage = (message: string, history: ChatMessage[] = []) =>
  api.post<ChatResponse>('/chat/', { message, history });

export default api;