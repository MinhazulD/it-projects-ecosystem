import { Message, PrivateMessage, SystemLog, User } from './types';

// Simple helper to generate relative timestamps
const minsAgo = (mins: number) => Date.now() - mins * 60 * 1000;

export const defaultUsers: User[] = [
  {
    id: 'usr-operator-01',
    username: 'Root_Operator',
    registeredAt: minsAgo(120),
    totalMessages: 432,
    bandwidthConsumed: 1845,
  },
  {
    id: 'usr-cipher-X',
    username: 'Cipher_X',
    registeredAt: minsAgo(90),
    totalMessages: 124,
    bandwidthConsumed: 890,
  },
  {
    id: 'usr-node-404',
    username: 'Node_404',
    registeredAt: minsAgo(60),
    totalMessages: 57,
    bandwidthConsumed: 230,
  },
];

// Inline tiny B&W checkerboard patterns or minimal pixel art as Base64 to satisfy B&W downsampled requirement offline
export const mockB64Image =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAABmJLR0QA/wD/AP+gvaeTAAAAI0lEQVR4nO3BAQ0AAADCoPdPbQ43oAAAAAAAAAAAAAAAAAAAvgDymAABVv67qgAAAABJRU5CYII=';

// A cute custom icon for images if needed or grid SVG.
export const mockImageContent = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="white"/><stroke stroke="black" stroke-width="2"><line x1="10" y1="10" x2="90" y2="90"/><line x1="90" y1="10" x2="10" y2="90"/><rect x="25" y="25" width="50" height="50" fill="black"/><circle cx="50" cy="50" r="15" fill="white"/></stroke></svg>`;

export const defaultMessages: Message[] = [
  {
    id: 'msg-1',
    userId: 'usr-operator-01',
    username: 'Root_Operator',
    text: 'A.O.T.O. Chat is fully operational. System integrity intact. Standard transmission operations active. Safe offline storage validated.',
    timestamp: minsAgo(45),
  },
  {
    id: 'msg-2',
    userId: 'usr-cipher-X',
    username: 'Cipher_X',
    text: 'Broadcasted the transmission matrix package for testing. Uploaded clean configuration parameters.',
    timestamp: minsAgo(30),
    file: {
      id: 'file-json-1',
      name: 'transmission_matrix.json',
      type: 'json',
      sizeKb: 2.4,
      timestamp: minsAgo(30),
      senderUsername: 'Cipher_X',
      content: JSON.stringify(
        {
          version: '1.0.4-beta',
          port: 3000,
          protocol: 'AOTO-T1',
          nodes: ['127.0.0.1', '192.168.1.100'],
          encryption_keys: ['0xFFEDB8', '0x2213AB'],
          operational_status: 'SUCCESS',
        },
        null,
        2
      ),
    },
  },
  {
    id: 'msg-3',
    userId: 'usr-node-404',
    username: 'Node_404',
    text: 'Shared a minimal black-and-white grid pattern image. Confirm if downsampled visual displays properly next turn.',
    timestamp: minsAgo(15),
    file: {
      id: 'file-img-1',
      name: 'downsampled_grid.png',
      type: 'image',
      sizeKb: 14.2,
      timestamp: minsAgo(15),
      senderUsername: 'Node_404',
      content: mockB64Image,
    },
  },
  {
    id: 'msg-4',
    userId: 'usr-operator-01',
    username: 'Root_Operator',
    text: 'Here is the manual for standard network protocol commands. PDF compilation generated successfully.',
    timestamp: minsAgo(5),
    file: {
      id: 'file-pdf-1',
      name: 'aoto_manual_r3.pdf',
      type: 'pdf',
      sizeKb: 345,
      timestamp: minsAgo(5),
      senderUsername: 'Root_Operator',
      content: 'AOTO anonymous protocol guidelines: Rule 1: No tracking. Rule 2: Keep payloads structured.',
    },
  },
];

export const defaultPrivateMessages: PrivateMessage[] = [
  {
    id: 'pm-1',
    senderId: 'usr-operator-01',
    senderUsername: 'Root_Operator',
    receiverId: 'usr-cipher-X',
    receiverUsername: 'Cipher_X',
    text: 'Operational status of secondary secure lines?',
    timestamp: minsAgo(38),
  },
  {
    id: 'pm-2',
    senderId: 'usr-cipher-X',
    senderUsername: 'Cipher_X',
    receiverId: 'usr-operator-01',
    receiverUsername: 'Root_Operator',
    text: 'They are silent but clear. Persistence successfully mounted on local node clusters.',
    timestamp: minsAgo(35),
  },
  {
    id: 'pm-3',
    senderId: 'usr-node-404',
    senderUsername: 'Node_404',
    receiverId: 'usr-operator-01',
    receiverUsername: 'Root_Operator',
    text: 'Reporting connection anomaly in terminal cluster B. Resolved with manual buffer wipe.',
    timestamp: minsAgo(22),
  },
];

export const defaultSystemLogs: SystemLog[] = [
  {
    id: 'log-1',
    timestamp: minsAgo(120),
    type: 'SYSTEM',
    message: '[BOOT]: A.O.T.O. Chat kernel loaded sequentially.',
  },
  {
    id: 'log-2',
    timestamp: minsAgo(118),
    type: 'SYSTEM',
    message: '[BOOT]: Storage clusters synchronized. Free-tier LocalStorage protocol mounted.',
  },
  {
    id: 'log-3',
    timestamp: minsAgo(115),
    type: 'AUTH',
    message: '[AUTH]: Root_Operator successfully verified on node AOTO-01.',
  },
  {
    id: 'log-4',
    timestamp: minsAgo(90),
    type: 'AUTH',
    message: '[AUTH]: User Cipher_X registered and issued cryptographic token.',
  },
  {
    id: 'log-5',
    timestamp: minsAgo(60),
    type: 'AUTH',
    message: '[AUTH]: User Node_404 registered. Session attached to dynamic client port.',
  },
  {
    id: 'log-6',
    timestamp: minsAgo(45),
    type: 'CHAT',
    message: '[CHAT]: Root_Operator broadcasted transmission to [GLOBAL].',
  },
  {
    id: 'log-7',
    timestamp: minsAgo(30),
    type: 'DATA',
    message: '[DATA]: Cipher_X uploaded network diagnostic payload (transmission_matrix.json).',
  },
  {
    id: 'log-8',
    timestamp: minsAgo(15),
    type: 'DATA',
    message: '[DATA]: Node_404 uploaded downsampled grid view (downsampled_grid.png).',
  },
];
