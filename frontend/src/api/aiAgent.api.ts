import axios from 'axios';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  agent: string;
  response: string;
}

const aiClient = axios.create({
  baseURL: '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
});

aiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const aiAgentAPI = {
  sendMessage: async (
    message: string,
    history: ChatMessage[] = []
  ): Promise<ChatResponse> => {
    const response = await aiClient.post('/ai/api/chat', { message, history });
    return response.data;
  },

  checkHealth: async (): Promise<{ status: string }> => {
    const response = await aiClient.get('/ai/health');
    return response.data;
  },
};