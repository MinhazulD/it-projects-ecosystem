import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  MessageSquare, 
  Shield, 
  Package, 
  User, 
  Send, 
  Paperclip, 
  FileJson, 
  FileText, 
  Image as ImageIcon, 
  Download, 
  PlusCircle, 
  Globe, 
  Lock, 
  Trash2, 
  Cpu, 
  Activity, 
  Play, 
  Pause, 
  RefreshCw, 
  LogIn, 
  LogOut, 
  Code, 
  Check, 
  Search,
  ShoppingCart
} from 'lucide-react';
import { 
  User as UserType, 
  Message as MessageType, 
  Product as ProductType, 
  SystemLog as SystemLogType, 
  FileAttachment 
} from './types';
import { 
  INITIAL_USERS, 
  INITIAL_WORLD_MESSAGES, 
  INITIAL_PRIVATE_MESSAGES, 
  INITIAL_PRODUCTS, 
  INITIAL_SYSTEM_LOGS,
  BOT_RESPONSES
} from './mockData';

export default function App() {
  // --- 1. CORE APPLICATION STATE ---
  const [users, setUsers] = useState<UserType[]>(() => {
    const cached = localStorage.getItem('aoto_users');
    return cached ? JSON.parse(cached) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    const cached = localStorage.getItem('aoto_current_user');
    return cached ? JSON.parse(cached) : null;
  });

  const [messages, setMessages] = useState<MessageType[]>(() => {
    const cached = localStorage.getItem('aoto_messages');
    if (cached) return JSON.parse(cached);
    
    // Set placeholder ID matches on first load
    return INITIAL_WORLD_MESSAGES;
  });

  const [products, setProducts] = useState<ProductType[]>(() => {
    const cached = localStorage.getItem('aoto_products');
    return cached ? JSON.parse(cached) : INITIAL_PRODUCTS;
  });

  const [logs, setLogs] = useState<SystemLogType[]>(() => {
    const cached = localStorage.getItem('aoto_logs');
    return cached ? JSON.parse(cached) : INITIAL_SYSTEM_LOGS;
  });

  // --- UI Layout & Controls ---
  const [activeTab, setActiveTab] = useState<'world-chat' | 'private-chat' | 'shared-data' | 'ecommerce' | 'management-profile'>('world-chat');
  const [selectedPrivateUserId, setSelectedPrivateUserId] = useState<string>('usr_admin');
  const [centerTheme, setCenterTheme] = useState<'black' | 'white'>('black');
  
  // Inputs
  const [worldInput, setWorldInput] = useState('');
  const [privateInput, setPrivateInput] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown for Attach menu
  const [showAttachDropdown, setShowAttachDropdown] = useState(false);
  const [simulationActive, setSimulationActive] = useState(true);

  // E-commerce forms
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdDescription, setNewProdDescription] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<'hardware' | 'software' | 'data' | 'device'>('hardware');

  // Tracking Active Bot simulation trigger
  const [sessionStartTime] = useState<number>(Date.now());
  const [sessionDuration, setSessionDuration] = useState(0);

  // Scroll targets
  const worldChatEndRef = useRef<HTMLDivElement>(null);
  const privateChatEndRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // File system upload reference
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- 2. PERSISTENCE PERSIST SYNC ---
  useEffect(() => {
    localStorage.setItem('aoto_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('aoto_current_user', currentUser ? JSON.stringify(currentUser) : '');
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('aoto_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('aoto_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('aoto_logs', JSON.stringify(logs));
  }, [logs]);

  // Session Duration Counter
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionDuration(Math.floor((Date.now() - sessionStartTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionStartTime]);

  // Handle auto-scroll inside feeds
  useEffect(() => {
    if (activeTab === 'world-chat') {
      worldChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  useEffect(() => {
    if (activeTab === 'private-chat') {
      privateChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab, selectedPrivateUserId]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // --- 3. SYSTEM LOGGER UTILITY ---
  const addLog = (type: 'system' | 'data' | 'success' | 'alert', message: string) => {
    const newLog: SystemLogType = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      type,
      message,
      timestamp: new Date().toISOString()
    };
    setLogs(prev => [...prev.slice(-49), newLog]); // Cap history at last 50 entries
  };

  // --- 4. BACKWARDS COMPATIBLE INITIAL PRIVATE MESSAGES TRANSLATION ---
  // Ensure that on first load, private messages referencing 'CURRENT_USER_PLACEHOLDER' 
  // point to the actual logged-in user if they exist
  const getMappedPrivateMessages = () => {
    return messages.filter(m => {
      if (m.recipientId === null) return false;
      const targetUserId = currentUser ? currentUser.id : 'operator_guest';
      
      // Message is either sent by me to SelectedUser OR sent by SelectedUser to me
      const isMySent = m.senderId === targetUserId && m.recipientId === selectedPrivateUserId;
      const isMyReceived = m.senderId === selectedPrivateUserId && (m.recipientId === targetUserId || m.recipientId === 'CURRENT_USER_PLACEHOLDER');
      return isMySent || isMyReceived;
    });
  };

  // --- 5. AUTOMATED BACKGROUND CHAT SIMULATOR EYE ---
  useEffect(() => {
    if (!simulationActive) return;

    const interval = setInterval(() => {
      // Pick a random bot
      const bots = users.filter(u => u.isBot);
      if (bots.length === 0) return;
      const randomBot = bots[Math.floor(Math.random() * bots.length)];

      // Decide event channel
      const roll = Math.random();
      if (roll < 0.45) {
        // Post World message
        const pool = BOT_RESPONSES[randomBot.username] || [
          "Operational telemetry synchronised.", 
          "Data segment active on frequency 1420MHz.",
          "Checksum validation complete."
        ];
        const text = pool[Math.floor(Math.random() * pool.length)];
        
        const newMsg: MessageType = {
          id: 'msg_sim_' + Date.now(),
          senderId: randomBot.id,
          senderUsername: randomBot.username,
          text,
          timestamp: new Date().toISOString(),
          recipientId: null
        };
        
        setMessages(prev => [...prev, newMsg]);
        addLog('data', `World message received from node [${randomBot.username}]`);
        
        // Slightly increment bot statistics
        setUsers(prevUsers => prevUsers.map(u => {
          if (u.id === randomBot.id) {
            return {
              ...u,
              totalSentLines: u.totalSentLines + 1,
              simulatedBandwidth: parseFloat((u.simulatedBandwidth + 0.8).toFixed(1))
            };
          }
          return u;
        }));

      } else if (roll < 0.70 && currentUser) {
        // Send a direct private message to the user
        const pool = [
          `Operator ${currentUser.username}, confirm telemetry integrity.`,
          "I have archived data slices ready if your catalog node is configured.",
          "Do you require assistance decoding regional telemetry blocks?",
          "AOTO matrix routing looks clean today. Security is green.",
          "Sent you the handshake parameters. Verify on private logs."
        ];
        const text = pool[Math.floor(Math.random() * pool.length)];
        
        const newMsg: MessageType = {
          id: 'msg_sim_' + Date.now(),
          senderId: randomBot.id,
          senderUsername: randomBot.username,
          text,
          timestamp: new Date().toISOString(),
          recipientId: currentUser.id
        };
        
        setMessages(prev => [...prev, newMsg]);
        addLog('alert', `Private secure tunnel event from node [${randomBot.username}]`);

      } else {
        // Generate random infrastructure log event
        const systemEvents = [
          { type: 'system', msg: `Node heartbeat check: [${randomBot.username}] synced.` },
          { type: 'alert', msg: `Infringement attempt logged near port 5173. Closed.` },
          { type: 'success', msg: `Telemetry matrices recalibrated: offset +0.024 Hz.` },
          { type: 'data', msg: `Product catalog refreshed. Active commodities: ${products.length} units.` },
        ];
        const evt = systemEvents[Math.floor(Math.random() * systemEvents.length)];
        addLog(evt.type as any, evt.msg);
      }

    }, 14000); // Trigger every 14 seconds to look lively but not flood the experience

    return () => clearInterval(interval);
  }, [simulationActive, users, currentUser, products.length]);

  // --- 6. AUTHENTICATION & REGISTRATION HANDLER ---
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUsername.trim()) {
      setAuthError('Username required');
      return;
    }
    const cleanUsername = authUsername.toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) {
      setAuthError('Minimal length: 3 alphanum chars');
      return;
    }

    setAuthError('');
    const existingUser = users.find(u => u.username.toLowerCase() === cleanUsername);

    if (existingUser) {
      // User exists - log them in instantly (password bypassed as requested: "just username and password... creates account instantly and logs in")
      setCurrentUser(existingUser);
      addLog('success', `OPERATIVE CONNECTED: [${existingUser.username}] verified via local cached RSA.`);
    } else {
      // Register new user instantly
      const newUser: UserType = {
        id: 'usr_' + Date.now(),
        username: cleanUsername,
        createdAt: new Date().toISOString(),
        totalSentLines: 0,
        simulatedBandwidth: 0.0,
        isBot: false
      };
      
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      addLog('success', `NEW ANONYMOUS OPERATIVE REGISTERED: [${newUser.username}] initialized.`);
    }

    setAuthUsername('');
    setAuthPassword('');
  };

  const handleLogout = () => {
    if (currentUser) {
      addLog('system', `OPERATIVE DISCONNECTED: [${currentUser.username}] closed channel.`);
    }
    setCurrentUser(null);
  };

  // --- 7. BROADCAST Payloads & World Text messages ---
  const handleSendWorldMessage = (fileAttachment?: FileAttachment) => {
    if (!worldInput.trim() && !fileAttachment) return;
    
    const sender = currentUser || {
      id: 'operator_guest',
      username: 'anonymous_operator',
      createdAt: new Date().toISOString(),
      totalSentLines: 0,
      simulatedBandwidth: 0
    };

    const newMsg: MessageType = {
      id: 'msg_w_' + Date.now(),
      senderId: sender.id,
      senderUsername: sender.username,
      text: worldInput,
      timestamp: new Date().toISOString(),
      recipientId: null,
      file: fileAttachment
    };

    setMessages(prev => [...prev, newMsg]);
    setWorldInput('');
    addLog('success', `World Broadcast completed: Node telemetry routed.`);

    // Update user stats
    if (currentUser) {
      const addedSize = fileAttachment ? fileAttachment.size : 0.2;
      setUsers(prev => prev.map(u => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            totalSentLines: u.totalSentLines + 1,
            simulatedBandwidth: parseFloat((u.simulatedBandwidth + addedSize).toFixed(1))
          };
        }
        return u;
      }));
      // Sync reference
      setCurrentUser(prev => {
        if (!prev) return null;
        return {
          ...prev,
          totalSentLines: prev.totalSentLines + 1,
          simulatedBandwidth: parseFloat((prev.simulatedBandwidth + addedSize).toFixed(1))
        };
      });
    }
  };

  // --- 8. SECURE SUITE PRIVATE P2P CHATS ---
  const handleSendPrivateMessage = (fileAttachment?: FileAttachment) => {
    if (!privateInput.trim() && !fileAttachment) return;
    if (!currentUser) {
      addLog('alert', 'Handshake blocked: Connection required for secure private channels.');
      return;
    }

    const newMsg: MessageType = {
      id: 'msg_p_' + Date.now(),
      senderId: currentUser.id,
      senderUsername: currentUser.username,
      text: privateInput,
      timestamp: new Date().toISOString(),
      recipientId: selectedPrivateUserId,
      file: fileAttachment
    };

    setMessages(prev => [...prev, newMsg]);
    setPrivateInput('');
    
    const recipient = users.find(u => u.id === selectedPrivateUserId);
    addLog('success', `Secured tunnel data pushed to [${recipient?.username || 'unknown_node'}]`);

    // Dynamic response delay if sending to a bot!
    const targetBot = users.find(u => u.id === selectedPrivateUserId && u.isBot);
    if (targetBot) {
      setTimeout(() => {
        const botPool = BOT_RESPONSES[targetBot.username] || ["Handshake confirmed.", "Frame received."];
        const replyText = botPool[Math.floor(Math.random() * botPool.length)];
        const replyMsg: MessageType = {
          id: 'msg_sim_reply_' + Date.now(),
          senderId: targetBot.id,
          senderUsername: targetBot.username,
          text: replyText,
          timestamp: new Date().toISOString(),
          recipientId: currentUser.id
        };
        setMessages(prev => [...prev, replyMsg]);
        addLog('alert', `Encrypted reply received from node [${targetBot.username}]`);
      }, 1500 + Math.random() * 1500);
    }

    // Update statistics
    const addedSize = fileAttachment ? fileAttachment.size : 0.1;
    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          totalSentLines: u.totalSentLines + 1,
          simulatedBandwidth: parseFloat((u.simulatedBandwidth + addedSize).toFixed(1))
        };
      }
      return u;
    }));
    setCurrentUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        totalSentLines: prev.totalSentLines + 1,
        simulatedBandwidth: parseFloat((prev.simulatedBandwidth + addedSize).toFixed(1))
      };
    });
  };

  // --- 9. PRODUCT MARKET LISTING CREATOR ---
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdTitle.trim() || !newProdPrice.trim() || !newProdDescription.trim()) return;
    if (!currentUser) return;

    const newProd: ProductType = {
      id: 'prod_' + Date.now(),
      title: newProdTitle,
      price: parseFloat(newProdPrice) || 0,
      description: newProdDescription,
      sellerId: currentUser.id,
      sellerUsername: currentUser.username,
      imageType: newProdCategory,
      imagePresetColor: ['amber', 'zinc', 'slate'][Math.floor(Math.random() * 3)] as any
    };

    setProducts(prev => [newProd, ...prev]);
    setShowProductModal(false);
    setNewProdTitle('');
    setNewProdPrice('');
    setNewProdDescription('');
    addLog('success', `CATALOG COMMODITY INSERTED: Operative [${currentUser.username}] listed '${newProd.title}' for ${newProd.price} credits.`);
  };

  // --- 10. REAL FILE SYSTEM HANDLER OR SIMULATOR ACTIONS ---
  const triggerSimulationAttachment = (type: 'image' | 'json' | 'document') => {
    setShowAttachDropdown(false);
    
    let fileAttachment: FileAttachment;

    if (type === 'image') {
      fileAttachment = {
        id: 'file_' + Date.now(),
        name: 'thermal_scan_matrix_' + Math.floor(Math.random() * 899 + 100) + '.png',
        type: 'image',
        size: 112.5,
        content: 'IMAGE_SIMULATION_BASE64_PLACEHOLDER'
      };
    } else if (type === 'json') {
      const generatedCoords = {
        vector: "AOTO-VEC-" + Math.floor(Math.random() * 8999 + 1000),
        spectral_decay: parseFloat((Math.random() * 1.5).toFixed(4)),
        uplink_locked: true,
        calibrated_points: [
          parseFloat((Math.random() * 90).toFixed(3)),
          parseFloat((Math.random() * 180).toFixed(3))
        ]
      };
      fileAttachment = {
        id: 'file_' + Date.now(),
        name: 'coordinate_packet_' + Math.floor(Math.random() * 899 + 100) + '.json',
        type: 'json',
        size: 1.2,
        content: JSON.stringify(generatedCoords, null, 2)
      };
    } else {
      fileAttachment = {
        id: 'file_' + Date.now(),
        name: 'AOTO_FIELD_MANUAL_' + Math.floor(Math.random() * 9 + 1) + '.pdf',
        type: 'document',
        size: 890.3,
        content: 'Anonymous Open Text Operations Field Manual Payload. Section 4: Physical storage masking. Section 5: Decoupled routing. Terminus absolute.'
      };
    }

    if (activeTab === 'world-chat') {
      handleSendWorldMessage(fileAttachment);
    } else if (activeTab === 'private-chat') {
      handleSendPrivateMessage(fileAttachment);
    }
  };

  // Real File Upload to verify complete multimedia capability
  const handleRealFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    const isImg = file.type.startsWith('image/');
    const isJson = file.name.endsWith('.json') || file.type === 'application/json';
    const resolvedType: 'image' | 'json' | 'document' = isImg ? 'image' : isJson ? 'json' : 'document';

    reader.onload = () => {
      const resultString = reader.result as string;
      const parsedSize = parseFloat((file.size / 1024).toFixed(1));

      const fileAttachment: FileAttachment = {
        id: 'file_real_' + Date.now(),
        name: file.name,
        type: resolvedType,
        size: parsedSize,
        content: resolvedType === 'json' ? resultString : (resolvedType === 'image' ? resultString : 'Document downloaded successfully: ' + file.name)
      };

      if (activeTab === 'world-chat') {
        handleSendWorldMessage(fileAttachment);
      } else if (activeTab === 'private-chat') {
        handleSendPrivateMessage(fileAttachment);
      }
      
      addLog('data', `File successfully ingested from local computer: ${file.name} (${parsedSize} KB)`);
    };

    if (resolvedType === 'json' || resolvedType === 'document') {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
    
    setShowAttachDropdown(false);
  };

  // Simulate file download trigger
  const triggerDownload = (file: FileAttachment) => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog('success', `Exported content file [${file.name}] initiated.`);
  };

  // Router handler from E-commerce Marketplace to the Seller's dynamic private chat session
  const initiateContactSeller = (sellerId: string, sellerUsername: string, productTitle: string, productPrice: number) => {
    if (!currentUser) {
      addLog('alert', 'Credentials unauthorized. Please register in left sidebar before contacting sellers.');
      setActiveTab('world-chat');
      return;
    }
    
    // Switch to Private tab
    setActiveTab('private-chat');
    // Select Seller
    setSelectedPrivateUserId(sellerId);
    // Populate draft message
    setPrivateInput(`[MARKETPLACE HANDSHAKE] Telemetry inquiry for product block: "${productTitle}" listed at [${productPrice} AOTO Credits]. Verification token prepared.`);
    addLog('system', `Routing Cryptographic stream with seller [${sellerUsername}] regarding item '${productTitle}'`);
  };

  // Reset Admin stats
  const handleResetLogs = () => {
    setLogs(INITIAL_SYSTEM_LOGS.slice(0, 3));
    addLog('system', 'System terminal history initialized by Administrator.');
  };

  // Extract all files globally shared across state
  const getAllSharedFiles = () => {
    const list: { file: FileAttachment, senderUsername: string, timestamp: string }[] = [];
    messages.forEach(m => {
      if (m.file) {
        list.push({
          file: m.file,
          senderUsername: m.senderUsername,
          timestamp: m.timestamp
        });
      }
    });
    return list.filter(item => {
      if (!searchQuery) return true;
      return item.file.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
             item.senderUsername.toLowerCase().includes(searchQuery.toLowerCase());
    });
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0a0f1d] selection:bg-amber-600 selection:text-white font-sans text-stone-200">
      
      {/* HEADER BAR AND BRANDING */}
      <header className="flex items-center justify-between px-6 py-4.5 bg-[#0d1527] border-b border-[#2d2217]/50 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="p-2 border bg-[#111] border-amber-600/70 text-amber-500 rounded-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-widest text-amber-500 font-mono">
              A.O.T.O. CHAT
            </h1>
            <p className="text-[10px] uppercase tracking-wider text-amber-600/70 font-mono">
              Anonymous Open Text Operations // Node Alpha
            </p>
          </div>
        </div>

        {/* Global Operational Metrics */}
        <div className="hidden md:flex items-center space-x-8 font-mono text-[11px] text-stone-400">
          <div className="flex items-center space-x-2">
            <Activity className="w-3.5 h-3.5 text-amber-600 glow-amber" />
            <span>STREAM STATE:</span>
            <span className="text-green-500 uppercase font-bold">ONLINE</span>
          </div>
          <div className="bg-[#141b2c] border border-amber-900/30 px-3 py-1 text-xs flex items-center space-x-2 rounded-sm text-stone-300">
            <span className="text-[10px] text-amber-600 font-bold">ACTIVE REGISTRATION ID:</span>
            <span className="font-bold text-amber-500">
              {currentUser ? `@${currentUser.username}` : '[GUEST MODE]'}
            </span>
          </div>
          <div className="flex items-center space-x-1.5 text-[10px] uppercase border border-stone-800 bg-[#090e1a] px-2.5 py-1 rounded-sm">
            <span>Center Canvas:</span>
            <button 
              onClick={() => setCenterTheme('black')} 
              className={`px-1.5 py-0.5 rounded-xs transition-colors ${centerTheme === 'black' ? 'bg-amber-600 text-[#090e1a] font-bold' : 'hover:bg-stone-800'}`}
              title="Switch Center Workspace to Stark Deep Dark Black"
            >
              DARK
            </button>
            <button 
              onClick={() => setCenterTheme('white')} 
              className={`px-1.5 py-0.5 rounded-xs transition-colors ${centerTheme === 'white' ? 'bg-amber-600 text-[#090e1a] font-bold' : 'hover:bg-stone-800'}`}
              title="Switch Center Workspace to Stark High-Contrast White"
            >
              LIGHT
            </button>
          </div>
        </div>
      </header>

      {/* THREE-PANEL CORE LAYOUT */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* ==========================================
            LEFT SIDEBAR: Brand, Login, Tabs
            Deep Dark Blue & Rich Golden Brown Accents
           ========================================== */}
        <aside className="w-64 flex flex-col justify-between bg-[#0d1527] border-r border-[#2a1f14] shrink-0 font-mono text-xs text-stone-300">
          
          <div className="p-4.5 space-y-5.5 overflow-y-auto">
            
            {/* Branding status box */}
            <div className="border border-amber-950 bg-[#10192e] p-3 rounded-sm space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider text-amber-500 border-b border-amber-950/70 pb-1.5">
                <span>IDENTITY MODULE</span>
                <span className="h-2 w-2 rounded-full bg-green-500 glow-amber" />
              </div>
              
              {currentUser ? (
                <div className="space-y-1">
                  <div className="font-bold text-stone-100 flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-amber-600" />
                    <span>@{currentUser.username}</span>
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Registered: {new Date(currentUser.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-[10px] text-amber-500/80 flex justify-between pt-1">
                    <span>Sent: {currentUser.totalSentLines} lines</span>
                    <span>Bandwidth: {currentUser.simulatedBandwidth} KB</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full mt-2 py-1 text-center bg-stone-900 border border-stone-800 hover:border-amber-700/50 hover:bg-stone-950 text-amber-500/95 transition-all uppercase text-[10px] tracking-wider rounded-xs font-bold"
                  >
                    Terminate Session
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAuth} className="space-y-2">
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-stone-400 mb-1">Operative Name</label>
                    <input 
                      type="text"
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      placeholder="e.g. operator_beta"
                      className="w-full bg-[#080d1a] border border-amber-900/40 text-stone-100 p-1.5 outline-none focus:border-amber-600 text-xs rounded-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-stone-400 mb-1">Pass-Key</label>
                    <input 
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#080d1a] border border-amber-900/40 text-stone-100 p-1.5 outline-none focus:border-amber-600 text-xs rounded-xs"
                    />
                  </div>
                  {authError && (
                    <div className="text-[10px] text-red-400 italic">
                      Error: {authError}
                    </div>
                  )}
                  <button 
                    type="submit"
                    className="w-full py-1.5 font-bold uppercase tracking-widest bg-amber-600 hover:bg-amber-700 text-[#0c1220] transition-colors rounded-xs flex items-center justify-center space-x-1"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login / Register</span>
                  </button>
                  <p className="text-[9px] text-[#867664] leading-normal italic text-center">
                    New identities are created instantly. No credentials stored externally.
                  </p>
                </form>
              )}
            </div>

            {/* NAVIGATION TABS SECTION */}
            <div className="space-y-1">
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#a88d65] mb-2 px-1">OPERATIONAL NODES</span>
              
              <button
                onClick={() => setActiveTab('world-chat')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xs transition-all ${
                  activeTab === 'world-chat' 
                    ? 'bg-amber-600 text-[#0c1220] font-bold' 
                    : 'hover:bg-[#121c34] text-stone-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4" />
                  <span className="font-bold tracking-wider">WORLD CHAT</span>
                </div>
                <span className={`text-[10px] px-1 py-0.5 font-mono ${activeTab === 'world-chat' ? 'bg-[#0c1220]/20 text-[#0c1220]' : 'bg-[#121c34]/80 text-[#a88d65]'}`}>
                  ALL
                </span>
              </button>

              <button
                onClick={() => setActiveTab('private-chat')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xs transition-all ${
                  activeTab === 'private-chat' 
                    ? 'bg-amber-600 text-[#0c1220] font-bold' 
                    : 'hover:bg-[#121c34] text-stone-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4" />
                  <span className="font-bold tracking-wider">PRIVATE CHAT</span>
                </div>
                <span className={`text-[10px] px-1 py-0.5 font-mono ${activeTab === 'private-chat' ? 'bg-[#0c1220]/20 text-[#0c1220]' : 'bg-[#121c34]/80 text-[#a88d65]'}`}>
                  P2P
                </span>
              </button>

              <button
                onClick={() => setActiveTab('shared-data')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xs transition-all ${
                  activeTab === 'shared-data' 
                    ? 'bg-amber-600 text-[#0c1220] font-bold' 
                    : 'hover:bg-[#121c34] text-stone-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <FileJson className="w-4 h-4" />
                  <span className="font-bold tracking-wider">SHARED DATA</span>
                </div>
                <span className={`text-[10px] px-1 py-0.5 font-mono ${activeTab === 'shared-data' ? 'bg-[#0c1220]/20 text-[#0c1220]' : 'bg-[#121c34]/80 text-[#a88d65]'}`}>
                  PAYLOADS
                </span>
              </button>

              <button
                onClick={() => setActiveTab('ecommerce')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xs transition-all ${
                  activeTab === 'ecommerce' 
                    ? 'bg-amber-600 text-[#0c1220] font-bold' 
                    : 'hover:bg-[#121c34] text-stone-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="font-bold tracking-wider">E-COMMERCE</span>
                </div>
                <span className={`text-[10px] px-1 py-0.5 font-mono ${activeTab === 'ecommerce' ? 'bg-[#0c1220]/20 text-[#0c1220]' : 'bg-[#121c34]/80 text-[#a88d65]'}`}>
                  MARKET
                </span>
              </button>

              <button
                onClick={() => setActiveTab('management-profile')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xs transition-all ${
                  activeTab === 'management-profile' 
                    ? 'bg-amber-600 text-[#0c1220] font-bold' 
                    : 'hover:bg-[#121c34] text-stone-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4" />
                  <span className="font-bold tracking-wider">ADMIN CORE</span>
                </div>
                <span className={`text-[10px] px-1 py-0.5 font-mono ${activeTab === 'management-profile' ? 'bg-[#0c1220]/20 text-[#0c1220]' : 'bg-[#121c34]/80 text-[#a88d65]'}`}>
                  STATS
                </span>
              </button>

            </div>

            {/* Simulated Live User Nodes list */}
            <div className="space-y-2 pt-2 border-t border-amber-950/40">
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#a88d65] px-1">ACTIVE NODES</span>
              <div className="space-y-1 mr-1">
                {users.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-1.5 hover:bg-[#111c33] rounded-xs text-[#cad5f1]">
                    <span className="flex items-center space-x-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${u.isBot ? 'bg-orange-600' : 'bg-green-500'}`} />
                      <span className="font-mono text-[11px]">@{u.username}</span>
                    </span>
                    <span className="text-[9px] text-[#8e9bb3] uppercase font-bold tracking-wide">
                      {u.isBot ? 'BOT_SYS' : 'LOCAL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* User Session Footer Indicator */}
          <div className="p-4 border-t border-[#2a1f14] bg-[#090e1a] text-[#867664] flex flex-col space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span>NODE CLUSTER:</span>
              <span className="font-bold text-[#b45309]">AOTO-0x8FF</span>
            </div>
            <div className="flex justify-between items-center text-[9px]">
              <span>SESSION RUNTIME:</span>
              <span className="font-bold font-mono text-amber-500">{sessionDuration}s</span>
            </div>
          </div>

        </aside>

        {/* ==========================================
            CENTRAL ACTIVE FEED AREA: Stark Monochrome
            Highly Contrasted, 1px/2px borders
           ========================================== */}
        <main className={`flex-1 flex flex-col h-full relative transition-colors ${
          centerTheme === 'black' ? 'bg-black text-[#f3f4f6]' : 'bg-white text-[#111111]'
        }`}>
          
          {/* Header metadata line inside stark central component */}
          <div className={`px-4.5 py-3 flex items-center justify-between border-b ${
            centerTheme === 'black' ? 'border-[#333333]' : 'border-stone-300'
          }`}>
            <div className="flex items-center space-x-3">
              <span className={`text-[11px] font-bold tracking-widest uppercase py-0.5 px-2 font-mono ${
                centerTheme === 'black' ? 'bg-stone-800 text-stone-100' : 'bg-stone-200 text-stone-900'
              }`}>
                {activeTab.replace('-', ' ')}
              </span>
              <div className="text-[10px] font-mono tracking-wider">
                {activeTab === 'world-chat' && `// BROADCAST_QUEUE: ${messages.filter(m => m.recipientId === null).length} items`}
                {activeTab === 'private-chat' && `// DIRECT SECURE ROUTE STATUS: SECURE`}
                {activeTab === 'shared-data' && `// INDEXED ATTACHMENTS GRID`}
                {activeTab === 'ecommerce' && `// REGISTERED COMMODITIES AVAILABLE`}
                {activeTab === 'management-profile' && `// CORE COMPILER STATISTICAL ENGINE`}
              </div>
            </div>

            {activeTab === 'private-chat' && currentUser && (
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold font-mono">Select Target Node:</span>
                <select 
                  value={selectedPrivateUserId}
                  onChange={(e) => setSelectedPrivateUserId(e.target.value)}
                  className={`px-2 py-1 text-xs font-mono rounded-xs focus:ring-1 focus:ring-amber-500 max-w-[150px] outline-none ${
                    centerTheme === 'black' 
                      ? 'bg-stone-900 text-[#f3f4f6] border border-stone-700' 
                      : 'bg-white text-stone-900 border border-stone-300'
                  }`}
                >
                  {users.filter(u => u.id !== currentUser.id).map(u => (
                    <option key={u.id} value={u.id}>@{u.username} {u.isBot ? '(BOT)' : '(LOCAL)'}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* =======================
              VIEW RENDERING ROUTING
             ======================= */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6">

            {/* --- TAB A: WORLD CHAT --- */}
            {activeTab === 'world-chat' && (
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className={`p-4.5 border mb-6 rounded-xs ${
                  centerTheme === 'black' ? 'border-[#333333] bg-[#111111]' : 'border-stone-200 bg-stone-50'
                }`}>
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-2 font-mono flex items-center space-x-1.5">
                    <Globe className="w-3.5 h-3.5 text-amber-500" />
                    <span>A.O.T.O. Public Telemetry Node Broadcast rules</span>
                  </h3>
                  <p className="text-[11px] leading-relaxed text-stone-400 font-mono">
                    You can broadcast any message, configuration array, text string, or binary representation here. Other operational nodes will automatically parse and reply in telemetry routines. Payload uploads display inline instantly.
                  </p>
                </div>

                {/* Messages feed */}
                <div className="space-y-3.5 min-h-[300px]">
                  {messages.filter(m => m.recipientId === null).map((m) => {
                    const isSystemAdmin = m.senderUsername === 'admin_sys';
                    return (
                      <div 
                        key={m.id} 
                        className={`p-3 border-stark rounded-xs transition-all ${
                          centerTheme === 'black'
                            ? (isSystemAdmin ? 'bg-zinc-950 border-stone-800' : 'bg-black border-stone-900')
                            : (isSystemAdmin ? 'bg-stone-100 border-stone-400' : 'bg-white border-stone-200')
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider mb-2 border-b pb-1.5 border-dashed border-stone-700/30">
                          <span className="font-bold flex items-center space-x-1.5">
                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                            <span className={centerTheme === 'black' ? 'text-amber-500' : 'text-stone-900'}>
                              @{m.senderUsername}
                            </span>
                            {isSystemAdmin && (
                              <span className="text-[8px] bg-amber-600 text-[#0c1220] font-bold px-1 py-0.2 uppercase rounded-[2px]">SYS_ADM</span>
                            )}
                          </span>
                          <span className="text-stone-500">
                            {new Date(m.timestamp).toLocaleTimeString()}
                          </span>
                        </div>

                        {/* Text Content */}
                        {m.text && (
                          <p className="text-xs font-mono leading-relaxed break-words whitespace-pre-wrap">
                            {m.text}
                          </p>
                        )}

                        {/* File Payload Attachment */}
                        {m.file && renderAttachmentPayload(m.file)}

                      </div>
                    );
                  })}
                  <div ref={worldChatEndRef} />
                </div>
              </div>
            )}

            {/* --- TAB B: PRIVATE P2P CHATSECURE --- */}
            {activeTab === 'private-chat' && (
              <div className="max-w-4xl mx-auto">
                {!currentUser ? (
                  <div className={`p-8 border rounded-xs text-center space-y-4 ${
                    centerTheme === 'black' ? 'border-[#333333] bg-[#111111]' : 'border-stone-300 bg-stone-50'
                  }`}>
                    <Lock className="w-10 h-10 mx-auto text-amber-500" />
                    <h3 className="text-sm font-bold uppercase tracking-widest font-mono">CONNECTION REQUIRED</h3>
                    <p className="text-xs font-mono text-stone-400 max-w-sm mx-auto leading-relaxed">
                      You must authenticate on the left navigation panel so the cryptography engine can bind your user identity keys to the secure tunnel.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className={`p-3.5 border rounded-xs flex items-center justify-between font-mono ${
                      centerTheme === 'black' ? 'border-[#333333] bg-stone-900 text-stone-300' : 'border-stone-300 bg-stone-50 text-stone-800'
                    }`}>
                      <div className="flex items-center space-x-2">
                        <Lock className="w-4 h-4 text-amber-500 animate-pulse" />
                        <span className="text-xs font-bold uppercase">SECURED RSA TUNNEL</span>
                      </div>
                      <span className="text-[10px] text-amber-500 tracking-widest font-bold">
                        ACTIVE CHANNEL: @{currentUser.username} ↔ @{users.find(u => u.id === selectedPrivateUserId)?.username || 'unknown'}
                      </span>
                    </div>

                    <div className="space-y-3.5 min-h-[300px]">
                      {getMappedPrivateMessages().length === 0 ? (
                        <div className="py-20 text-center font-mono text-stone-500 text-xs italic">
                          No data exchanged in this encryption block yet. Initiate handshake payload.
                        </div>
                      ) : (
                        getMappedPrivateMessages().map((m) => {
                          const isMe = m.senderId === currentUser.id;
                          return (
                            <div 
                              key={m.id} 
                              className={`p-3 border-stark rounded-xs transition-all ${
                                isMe 
                                  ? (centerTheme === 'black' ? 'bg-stone-950 border-stone-750 text-stone-100' : 'bg-stone-50 border-stone-300 text-stone-900')
                                  : (centerTheme === 'black' ? 'bg-black border-stone-850 text-stone-300' : 'bg-white border-stone-200 text-stone-900')
                              }`}
                            >
                              <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider mb-2 border-b pb-1.5 border-dashed border-stone-700/30">
                                <span className="font-bold flex items-center space-x-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${isMe ? 'bg-green-500' : 'bg-amber-500'}`} />
                                  <span className={centerTheme === 'black' ? 'text-amber-500' : 'text-stone-900'}>
                                    @{m.senderUsername} {isMe && '(YOU)'}
                                  </span>
                                </span>
                                <span className="text-stone-500">
                                  {new Date(m.timestamp).toLocaleTimeString()}
                                </span>
                              </div>

                              {m.text && (
                                <p className="text-xs font-mono leading-relaxed break-words whitespace-pre-wrap">
                                  {m.text}
                                </p>
                              )}

                              {m.file && renderAttachmentPayload(m.file)}
                            </div>
                          );
                        })
                      )}
                      <div ref={privateChatEndRef} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --- TAB C: SHARED PAYLOADS METADATA --- */}
            {activeTab === 'shared-data' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider font-mono">SECURE ATTACHMENT GALLERY</h2>
                    <p className="text-xs font-mono text-stone-500">Files and telemetry matrices parsed from all world and private operational streams.</p>
                  </div>
                  
                  {/* Search utility */}
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-stone-500" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter files by name/node..."
                      className={`ps-9 pe-4 py-1.5 text-xs font-mono outline-none rounded-xs w-64 focus:border-amber-600 ${
                        centerTheme === 'black'
                          ? 'bg-stone-950 border border-stone-800 text-[#f3f4f6]'
                          : 'bg-stone-50 border border-stone-300 text-stone-900'
                      }`}
                    />
                  </div>
                </div>

                {getAllSharedFiles().length === 0 ? (
                  <div className="py-24 text-center border border-dashed rounded-xs font-mono text-stone-500 text-xs">
                    No matching payloads detected on system filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {getAllSharedFiles().map(({ file, senderUsername, timestamp }, idx) => {
                      return (
                        <div 
                          key={file.id + '_' + idx}
                          className={`p-4 border rounded-xs font-mono space-y-3.5 flex flex-col justify-between ${
                            centerTheme === 'black' 
                              ? 'bg-stone-950 border-stone-850' 
                              : 'bg-white border-stone-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-[9px] uppercase px-2 py-0.5 rounded-sm font-bold tracking-wider ${
                                file.type === 'image' ? 'bg-stone-800 text-amber-500' :
                                file.type === 'json' ? 'bg-[#152e15] text-[#4af04a]' :
                                'bg-[#291717] text-[#e04343]'
                              }`}>
                                {file.type}
                              </span>
                              <span className="text-[10px] text-stone-500">{file.size} KB</span>
                            </div>

                            <h4 className="text-xs font-bold truncate text-ellipsis tracking-wide" title={file.name}>
                              {file.name}
                            </h4>
                            
                            <p className="text-[10px] text-stone-400 mt-2">
                              Operative: <span className="text-amber-600 font-bold">@{senderUsername}</span>
                            </p>
                            <p className="text-[9px] text-stone-500">
                              Synced: {new Date(timestamp).toLocaleString()}
                            </p>
                          </div>

                          <div className={`p-2.5 rounded-sm border mb-4 truncate text-[10px] line-clamp-3 text-ellipsis ${
                            centerTheme === 'black' ? 'bg-black border-stone-900 text-stone-400' : 'bg-stone-100 border-stone-200 text-stone-700'
                          }`}>
                            {file.type === 'image' ? '[Binary base64 image data grid]' : file.content}
                          </div>

                          <div className="flex space-x-2 pt-2 border-t border-dashed border-stone-800">
                            <button
                              onClick={() => triggerDownload(file)}
                              className={`flex-1 py-1 px-2.5 text-[10px] uppercase font-bold tracking-wider flex items-center justify-center space-x-1.5 transition-colors ${
                                centerTheme === 'black'
                                  ? 'bg-stone-850 hover:bg-stone-800 text-stone-200'
                                  : 'bg-stone-200 hover:bg-stone-300 text-stone-900'
                              }`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(file.content);
                                addLog('success', `Payload text for [${file.name}] successfully copied to clipboard.`);
                              }}
                              className={`py-1 px-2.5 text-[10px] uppercase font-bold tracking-wider transition-colors ${
                                centerTheme === 'black'
                                  ? 'bg-stone-950 hover:bg-stone-900 border border-stone-800'
                                  : 'bg-white hover:bg-stone-100 border border-stone-300'
                              }`}
                            >
                              Copy Raw
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* --- TAB D: E-COMMERCE TELEMETRY MARKET --- */}
            {activeTab === 'ecommerce' && (
              <div className="max-w-6xl mx-auto space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest font-mono">A.O.T.O. CRYPTO ASSEMBLY & DATA MARKETPLACE</h2>
                    <p className="text-xs font-mono text-stone-500">Procure rare custom electronics, decrypted regional telemetry feeds, and optimized software kernels.</p>
                  </div>

                  {currentUser ? (
                    <button
                      onClick={() => setShowProductModal(true)}
                      className="px-3.5 py-1.5 font-bold uppercase tracking-wider text-xs font-mono bg-[#0d1527] border border-amber-600/75 hover:bg-[#141d33] text-amber-500 transition-colors flex items-center space-x-1.5 text-center shrink-0"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>List Commodity</span>
                    </button>
                  ) : (
                    <span className="text-[10px] font-mono italic text-[#a37e58] tracking-widest">
                      // AUTH REQUIRED TO LIST COMMODITY
                    </span>
                  )}
                </div>

                {products.length === 0 ? (
                  <div className="py-24 text-center border rounded-xs font-mono text-stone-500 text-xs">
                    Commodity catalog indexes are empty.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {products.map((p) => {
                      return (
                        <div 
                          key={p.id}
                          className={`p-4 border rounded-xs flex flex-col justify-between font-mono space-y-4 ${
                            centerTheme === 'black' 
                              ? 'bg-stone-950 border-stone-800' 
                              : 'bg-white border-stone-300'
                          }`}
                        >
                          <div>
                            {/* Graphic simulation block */}
                            <div className={`h-28 w-full border flex flex-col justify-center items-center relative overflow-hidden mb-3.5 p-2 ${
                              centerTheme === 'black' 
                                ? 'bg-black border-dashed border-stone-800' 
                                : 'bg-stone-100 border-dashed border-stone-300'
                            }`}>
                              <div className="absolute top-2 left-2 flex items-center space-x-1 text-[9px] text-stone-500 lowercase">
                                <Cpu className="w-3 h-3" />
                                <span>{p.imageType}_module</span>
                              </div>
                              <div className="absolute top-2 right-2 text-[10px] font-bold text-amber-500">
                                COMPONENT // #{p.id.split('_')[1]?.substr(0,4)}
                              </div>
                              
                              {/* Stark vector rendering of hardware/telemetry shape */}
                              <div className="space-y-1 text-center">
                                <div className={`font-bold text-[11px] tracking-widest px-2.5 py-1 uppercase border border-stone-850 rounded-xs bg-opacity-80 text-orange-500 ${
                                  p.imagePresetColor === 'amber' ? 'bg-amber-950/20 text-amber-500 border-amber-900/30' :
                                  p.imagePresetColor === 'zinc' ? 'bg-stone-900 text-stone-300 border-stone-700' :
                                  'bg-[#192437] text-blue-400 border-blue-900/30'
                                }`}>
                                  {p.imageType.toUpperCase()} PAYLOAD
                                </div>
                                <div className="text-[8px] text-stone-500 tracking-wider">
                                  STATUS: READY FOR TRANS_EXC
                                </div>
                              </div>
                            </div>

                            <div className="flex justify-between items-start gap-2">
                              <h3 className="text-xs font-bold tracking-wide uppercase leading-normal">
                                {p.title}
                              </h3>
                              <span className="text-xs font-bold px-2 py-0.5 bg-amber-600 text-[#0c1220] tracking-widest rounded-xs whitespace-nowrap">
                                {p.price} c.
                              </span>
                            </div>

                            <p className="text-[11px] text-stone-400 mt-2 leading-relaxed h-[66px] overflow-y-auto pr-1">
                              {p.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-dashed border-stone-850 space-y-2">
                            <div className="flex justify-between text-[10px] text-stone-500">
                              <span>Seller: <span className="text-amber-600 font-bold">@{p.sellerUsername}</span></span>
                              <span>P2P Protocol Cryptographic</span>
                            </div>

                            {/* Contact Seller Button - triggers direct private dynamic router link! */}
                            <button
                              onClick={() => initiateContactSeller(p.sellerId, p.sellerUsername, p.title, p.price)}
                              className={`w-full py-2 font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center space-x-1.5 ${
                                centerTheme === 'black'
                                  ? 'bg-stone-900 hover:bg-stone-850 text-amber-500 border border-amber-900/40'
                                  : 'bg-[#121a2c] hover:bg-[#1a253d] text-amber-500'
                              }`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Contact Seller</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* --- TAB E: MANAGEMENT PROFILE / ADMINISTRATIVE METRICS --- */}
            {activeTab === 'management-profile' && (
              <div className="max-w-4xl mx-auto space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Administrative Node Identity Card */}
                  <div className={`p-5 border rounded-xs font-mono space-y-4 ${
                    centerTheme === 'black' ? 'bg-[#0a0a0a] border-stone-800' : 'bg-stone-50 border-stone-300'
                  }`}>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 border-b pb-2 border-stone-850 flex items-center space-x-2">
                      <Terminal className="w-4 h-4 text-amber-500" />
                      <span>OPERATIVE DIAGNOSTIC STATUS</span>
                    </h3>

                    {currentUser ? (
                      <div className="space-y-3.5 text-xs">
                        <div className="flex justify-between border-b border-stone-900 pb-1.5">
                          <span className="text-stone-400">OPERATOR ALIAS:</span>
                          <span className="font-bold text-stone-100">@{currentUser.username}</span>
                        </div>
                        <div className="flex justify-between border-b border-stone-900 pb-1.5">
                          <span className="text-stone-400">REGISTRATION SPEC:</span>
                          <span className="font-bold">{new Date(currentUser.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between border-b border-stone-900 pb-1.5">
                          <span className="text-stone-400">GLOBAL PAYLOAD MATRIX:</span>
                          <span className="font-bold text-green-400">ACTIVE REGISTRY</span>
                        </div>
                        <div className="flex justify-between border-b border-stone-900 pb-1.5">
                          <span className="text-stone-400">TOTAL STRINGS BROADCAST:</span>
                          <span className="font-bold text-amber-500">{currentUser.totalSentLines} lines</span>
                        </div>
                        <div className="flex justify-between border-b border-stone-900 pb-1.5">
                          <span className="text-stone-400">ESTIMATED BANDWIDTH ALLOC:</span>
                          <span className="font-bold text-amber-500">{currentUser.simulatedBandwidth} / 10000.0 KB</span>
                        </div>
                        
                        {/* Progress Bar representation */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-stone-500">
                            <span>BANDWIDTH DUPLEX CAPACITY:</span>
                            <span>{((currentUser.simulatedBandwidth / 10000) * 100).toFixed(4)}%</span>
                          </div>
                          <div className="h-2 w-full bg-stone-900 border border-stone-850 rounded-xs overflow-hidden">
                            <div 
                              className="h-full bg-amber-600 transition-all duration-300" 
                              style={{ width: `${Math.min(100, (currentUser.simulatedBandwidth / 10000) * 100)}%` }}
                            />
                          </div>
                        </div>

                        <div className="p-3 bg-stone-900/70 border border-[#2a1d0f] rounded-xs text-[10px] text-[#cca574] leading-relaxed">
                          Your duplex parameters are configured dynamically using modern LocalStorage parameters. Session data remains 100% private to your local computer container.
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center text-stone-500 text-xs italic">
                        Node Guest. Register an operative profile in left navigation area to calibrate diagnostic models.
                      </div>
                    )}
                  </div>

                  {/* Node Network Diagnostics */}
                  <div className={`p-5 border rounded-xs font-mono space-y-4 ${
                    centerTheme === 'black' ? 'bg-[#0a0a0a] border-stone-800' : 'bg-stone-50 border-stone-300'
                  }`}>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 border-b pb-2 border-stone-850 flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-amber-500" />
                      <span>A.O.T.O. INFRASTRUCTURE STATISTICS</span>
                    </h3>

                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="p-3 bg-stone-950 border border-stone-900 rounded-xs text-center">
                          <div className="text-[10px] text-stone-500 uppercase">ACTIVE OPERATIVES</div>
                          <div className="text-lg font-bold text-amber-500 mt-1">{users.length}</div>
                        </div>
                        <div className="p-3 bg-stone-950 border border-stone-900 rounded-xs text-center">
                          <div className="text-[10px] text-stone-500 uppercase">CHANNELS DETECTED</div>
                          <div className="text-lg font-bold text-amber-500 mt-1">2 [PUBLIC/P2P]</div>
                        </div>
                        <div className="p-3 bg-stone-950 border border-stone-900 rounded-xs text-center">
                          <div className="text-[10px] text-stone-500 uppercase">TOTAL SYSTEM LOGS</div>
                          <div className="text-lg font-bold text-amber-500 mt-1">{logs.length}</div>
                        </div>
                        <div className="p-3 bg-stone-950 border border-stone-900 rounded-xs text-center">
                          <div className="text-[10px] text-stone-500 uppercase">TELEMETRY PRODUCTS</div>
                          <div className="text-lg font-bold text-amber-500 mt-1">{products.length}</div>
                        </div>
                      </div>

                      {/* Simulation Controls */}
                      <div className="p-3.5 bg-stone-950 border border-stone-900 rounded-xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] uppercase text-stone-300">Passive Operative Activity simulator:</span>
                          <span className={`h-2.5 w-2.5 rounded-full ${simulationActive ? 'bg-green-500 glow-amber' : 'bg-stone-700'}`} />
                        </div>
                        <p className="text-[10px] text-stone-500 leading-normal">
                          When active, synthetic background operatives will automatically sync telemetry databases, list commodities, and broadcast encryption keys periodically to allow seamless physical dry-runs.
                        </p>
                        <div className="flex space-x-2 pt-1">
                          <button
                            onClick={() => {
                              setSimulationActive(!simulationActive);
                              addLog('system', `Activity simulation parameters set to: ${!simulationActive ? 'ACTIVE' : 'OFFLINE'}`);
                            }}
                            className={`flex-1 py-1.5 px-3 rounded-xs text-[10px] uppercase font-bold tracking-widest flex items-center justify-center space-x-1.5 transition-all ${
                              simulationActive 
                                ? 'bg-[#291212] hover:bg-[#3d1a1a] text-red-400 border border-red-950' 
                                : 'bg-[#122914] hover:bg-[#1a3d1d] text-green-400 border border-green-950'
                            }`}
                          >
                            {simulationActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            <span>{simulationActive ? 'Pause Simulator' : 'Activate Simulator'}</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Administration Master Reserver Panel */}
                <div className={`p-5 border rounded-xs font-mono space-y-3.5 ${
                  centerTheme === 'black' ? 'bg-[#0a000a] border-stone-800' : 'bg-stone-50 border-stone-300'
                }`}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center space-x-2">
                    <Trash2 className="w-4 h-4 text-red-500" />
                    <span>DESTRUCTIVE ADMINISTRATION PANEL</span>
                  </h3>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Clear local storage clusters and reset telemetry state arrays. Warning: This resets all custom e-commerce listings, registration profiles, and chat logs back to factory telemetry setups.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={handleResetLogs}
                      className="py-1 px-3.5 bg-stone-900 hover:bg-stone-950 text-stone-300 border border-stone-800 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-xs"
                    >
                      Cycle Terminal Event Logs
                    </button>
                    <button
                      onClick={() => {
                        window.localStorage.clear();
                        setUsers(INITIAL_USERS);
                        setCurrentUser(null);
                        setMessages(INITIAL_WORLD_MESSAGES);
                        setProducts(INITIAL_PRODUCTS);
                        setLogs(INITIAL_SYSTEM_LOGS);
                        addLog('success', 'Local storage blocks formatted. Node initialized to raw matrix presets successfully.');
                      }}
                      className="py-1 px-3.5 bg-[#2a1111] hover:bg-[#411b1b] text-red-500 border border-red-950 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-xs"
                    >
                      Factory Matrix Clear
                    </button>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* ==========================================
              BOTTOM INPUT UTILITY FOOTER BAR
             ========================================== */}
          {activeTab !== 'management-profile' && activeTab !== 'ecommerce' && activeTab !== 'shared-data' && (
            <div className={`p-4 border-t relative shrink-0 ${
              centerTheme === 'black' ? 'bg-black border-[#333333]' : 'bg-white border-stone-200'
            }`}>
              
              <div className="max-w-4xl mx-auto">
                <div className="relative flex items-center space-x-2">
                  
                  {/* File Attachment Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowAttachDropdown(!showAttachDropdown)}
                      className={`p-2.5 border transition-all hover:bg-opacity-85 text-xs font-bold font-mono tracking-wider text-center select-none flex items-center space-x-1.5 focus:outline-none rounded-xs ${
                        centerTheme === 'black'
                          ? 'bg-stone-900 hover:bg-stone-850 border-stone-750 text-amber-500'
                          : 'bg-stone-100 hover:bg-stone-200 border-stone-300 text-stone-900'
                      }`}
                      title="Attach synthetic telemetry mock document or upload own data files"
                    >
                      <Paperclip className="w-4 h-4" />
                      <span className="hidden sm:inline font-bold">Attach Payload</span>
                    </button>

                    {showAttachDropdown && (
                      <div className={`absolute bottom-12 left-0 w-64 border z-50 p-2.5 space-y-2 text-xs font-mono shadow-2xl rounded-xs ${
                        centerTheme === 'black' ? 'bg-stone-950 border-stone-850 text-stone-300' : 'bg-stone-50 border-stone-300 text-stone-900'
                      }`}>
                        <div className="text-[10px] text-stone-500 uppercase tracking-widest border-b pb-1 border-dashed border-stone-850">
                          PRESET TELEMETRY SYSTEMS
                        </div>
                        <button
                          onClick={() => triggerSimulationAttachment('image')}
                          className="w-full text-left p-1.5 hover:bg-amber-600/10 hover:text-amber-500 transition-colors flex items-center space-x-2"
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-stone-500" />
                          <span>Simulate Image (.png)</span>
                        </button>
                        <button
                          onClick={() => triggerSimulationAttachment('json')}
                          className="w-full text-left p-1.5 hover:bg-amber-600/10 hover:text-amber-500 transition-colors flex items-center space-x-2"
                        >
                          <FileJson className="w-3.5 h-3.5 text-stone-500" />
                          <span>Simulate Telemetry (.json)</span>
                        </button>
                        <button
                          onClick={() => triggerSimulationAttachment('document')}
                          className="w-full text-left p-1.5 hover:bg-amber-600/10 hover:text-amber-500 transition-colors flex items-center space-x-2"
                        >
                          <FileText className="w-3.5 h-3.5 text-stone-500" />
                          <span>Simulate Field Doc (.pdf)</span>
                        </button>

                        <div className="text-[10px] text-stone-500 uppercase tracking-widest border-t border-b pt-1.5 pb-1 mt-2.5 border-dashed border-stone-850">
                          UPLOAD FROM STORAGE
                        </div>

                        {/* Real file upload trigger */}
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full text-left p-1.5 hover:bg-amber-600/10 hover:text-amber-500 transition-colors flex items-center space-x-2"
                        >
                          <UploadIcon className="w-3.5 h-3.5 text-stone-500" />
                          <span className="font-bold">Real Upload Browse...</span>
                        </button>
                        {/* Hidden input */}
                        <input 
                          type="file"
                          ref={fileInputRef}
                          onChange={handleRealFileUpload}
                          className="hidden"
                          accept="*"
                        />
                      </div>
                    )}
                  </div>

                  {/* Main text inputs corresponding to active tab flow */}
                  {activeTab === 'world-chat' ? (
                    <input 
                      type="text"
                      value={worldInput}
                      onChange={(e) => setWorldInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendWorldMessage()}
                      placeholder="Broadcast text or telemetry arrays to World Chat node..."
                      className={`flex-1 p-2.5 outline-none font-mono text-xs focus:ring-1 focus:ring-amber-500 rounded-sm ${
                        centerTheme === 'black'
                          ? 'bg-stone-900 border border-stone-800 text-[#f3f4f6]'
                          : 'bg-stone-50 border border-stone-300 text-stone-950'
                      }`}
                    />
                  ) : (
                    <input 
                      type="text"
                      value={privateInput}
                      onChange={(e) => setPrivateInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendPrivateMessage()}
                      placeholder="Enter cryptographic secure direct text stream segment..."
                      className={`flex-1 p-2.5 outline-none font-mono text-xs focus:ring-1 focus:ring-amber-500 rounded-sm ${
                        centerTheme === 'black'
                          ? 'bg-stone-910 border border-stone-800 text-[#f3f4f6]'
                          : 'bg-stone-50 border border-stone-300 text-stone-950'
                      }`}
                    />
                  )}

                  <button
                    onClick={() => {
                      if (activeTab === 'world-chat') {
                        handleSendWorldMessage();
                      } else {
                        handleSendPrivateMessage();
                      }
                    }}
                    className="p-2.5 font-bold uppercase tracking-widest text-[#0c1220] hover:bg-opacity-90 bg-amber-600 transition-colors rounded-xs flex items-center space-x-1"
                    title="Transmit data segment"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden md:inline font-mono text-xs">Transmit</span>
                  </button>

                </div>

                {/* Subtext info indicators */}
                <div className="flex justify-between items-center text-[9px] uppercase tracking-wider text-stone-500 font-mono mt-1 px-1">
                  <span>Routing: AOTO TLS 1.3 encryption</span>
                  <span>Payload attachment queue ready</span>
                </div>

              </div>

            </div>
          )}

        </main>

        {/* ==========================================
            RIGHT-SIDE PHYSICAL LOG: Live terminal streams
            Deep Dark Blue & Warm Amber Borders
           ========================================== */}
        <aside className="w-72 hidden lg:flex flex-col bg-[#0d1527] border-l border-[#2a1f14] shrink-0 font-mono text-xs">
          
          <div className="px-4.5 py-3 border-b border-amber-950/40 bg-[#090e1a] flex justify-between items-center">
            <div className="flex items-center space-x-1.5">
              <Terminal className="w-4 h-4 text-amber-500 animate-pulse" />
              <span className="font-bold text-amber-500 tracking-widest text-[11px]">SERVER TERMINAL</span>
            </div>
            
            <button
              onClick={() => {
                const logsString = logs.map(l => `[${l.timestamp}] [${l.type.toUpperCase()}]: ${l.message}`).join('\n');
                navigator.clipboard.writeText(logsString);
                addLog('success', 'Terminal audit string copied.');
              }}
              className="text-[9px] uppercase tracking-wider text-[#a88d65] hover:text-amber-500 flex items-center space-x-1"
              title="Copy all system events for raw local audit analysis"
            >
              <span className="font-bold">[AUDIT LOG]</span>
            </button>
          </div>

          {/* Terminal rows */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0d1527] relative">
            <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#070b14]/50 pointer-events-none" />
            
            {logs.map((row) => {
              const rowColor = 
                row.type === 'success' ? 'text-green-400' :
                row.type === 'alert' ? 'text-orange-400' :
                row.type === 'data' ? 'text-cyan-400' :
                'text-amber-500/70';

              return (
                <div key={row.id} className="leading-relaxed border-b border-[#291e13]/35 pb-1.5 transition-all hover:bg-stone-900/10">
                  <div className="flex justify-between items-center text-[9px] text-stone-500 mb-1">
                    <span>AOTO_{row.type.toUpperCase()}</span>
                    <span>{new Date(row.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className={`text-[11px] font-mono leading-relaxed break-all ${rowColor}`}>
                    &gt; {row.message}
                  </p>
                </div>
              );
            })}
            <div ref={logsEndRef} />
          </div>

          {/* Terminal dynamic stats block */}
          <div className="p-4 border-t border-[#2a1f14] bg-[#090e1a] space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-bold text-stone-400">
              <span className="flex items-center space-x-1">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span>DATA IO RATE:</span>
              </span>
              <span className="text-cyan-400 font-mono">1.024 Gbps</span>
            </div>
            <div className="flex justify-between text-[10px] uppercase font-bold text-stone-400">
              <span className="flex items-center space-x-1">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                <span>HANDSHAKES:</span>
              </span>
              <span className="text-green-500 font-mono">OK</span>
            </div>
          </div>

        </aside>

      </div>

      {/* =======================
          MODAL: E-COMMERCE ITEM
          LISTING POPUP FORM
         ======================= */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-xs font-mono">
          <div className="bg-[#0d1527] border-2 border-amber-600/70 text-stone-200 max-w-md w-full p-6 space-y-4 shadow-2xl relative rounded-xs">
            <div className="flex justify-between items-center border-b border-amber-950/60 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-widest text-amber-500">LIST TELEMETRY COMMODITY</h3>
              <button 
                onClick={() => setShowProductModal(false)}
                className="text-stone-400 hover:text-amber-500 font-bold transition-colors text-sm"
              >
                [X]
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div>
                <label className="block uppercase text-stone-400 mb-1 text-[10px] tracking-wide">Commodity Title</label>
                <input 
                  type="text" 
                  required
                  value={newProdTitle}
                  onChange={(e) => setNewProdTitle(e.target.value)}
                  placeholder="e.g., Tactical Telemetry Array Unit v4"
                  className="w-full bg-[#080d1a] border border-amber-900/60 text-stone-100 p-2 outline-none focus:border-amber-500 rounded-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase text-stone-400 mb-1 text-[10px] tracking-wide">Price (Credits)</label>
                  <input 
                    type="number" 
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="e.g., 450"
                    className="w-full bg-[#080d1a] border border-amber-900/60 text-stone-100 p-2 outline-none focus:border-amber-500 rounded-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block uppercase text-stone-400 mb-1 text-[10px] tracking-wide">Category Type</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as any)}
                    className="w-full bg-[#080d1a] border border-amber-900/60 text-stone-300 p-2 outline-none focus:border-amber-500 rounded-xs font-mono"
                  >
                    <option value="hardware">Hardware</option>
                    <option value="device">Device Frame</option>
                    <option value="software">Console App</option>
                    <option value="data">Data Dump</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block uppercase text-stone-400 mb-1 text-[10px] tracking-wide">Description & Decoupling parameters</label>
                <textarea 
                  required
                  rows={4}
                  value={newProdDescription}
                  onChange={(e) => setNewProdDescription(e.target.value)}
                  placeholder="Provide precise hardware dimensions, baud rates, file hashes, or physical encryption criteria..."
                  className="w-full bg-[#080d1a] border border-amber-900/60 text-stone-100 p-2 outline-none focus:border-amber-500 rounded-xs font-mono resize-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-3 py-1.5 border border-stone-800 text-stone-400 hover:text-stone-100 transition-colors uppercase text-[11px] font-bold tracking-wider rounded-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-[#0c1220] transition-colors uppercase text-[11px] font-bold tracking-widest rounded-xs"
                >
                  Insert Commodity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );

  // --- STARK MONOCHROME RENDERING SUB-UTILITIES FOR ATTACHED PAYLOAD MEDIA ---
  function renderAttachmentPayload(file: FileAttachment) {
    if (file.type === 'image') {
      const isCustomImg = file.content.startsWith('data:image/');
      
      return (
        <div className={`mt-3 border p-3 rounded-xs ${
          centerTheme === 'black' ? 'bg-[#0f0f0f] border-stone-800' : 'bg-stone-50 border-stone-300'
        }`}>
          <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 mb-2">
            <span className="flex items-center space-x-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{file.name}</span>
            </span>
            <span>{file.size} KB</span>
          </div>
          
          {/* Stark high-contrast binary/dither simulation image */}
          {isCustomImg ? (
            <img 
              referrerPolicy="no-referrer"
              src={file.content} 
              alt={file.name}
              className="max-h-64 object-contain mx-auto filter grayscale contrast-150 saturate-0 border border-stone-700 p-1"
            />
          ) : (
            <div className="h-44 bg-zinc-950 flex flex-col justify-center items-center text-center space-y-2 border border-stone-850">
              <div className="font-bold text-[10px] tracking-widest text-[#a88d65] animate-pulse">
                [MONOCHROME DATA BLOCK SCANNINGNER]
              </div>
              <div className="h-10 w-28 border border-amber-600/30 flex flex-col items-center justify-center p-1 bg-black text-amber-500 text-[8px] tracking-wider">
                NODE_ALPHA_READY
              </div>
              <span className="text-[9px] text-stone-500 lowercase">
                downsampled_hex_matrix_render.bin
              </span>
            </div>
          )}
          
          <button
            onClick={() => triggerDownload(file)}
            className={`mt-2.5 w-full py-1.5 text-[10px] uppercase font-bold tracking-wider flex items-center justify-center space-x-1 px-3 ${
              centerTheme === 'black' ? 'bg-stone-900 border border-stone-800 text-stone-300' : 'bg-stone-200 text-stone-900'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Preserved Specimen</span>
          </button>
        </div>
      );
    }

    if (file.type === 'json') {
      return (
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-stone-500">
            <span className="flex items-center space-x-1.5">
              <FileJson className="w-3.5 h-3.5" />
              <span>{file.name}</span>
            </span>
            <span>{file.size} KB</span>
          </div>
          
          <div className={`p-3 font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre rounded-xs border border-stone-750 max-h-56 select-all ${
            centerTheme === 'black' 
              ? 'bg-stone-950 text-green-400' 
              : 'bg-stone-100 text-[#147314]'
          }`}>
            {file.content}
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => triggerDownload(file)}
              className={`flex-1 py-1 px-3 text-[10px] uppercase font-bold text-center tracking-wider flex items-center justify-center space-x-1 ${
                centerTheme === 'black' ? 'bg-stone-900 border border-stone-800 text-stone-300' : 'bg-stone-200 text-stone-900'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export coordinates .json</span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(file.content);
                addLog('success', `${file.name} matrix block copied directly.`);
              }}
              className={`px-3.5 py-1 text-[10px] uppercase font-bold text-center tracking-wider border rounded-xs ${
                centerTheme === 'black' ? 'bg-stone-950 border-stone-800 text-stone-400' : 'bg-white border-stone-300 text-stone-800'
              }`}
            >
              Copy Data Block
            </button>
          </div>
        </div>
      );
    }

    // Document manual cards layout
    return (
      <div className={`mt-3 p-3.5 border rounded-xs font-mono space-y-3 ${
        centerTheme === 'black' ? 'bg-[#0f0f0f] border-stone-800' : 'bg-stone-50 border-stone-300'
      }`}>
        <div className="flex justify-between items-center text-[10px] text-stone-500">
          <span className="flex items-center space-x-1.5">
            <FileText className="w-3.5 h-3.5 text-stone-400" />
            <span>{file.name}</span>
          </span>
          <span>{file.size} KB</span>
        </div>

        <div className="space-y-1">
          <h4 className="text-xs font-bold uppercase tracking-wide">
            A.O.T.O. Field Operations Segment Decryptor
          </h4>
          <p className="text-[10px] text-stone-400 leading-normal line-clamp-2 italic">
            "{file.content}"
          </p>
        </div>

        <button
          onClick={() => triggerDownload(file)}
          className={`w-full py-1.5 text-[10px] uppercase font-bold tracking-wider flex items-center justify-center space-x-1 text-center font-mono ${
            centerTheme === 'black' ? 'bg-stone-905 border border-stone-800 hover:bg-stone-850 text-stone-300' : 'bg-stone-200 hover:bg-stone-300 text-stone-900'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PDF Document Payload</span>
        </button>
      </div>
    );
  }
}

// Simple custom component to render Real Upload Icon manually in dropdown list dynamically
function UploadIcon(props: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={props.className}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
