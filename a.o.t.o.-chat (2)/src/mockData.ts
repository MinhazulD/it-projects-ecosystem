import { User, Message, Product, SystemLog } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr_admin',
    username: 'admin_sys',
    createdAt: '2026-01-15T12:00:00Z',
    totalSentLines: 412,
    simulatedBandwidth: 1420.5,
    isBot: true
  },
  {
    id: 'usr_vector_ops',
    username: 'vector_ops',
    createdAt: '2026-03-22T08:14:22Z',
    totalSentLines: 189,
    simulatedBandwidth: 3840.1,
    isBot: true
  },
  {
    id: 'usr_silicon_phantom',
    username: 'silicon_phantom',
    createdAt: '2026-05-10T19:45:00Z',
    totalSentLines: 94,
    simulatedBandwidth: 822.4,
    isBot: true
  },
  {
    id: 'usr_crypto_ghost',
    username: 'crypto_ghost',
    createdAt: '2026-06-01T23:58:12Z',
    totalSentLines: 231,
    simulatedBandwidth: 504.2,
    isBot: true
  }
];

export const INITIAL_WORLD_MESSAGES: Message[] = [
  {
    id: 'msg_w1',
    senderId: 'usr_admin',
    senderUsername: 'admin_sys',
    text: 'Welcome to A.O.T.O. (Anonymous Open Text Operations) chat core v4.9. All conversations here are broadcast to the open world node immediately. Zero cache, pure operations. Use the [Attach Data/Media] panel to broadcast payloads.',
    timestamp: '2026-06-20T04:15:00Z',
    recipientId: null
  },
  {
    id: 'msg_w2',
    senderId: 'usr_vector_ops',
    senderUsername: 'vector_ops',
    text: 'Just uploaded our sector telemetry grid format config. Anyone building decoders can parse this immediately.',
    timestamp: '2026-06-20T05:33:10Z',
    recipientId: null,
    file: {
      id: 'file_f1',
      name: 'sector_telemetry_schema.json',
      type: 'json',
      size: 4.8,
      content: JSON.stringify({
        node_id: "AOTO_NODE_099",
        frequency_mhz: 1420.405,
        matrix_encoding: "BASE85_STARK",
        active_channels: [12, 15, 88, 102],
        safety_status: "CRITICAL_REDUNDANCY",
        checksum: "0x8F36DE"
      }, null, 2)
    }
  },
  {
    id: 'msg_w3',
    senderId: 'usr_crypto_ghost',
    senderUsername: 'crypto_ghost',
    text: 'Did anyone capture the satellite pass over sector 9 this afternoon? I picked up a weird binary cluster in the L-band.',
    timestamp: '2026-06-20T06:01:22Z',
    recipientId: null
  },
  {
    id: 'msg_w4',
    senderId: 'usr_silicon_phantom',
    senderUsername: 'silicon_phantom',
    text: 'I have some physical hardware decodes ready for dispatch. Check out my catalog listings. Click [Contact Seller] on any item, and it will direct router a cryptographic private channel directly to me.',
    timestamp: '2026-06-20T07:12:05Z',
    recipientId: null
  },
  {
    id: 'msg_w5',
    senderId: 'usr_vector_ops',
    senderUsername: 'vector_ops',
    text: 'Here is an archival visual grab of our node terminal cluster setup. Fully monochrome hardware terminals running.',
    timestamp: '2026-06-20T07:44:30Z',
    recipientId: null,
    file: {
      id: 'file_f2',
      name: 'terminal_stack.png',
      type: 'image',
      size: 154.2,
      content: 'IMAGE_SIMULATION_BASE64_PLACEHOLDER'
    }
  }
];

export const INITIAL_PRIVATE_MESSAGES: Message[] = [
  {
    id: 'msg_p1',
    senderId: 'usr_admin',
    senderUsername: 'admin_sys',
    text: 'AOTO Operator, please be advised: do not reveal master node credentials in World Chat. Always test attachments in private threads first. Let me know if you need administrative root keys.',
    timestamp: '2026-06-20T04:20:00Z',
    recipientId: 'CURRENT_USER_PLACEHOLDER' // Will be substituted dynamically
  },
  {
    id: 'msg_p2',
    senderId: 'usr_silicon_phantom',
    senderUsername: 'silicon_phantom',
    text: 'Greetings. If you came from the E-Commerce tab: I accept raw crypto, hardware swaps, or reliable data sets. All hardware items are shipped in lead-shielded containers.',
    timestamp: '2026-06-20T07:15:00Z',
    recipientId: 'CURRENT_USER_PLACEHOLDER'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    title: 'AOTO Cybernetic Coprocessor v2',
    price: 450,
    description: 'Hardware crypto accelerator. Boosts matrix-decryption logic by 400%. Encased in a custom black steel structural heatsink. Raw high speed serial out.',
    sellerId: 'usr_silicon_phantom',
    sellerUsername: 'silicon_phantom',
    imageType: 'hardware',
    imagePresetColor: 'amber'
  },
  {
    // Admin Sys selling server keys/access or high-end decrypters
    id: 'prod_2',
    title: 'Decommissioned Decryptor Node Core',
    price: 1200,
    description: 'Military-grade FPGA processing blade. Configured with standard AOTO binary filters. Hand-soldered, includes 2x 10Gbps optic transceivers.',
    sellerId: 'usr_silicon_phantom',
    sellerUsername: 'silicon_phantom',
    imageType: 'device',
    imagePresetColor: 'zinc'
  },
  {
    id: 'prod_3',
    title: 'Custom AOTO Micro-Kernel OS Image',
    price: 85,
    description: 'Fully stripped, custom compiled Linux micro-kernel optimized strictly for telemetry and packet filtration. Pure text-console. Binary package payload.',
    sellerId: 'usr_admin',
    sellerUsername: 'admin_sys',
    imageType: 'software',
    imagePresetColor: 'slate'
  },
  {
    id: 'prod_4',
    title: 'Encrypted Regional Database Index (Raw JSON)',
    price: 250,
    description: 'Archive of filtered telemetry grids from Sector-4 satellite passes. Contains structural telemetry, sector nodes coordinate mappings, and frequency grids.',
    sellerId: 'usr_vector_ops',
    sellerUsername: 'vector_ops',
    imageType: 'data',
    imagePresetColor: 'amber'
  }
];

export const INITIAL_SYSTEM_LOGS: SystemLog[] = [
  {
    id: 'log_1',
    type: 'system',
    message: 'Decryption core v4.9 initialized.',
    timestamp: '2026-06-20T04:00:00Z'
  },
  {
    id: 'log_2',
    type: 'system',
    message: 'Port 3000 opened. Handshake listener bound to host 0.0.0.0.',
    timestamp: '2026-06-20T04:01:05Z'
  },
  {
    id: 'log_3',
    type: 'success',
    message: 'Authentication protocol secured. RSA key size: 4096-bit.',
    timestamp: '2026-06-20T04:02:10Z'
  },
  {
    id: 'log_4',
    type: 'data',
    message: 'Preset databases cached. Users loaded: 4 bots, Messages: 5.',
    timestamp: '2026-06-20T04:05:00Z'
  },
  {
    id: 'log_5',
    type: 'alert',
    message: 'Anomalous telemetry packet detected from node [142.250.72.14] - filtered.',
    timestamp: '2026-06-20T05:22:14Z'
  }
];

export const BOT_RESPONSES: { [botUsername: string]: string[] } = {
  admin_sys: [
    "Instruction acknowledged. Remember that telemetry matrix files should always conform to JSON structure.",
    "Master node status is steady. All channels nominal.",
    "Encryption keys have been cycled. Ensure your terminal has saved the latest operational parameters.",
    "I am auditing current lines sent. Good work keeping logs clean.",
    "The satellite pass is at 0400 UTC tomorrow. Stay updated."
  ],
  vector_ops: [
    "That alignment looks perfect on the spectrum visualizer. Transferring matrix coefficients...",
    "I'm tracking three additional node frequencies. Listing coordinates shortly.",
    "JSON parsing succeeds on standard node blocks. Keep up the high bandwidth transfers.",
    "Copy that. Initiating a background ping test on all active terminals.",
    "Sector-4 file is complete. Ready for integration."
  ],
  silicon_phantom: [
    "Hardware inquiries can be finalized on standard crypto grids. Let me know when you need tracking identifiers.",
    "My supplies are limited. Custom decodes take about 48 hours for lead-shield wrapping.",
    "No paperwork. No tracking. Pure physical delivery. We operate strictly in dark layers.",
    "That coprocessor relies on a 5V logic line. Make sure your custom bus supports it.",
    "Agreed. Safe operations."
  ],
  crypto_ghost: [
    "I've set up a dynamic packet analyzer. Finding neat correlations in the L-band noise.",
    "The frequency matches standard telemetry beacons. Nothing to worry about yet.",
    "Did you verify the checksum block? Sometimes the atmospheric noise flips bit-7.",
    "Interesting data cluster. I am running standard decryption iterations on the vector payload.",
    "Staying anonymous is the only rule. Happy hunting."
  ]
};
