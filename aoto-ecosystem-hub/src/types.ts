/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChatMessage {
  id: string;
  sender: {
    name: string;
    avatar: string;
    role: string;
    isOnline: boolean;
  };
  content: string;
  timestamp: string;
  channelId: string;
  codeBlock?: {
    language: string;
    code: string;
  };
  sharedProduct?: {
    id: string;
    title: string;
    price: number;
    image: string;
    description: string;
  };
}

export interface ChatChannel {
  id: string;
  name: string;
  type: 'channel' | 'dm';
  unreadCount?: number;
}

export interface StreamSource {
  id: string;
  title: string;
  streamer: string;
  viewerCount: number;
  category: string;
  isPlaying: boolean;
  isLocal?: boolean;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  category: string;
  isPopular?: boolean;
}

export interface AutomatedInsight {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'critical';
  source: string;
  message: string;
}

export interface TaskStatus {
  id: string;
  name: string;
  progress: number; // 0-100
  status: 'idle' | 'running' | 'completed' | 'failed';
  eta?: string;
}

export interface GlobalState {
  chatMessages: ChatMessage[];
  channels: ChatChannel[];
  activeChannelId: string;
  streams: StreamSource[];
  activeStreamId: string;
  products: Product[];
  insights: AutomatedInsight[];
  tasks: TaskStatus[];
  userProfile: {
    name: string;
    email: string;
    avatar: string;
    balance: number;
  };
}
