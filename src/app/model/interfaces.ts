export interface LlmModel {
  id: string;
  name: string;
  provider: 'Gemini' | 'Gemma' | 'Qwen';
  displayName: string;
  color: string;
  enabled: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: Date;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachments?: FileAttachment[];
  modelResponses?: ModelResponse[];
}

export interface ModelResponse {
  modelId: string;
  modelName: string;
  provider: string;
  color: string;
  content: string;
  responseTime: number;
  rank?: number;
}

export interface FileAttachment {
  name: string;
  type: 'image' | 'file';
  size: number;
  url?: string;
  dataUrl?: string;
}

export interface VoiceState {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
}
