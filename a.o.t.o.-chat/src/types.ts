export type AssetType = 'image' | 'json' | 'pdf';

export interface User {
  id: string;
  username: string;
  password?: string;
  registeredAt: number;
  totalMessages: number;
  bandwidthConsumed: number; // in KB
}

export interface SharedFile {
  id: string;
  name: string;
  type: AssetType;
  sizeKb: number;
  timestamp: number;
  senderUsername: string;
  content: string; // Base64 string for images, json string for JSON, status/preview for PDF
}

export interface Message {
  id: string;
  userId: string;
  username: string;
  text: string;
  timestamp: number;
  file?: SharedFile;
}

export interface PrivateMessage {
  id: string;
  senderId: string;
  senderUsername: string;
  receiverId: string;
  receiverUsername: string;
  text: string;
  timestamp: number;
}

export interface SystemLog {
  id: string;
  timestamp: number;
  type: 'SYSTEM' | 'DATA' | 'CHAT' | 'AUTH';
  message: string;
}
