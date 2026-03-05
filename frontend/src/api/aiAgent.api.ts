// frontend/src/api/aiAgent.api.ts
import apiClient from './client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  agent: string;
  response: string;
}

export const aiAgentAPI = {
  sendMessage: async (
    message: string,
    history: ChatMessage[] = []
  ): Promise<ChatResponse> => {
    const response = await apiClient.post('/ai/api/chat', {
      message,
      history,
    });
    return response;
  },

  checkHealth: async (): Promise<{ status: string }> => {
    const response = await apiClient.get('/ai/health');
    return response;
  },
};