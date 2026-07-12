import { ChatChannel, ChatMessage, Product, StreamSource, AutomatedInsight, TaskStatus } from '../types';

export const INITIAL_CHANNELS: ChatChannel[] = [
  { id: 'general', name: 'general-chat', type: 'channel' },
  { id: 'dev-lounge', name: 'developer-lounge', type: 'channel' },
  { id: 'marketplace', name: 'shop-deals-discussion', type: 'channel', unreadCount: 2 },
  { id: 'alerts', name: 'automation-feed', type: 'channel' },
  { id: 'alice', name: 'Alice (Core Dev)', type: 'dm' },
  { id: 'bob', name: 'Bob (Product Lead)', type: 'dm' },
  { id: 'clara', name: 'Clara (AI Integrator)', type: 'dm' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    title: 'AOTO Cyber-Viper Neural Link',
    price: 1299,
    rating: 4.9,
    reviewsCount: 142,
    image: 'neural_link',
    description: 'Direct-to-brain high-bandwidth neural interface optimized for live streaming and optimistic subsecond transactions.',
    category: 'Hardware',
    isPopular: true,
  },
  {
    id: 'prod-2',
    title: 'TealFlux Audio Deck',
    price: 349,
    rating: 4.8,
    reviewsCount: 89,
    image: 'audio_deck',
    description: 'Custom latency-free digital mixing console styled with neon Cyber Teal backlit rotary encoders.',
    category: 'Hardware',
  },
  {
    id: 'prod-3',
    title: 'Optimistic UI Framer Bundle',
    price: 49,
    rating: 4.7,
    reviewsCount: 312,
    image: 'ui_bundle',
    description: 'A rich library of pre-compiled micro-animations, layout stabilizers, and predictive transition cards.',
    category: 'Software',
    isPopular: true,
  },
  {
    id: 'prod-4',
    title: 'Federated Dev Kit',
    price: 199,
    rating: 4.6,
    reviewsCount: 64,
    image: 'dev_kit',
    description: 'Full stack micro-frontend routing template designed with cross-subdomain postMessage integrations.',
    category: 'Software',
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: {
      name: 'Alice (Core Dev)',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
      role: 'Staff Engineer',
      isOnline: true,
    },
    content: 'Just deployed the main index module for the Chat subdomain! The WebSockets handshake feels incredibly responsive.',
    timestamp: '11:00 AM',
    channelId: 'general',
  },
  {
    id: 'msg-2',
    sender: {
      name: 'Bob (Product Lead)',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
      role: 'Product Owner',
      isOnline: true,
    },
    content: 'Awesome Alice! @Clara can you verify the schema.org product metadata for the new neural links is rendering correctly on shop.aoto.app?',
    timestamp: '11:02 AM',
    channelId: 'general',
  },
  {
    id: 'msg-3',
    sender: {
      name: 'Clara (AI Integrator)',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
      role: 'AI Researcher',
      isOnline: true,
    },
    content: 'Checking now. The JSON-LD injection looks pristine. By the way, check out this code snippet we are using to orchestrate the cross-domain session synchronization:',
    timestamp: '11:03 AM',
    channelId: 'dev-lounge',
    codeBlock: {
      language: 'typescript',
      code: `// Secure cross-subdomain event broker
window.addEventListener('message', (event) => {
  if (!event.origin.endsWith('aoto.app')) return;
  const { type, payload } = event.data;
  if (type === 'SSO_STATE_CHANGED') {
    updateGlobalAuthState(payload);
  }
});`,
    },
  },
  {
    id: 'msg-4',
    sender: {
      name: 'System Bot',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=120',
      role: 'Automated Agent',
      isOnline: true,
    },
    content: '🔥 High demand detected on AOTO Cyber-Viper Neural Link! 15 checkouts processed in the last 2 minutes.',
    timestamp: '11:04 AM',
    channelId: 'marketplace',
    sharedProduct: INITIAL_PRODUCTS[0],
  },
];

export const INITIAL_STREAMS: StreamSource[] = [
  {
    id: 'stream-1',
    title: 'AOTO Live Keynote: Federated Micro-Frontends in 2026',
    streamer: 'Alice (Core Dev)',
    viewerCount: 4203,
    category: 'Technology',
    isPlaying: true,
  },
  {
    id: 'stream-2',
    title: 'Designing Latency-Free Audio Systems with WebRTC',
    streamer: 'Clara (AI Integrator)',
    viewerCount: 1240,
    category: 'Creative Tech',
    isPlaying: false,
  },
  {
    id: 'stream-3',
    title: 'Live Q&A: Scaling Subdomain Cookies & SSO',
    streamer: 'Bob (Product Lead)',
    viewerCount: 812,
    category: 'Engineering',
    isPlaying: false,
  },
];

export const INITIAL_INSIGHTS: AutomatedInsight[] = [
  {
    id: 'ins-1',
    timestamp: '11:00:05',
    type: 'success',
    source: 'SSO Engine',
    message: 'Global unified SSO session established across 5 subdomains for cnissengabriel@gmail.com.',
  },
  {
    id: 'ins-2',
    timestamp: '11:02:14',
    type: 'info',
    source: 'WebRTC Router',
    message: 'Stream Center negotiated low-latency WebRTC channel via TURN servers in 14ms.',
  },
  {
    id: 'ins-3',
    timestamp: '11:04:30',
    type: 'warning',
    source: 'Shop Crawlers',
    message: 'Aggressive crawler traffic detected on shop.aoto.app/products/neural-link. Schema ratings loaded.',
  },
];

export const INITIAL_TASKS: TaskStatus[] = [
  {
    id: 'task-1',
    name: 'Sync Subdomain Session Keys',
    progress: 100,
    status: 'completed',
  },
  {
    id: 'task-2',
    name: 'Render Product JSON-LD Metadata',
    progress: 100,
    status: 'completed',
  },
  {
    id: 'task-3',
    name: 'Optimize WebRTC Video Transcoding',
    progress: 45,
    status: 'running',
    eta: '3m 15s',
  },
  {
    id: 'task-4',
    name: 'Warm LLM Cache for Natural Queries',
    progress: 80,
    status: 'running',
    eta: '45s',
  },
];
