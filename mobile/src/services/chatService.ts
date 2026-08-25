import api from './api';

export interface BotReply {
  response: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  mood: string;
  suggestProfessional: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  sentiment?: string;
  mood?: string;
  suggestProfessional?: boolean;
  timestamp: Date;
}

export interface ChatSession {
  _id: string;
  sessionId: string;
  messageCount: number;
  sessionMood: string;
  updatedAt: string;
  createdAt: string;
}

export const sendChatMessage = async (
  message: string,
  sessionId?: string
): Promise<{ sessionId: string; botMessage: BotReply }> => {
  const { data } = await api.post('/chat/message', { message, sessionId });
  return { sessionId: data.sessionId, botMessage: data.botMessage };
};

export const getChatSessions = async (): Promise<ChatSession[]> => {
  const { data } = await api.get('/chat/sessions');
  return data.sessions;
};

export const getChatSession = async (sessionId: string): Promise<ChatSession> => {
  const { data } = await api.get(`/chat/session/${sessionId}`);
  return data.session;
};

export const getRecentChat = async (): Promise<{ sessionId: string | null; messages: ChatMessage[] }> => {
  const { data } = await api.get('/chat/recent');
  const formatted = (data.messages || []).map((m: any, idx: number) => ({
    id: m._id || `${idx}`,
    role: m.role === 'bot' ? 'bot' : 'user',
    text: m.text,
    sentiment: m.sentiment,
    mood: m.mood,
    suggestProfessional: m.suggestProfessional,
    timestamp: new Date(m.timestamp),
  }));
  return { sessionId: data.sessionId, messages: formatted };
};

export const deleteChatSession = async (sessionId: string): Promise<void> => {
  await api.delete(`/chat/session/${sessionId}`);
};

