export interface FileAttachment {
  id: string;
  name: string;
  type: 'image' | 'json' | 'document';
  size: number; // in KB
  content: string; // Base64 data string, raw text, or formatted content
}

export interface User {
  id: string;
  username: string;
  createdAt: string;
  totalSentLines: number;
  simulatedBandwidth: number; // in KB
  isBot?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  senderUsername: string;
  text: string;
  timestamp: string;
  recipientId: string | null; // null for global chat (World Chat), string for direct user-to-user private chat
  file?: FileAttachment;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  sellerId: string;
  sellerUsername: string;
  imageType: 'hardware' | 'software' | 'data' | 'device';
  imagePresetColor: string; // e.g., slate, amber, zinc
}

export interface SystemLog {
  id: string;
  type: 'system' | 'data' | 'success' | 'alert';
  message: string;
  timestamp: string;
}
