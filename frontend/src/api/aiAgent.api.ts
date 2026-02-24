// frontend/src/api/aiAgent.api.ts
// Secure API calls for AI Agent using existing axios client

import apiClient from './client'; // Your existing axios client with interceptors

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  agent: string;
  response: string;
}

export const aiAgentAPI = {
  /**
   * Send message to AI agent (secure - JWT automatically added by interceptor)
   * @param message - User's message
   * @param history - Conversation history
   */
  sendMessage: async (
    message: string,
    history: ChatMessage[] = []
  ): Promise<ChatResponse> => {
    // Note: JWT token is automatically added by axios interceptor in client.ts
    // Your interceptor adds: Authorization: Bearer <token>
    
    const response = await apiClient.post('http://localhost:8000/api/chat', {
      message,
      history,
    });

    // apiClient already unwraps response.data in interceptor
    return response;
  },

  /**
   * Check AI backend health
   */
  checkHealth: async (): Promise<{ status: string }> => {
    const response = await apiClient.get('http://localhost:8000/health');
    return response;
  },
};