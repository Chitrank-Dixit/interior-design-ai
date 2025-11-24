export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  groundingLinks?: GroundingLink[];
}

export interface GroundingLink {
  title: string;
  url: string;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING', // Optional intermediate state
  EDITING = 'EDITING',
}

export interface DesignStyle {
  id: string;
  name: string;
  prompt: string;
  image: string; // Thumbnail URL
}

// Gemini Service Types
export interface GenerateImageResult {
  imageData: string; // Base64 string
  mimeType: string;
}

export interface ChatResponse {
  text: string;
  groundingLinks: GroundingLink[];
}
