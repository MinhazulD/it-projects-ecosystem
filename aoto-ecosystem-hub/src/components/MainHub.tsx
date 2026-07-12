import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tv, MessageSquare, Cpu, ShoppingBag, Grid, Layers, ShieldCheck, 
  Clock, Database, Sparkles, User, HelpCircle, Activity, BookOpen
} from 'lucide-react';

import StreamCenter from './StreamCenter';
import ChatSidebar from './ChatSidebar';
import AIAssistant from './AIAssistant';
import ShopMarketplace from './ShopMarketplace';

import { 
  ChatMessage, ChatChannel, StreamSource, Product, 
  AutomatedInsight, TaskStatus, GlobalState 
} from '../types';

import { 
  INITIAL_CHANNELS, INITIAL_MESSAGES, INITIAL_STREAMS, 
  INITIAL_PRODUCTS, INITIAL_INSIGHTS, INITIAL_TASKS 
} from '../utils/mockData';

export default function MainHub() {
  // Global State Coordinator
  const [state, setState] = useState<GlobalState>({
    chatMessages: INITIAL_MESSAGES,
    channels: INITIAL_CHANNELS,
    activeChannelId: 'general',
    streams: INITIAL_STREAMS,
    activeStreamId: 'stream-1',
    products: INITIAL_PRODUCTS,
    insights: INITIAL_INSIGHTS,
    tasks: INITIAL_TASKS,
    userProfile: {
      name: 'cnissengabriel',
      email: 'cnissengabriel@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
      balance: 15400,
    }
  });

  // Navigation Panel tab focus: 'split' | 'stream' | 'chat' | 'ai' | 'shop'
  const [activeTab, setActiveTab] = useState<'split' | 'stream' | 'chat' | 'ai' | 'shop'>('split');
  const [utcTime, setUtcTime] = useState('');

  // Update UTC clock live
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace('GMT', 'UTC'));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Dispatch an automated logging cascade entry
  const handleAddLog = (message: string, source: string, type: 'info' | 'success' | 'warning' | 'critical') => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    const newInsight: AutomatedInsight = {
      id: `ins-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp,
      type,
      source,
      message,
    };

    setState(prev => ({
      ...prev,
      insights: [newInsight, ...prev.insights].slice(0, 30), // keep last 30
    }));
  };

  // Cross-app trigger handler (triggered by AI Assistant or actions)
  const handleTriggerAction = (actionType: string, actionPayload: any) => {
    switch (actionType) {
      case 'DRAFT_MESSAGE': {
        // Send a message into the active channel
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          sender: {
            name: 'AOTO AI Orchestrator',
            avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=120',
            role: 'Automated Agent',
            isOnline: true,
          },
          content: actionPayload.text,
          timestamp,
          channelId: state.activeChannelId,
        };
        setState(prev => ({
          ...prev,
          chatMessages: [...prev.chatMessages, newMsg],
        }));
        handleAddLog(`AI Orchestrator broadcasted automated message to current chat channel.`, 'Broker', 'success');
        break;
      }

      case 'DISCOUNT_CODE': {
        // Add a mock discount voucher to the shop
        handleAddLog(`Marketplace discount applied successfully via cross-domain broker instruction.`, 'Broker', 'success');
        break;
      }

      case 'TRIGGER_ALERT': {
        // Post an emergency trigger alert to alerts channel
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          sender: {
            name: 'AOTO System Monitor',
            avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=120',
            role: 'Automated Agent',
            isOnline: true,
          },
          content: `⚠️ ALERT CASCADE: ${actionPayload.alertMessage}`,
          timestamp,
          channelId: 'alerts',
        };
        setState(prev => ({
          ...prev,
          chatMessages: [...prev.chatMessages, newMsg],
        }));
        handleAddLog(`Security trigger warning dispatched into communication tunnels: ${actionPayload.alertMessage}`, 'Broker', 'warning');
        break;
      }

      case 'LAUNCH_TASK': {
        // Add a new background automation task
        const newTask: TaskStatus = {
          id: `task-${Date.now()}`,
          name: actionPayload.taskName,
          progress: 0,
          status: 'running',
          eta: actionPayload.eta || '1m 30s'
        };
        setState(prev => ({
          ...prev,
          tasks: [newTask, ...prev.tasks],
        }));
        handleAddLog(`Registered background system execution task: "${actionPayload.taskName}"`, 'Broker', 'info');
        break;
      }

      default:
        console.warn('Unknown orchestrator action dispatched:', actionType, actionPayload);
    }
  };

  // Chat message sending pipeline
  const handleSendMessage = (content: string, codeBlock?: { language: string; code: string }, sharedProduct?: Product) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: {
        name: 'cnissengabriel',
        avatar: state.userProfile.avatar,
        role: 'Premium Operator',
        isOnline: true,
      },
      content,
      timestamp,
      channelId: state.activeChannelId,
      codeBlock,
      sharedProduct,
    };

    setState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, newMsg],
    }));

    handleAddLog(`Optimistic message packet sent to channel ID "${state.activeChannelId}"`, 'Chat Sidebar', 'success');
  };

  // E-commerce purchase pipeline
  const handlePurchaseProduct = (prod: Product) => {
    // Decrease credit balance optimistically
    setState(prev => ({
      ...prev,
      userProfile: {
        ...prev.userProfile,
        balance: prev.userProfile.balance - prod.price,
      }
    }));

    // Post checkout confirmation receipt in General Chat
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const receiptMsg: ChatMessage = {
      id: `receipt-${Date.now()}`,
      sender: {
        name: 'Marketplace Checkout',
        avatar: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=120',
        role: 'Verified Ledger',
        isOnline: true,
      },
      content: `🎉 OPERATOR CONFIRMED: Successfully acquired 1x "${prod.title}" for $${prod.price}. Shipment queued to neural link gateway!`,
      timestamp,
      channelId: 'general',
    };

    // Add immediate task inside AI overview
    const purchaseTask: TaskStatus = {
      id: `task-purchase-${Date.now()}`,
      name: `Fulfill Order: ${prod.title.substring(0, 15)}...`,
      progress: 100,
      status: 'completed',
    };

    setState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, receiptMsg],
      tasks: [purchaseTask, ...prev.tasks],
    }));

    handleAddLog(`Successfully executed checkout for ${prod.title} (Optimistic Ledger Sync active)`, 'Marketplace', 'success');
  };

  // Deep link sharing buttons from shop
  const handleShareProductToChat = (prod: Product) => {
    handleSendMessage(`Hey everyone! Check out the ${prod.title}. Direct neural routing seems fully optimized for this setup.`, undefined, prod);
  };

  const handleShareProductToAI = (prod: Product) => {
    // Inject product context straight to AI Chat History
    handleAddLog(`Shared product "${prod.title}" with the AI Assistant Core`, 'Broker', 'info');
    setState(prev => {
      const updatedHistory = [
        ...prev.tasks // dummy trigger to preserve
      ];
      return prev;
    });

    // Simulates asking the AI to review the product
    handleTriggerAction('LAUNCH_TASK', {
      taskName: `AI Audit: ${prod.title.substring(0, 15)}...`,
      eta: '10s'
    });
  };

  return (
    <div className="flex h-screen w-screen bg-[#070A11] text-[#E2E8F0] overflow-hidden font-sans" id="aoto-master-grid">
      
      {/* Sidebar Matrix on the Far Left */}
      <div className="w-[72px] bg-[#070A11] border-r border-[#1F2937] flex flex-col justify-between items-center py-6 flex-shrink-0" id="sidebar-matrix">
        {/* Logo and Core Tabs */}
        <div className="flex flex-col gap-8 items-center">
          {/* Logo element */}
          <div className="relative group cursor-pointer" onClick={() => setActiveTab('split')} title="Go to aoto.app Hub">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00F2FE] to-[#00B4D8] flex items-center justify-center text-[#0B0F19] font-black tracking-tighter shadow-[0_0_15px_rgba(0,242,254,0.3)]">
              AO
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0B0F19]"></span>
          </div>

          {/* Navigation Matrix Buttons */}
          <div className="flex flex-col gap-6">
            {/* Split View dashboard */}
            <button 
              onClick={() => setActiveTab('split')}
              className={`p-2 rounded-xl transition-all flex items-center justify-center relative group ${
                activeTab === 'split' ? 'text-[#00F2FE]' : 'text-slate-500 hover:text-[#00F2FE]'
              }`}
              title="Split Hub Layout"
              id="tab-split"
            >
              <Grid className="w-6 h-6" />
              {activeTab === 'split' && <span className="absolute left-0 w-1 h-5 bg-[#00F2FE] rounded-r" />}
            </button>

            {/* Stream Center standalone */}
            <button 
              onClick={() => setActiveTab('stream')}
              className={`p-2 rounded-xl transition-all flex items-center justify-center relative group ${
                activeTab === 'stream' ? 'text-[#00F2FE]' : 'text-slate-500 hover:text-[#00F2FE]'
              }`}
              title="Stream Center (stream.aoto.app)"
              id="tab-stream"
            >
              <Tv className="w-6 h-6" />
              {activeTab === 'stream' && <span className="absolute left-0 w-1 h-5 bg-[#00F2FE] rounded-r" />}
            </button>

            {/* Chat Workspace standalone */}
            <button 
              onClick={() => setActiveTab('chat')}
              className={`p-2 rounded-xl transition-all flex items-center justify-center relative group ${
                activeTab === 'chat' ? 'text-[#00F2FE]' : 'text-slate-500 hover:text-[#00F2FE]'
              }`}
              title="Chat Workspace (chat.aoto.app)"
              id="tab-chat"
            >
              <MessageSquare className="w-6 h-6" />
              {activeTab === 'chat' && <span className="absolute left-0 w-1 h-5 bg-[#00F2FE] rounded-r" />}
            </button>

            {/* AI Assistant standalone */}
            <button 
              onClick={() => setActiveTab('ai')}
              className={`p-2 rounded-xl transition-all flex items-center justify-center relative group ${
                activeTab === 'ai' ? 'text-[#00F2FE]' : 'text-slate-500 hover:text-[#00F2FE]'
              }`}
              title="AI Assistant & Insights (ai.aoto.app)"
              id="tab-ai"
            >
              <Cpu className="w-6 h-6" />
              {activeTab === 'ai' && <span className="absolute left-0 w-1 h-5 bg-[#00F2FE] rounded-r" />}
            </button>

            {/* Integrated Marketplace standalone */}
            <button 
              onClick={() => setActiveTab('shop')}
              className={`p-2 rounded-xl transition-all flex items-center justify-center relative group ${
                activeTab === 'shop' ? 'text-[#00F2FE]' : 'text-slate-500 hover:text-[#00F2FE]'
              }`}
              title="Product Marketplace (shop.aoto.app)"
              id="tab-shop"
            >
              <ShoppingBag className="w-6 h-6" />
              {activeTab === 'shop' && <span className="absolute left-0 w-1 h-5 bg-[#00F2FE] rounded-r" />}
            </button>
          </div>
        </div>

        {/* User Account info display */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border border-[#00F2FE] p-0.5 cursor-pointer relative" title="Unified SSO Profile: cnissengabriel">
            <img 
              src={state.userProfile.avatar} 
              alt="cnissengabriel" 
              className="w-full h-full rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#10B981] rounded-full border border-[#0B0F19]"></span>
          </div>
        </div>
      </div>

      {/* Main Column Grid Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden" id="main-hub-layout">
        
        {/* Global Timely Overview Metrics Header */}
        <div className="h-14 border-b border-[#1F2937] bg-[#0B0F19]/80 backdrop-blur-md px-6 flex items-center justify-between flex-shrink-0" id="timely-overview-header">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xs font-bold tracking-[0.2em] uppercase text-[#00F2FE] flex items-center gap-1.5 font-sans">
                <Layers className="w-4 h-4 text-[#00F2FE] animate-pulse" />
                AOTO Central Hub
              </h1>
              <p className="text-[9px] text-slate-500 font-mono leading-none tracking-wider uppercase mt-0.5">Federated Micro-Frontend Grid</p>
            </div>
            <div className="h-4 w-[1px] bg-slate-700"></div>
            <div className="hidden md:flex gap-4 text-[10px] text-slate-500 font-mono">
              <span>SYSLOAD: 34%</span>
              <span>UPTIME: 99.98%</span>
              <span>LOC: GLOBAL_USA_W1</span>
            </div>
          </div>

          {/* Aggregated Real-Time Tickers */}
          <div className="hidden lg:flex items-center gap-4 font-mono text-[10px]" id="ticker-rails">
            {/* Live Streaming metrics */}
            <div className="flex items-center gap-2 bg-[#0B0F19] p-1.5 px-3 rounded-lg border border-[#1F2937]" id="live-users-ticker">
              <Tv className="w-3.5 h-3.5 text-[#00F2FE]" />
              <div className="flex flex-col">
                <span className="text-[8px] text-slate-500 uppercase leading-none">Global Streams</span>
                <span className="text-white font-bold leading-none mt-1">
                  {(state.streams.reduce((acc, s) => acc + s.viewerCount, 0)).toLocaleString()} Viewers
                </span>
              </div>
            </div>

            {/* Active low-latency channels */}
            <div className="flex items-center gap-2 bg-[#0B0F19] p-1.5 px-3 rounded-lg border border-[#1F2937]" id="active-pipes-ticker">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <div className="flex flex-col">
                <span className="text-[8px] text-slate-500 uppercase leading-none">Subdomain Bridges</span>
                <span className="text-emerald-400 font-bold leading-none mt-1">5 online tunnels</span>
              </div>
            </div>

            {/* SSO Handshake status */}
            <div className="flex items-center gap-2 bg-[#0B0F19] p-1.5 px-3 rounded-lg border border-[#1F2937]" id="sso-ticker">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <div className="flex flex-col">
                <span className="text-[8px] text-slate-500 uppercase leading-none">Federated SSO Status</span>
                <span className="text-white font-bold leading-none mt-1">Grounded sync</span>
              </div>
            </div>
          </div>

          {/* Current UTC timestamp clock */}
          <div className="flex items-center gap-2 text-slate-400 font-mono text-xs bg-[#0B0F19] p-2 rounded-lg border border-[#1F2937]" id="utc-clock">
            <Clock className="w-3.5 h-3.5 text-[#00F2FE]" />
            <span className="font-bold text-slate-200">{utcTime || 'Loading Overview...'}</span>
          </div>
        </div>

        {/* Dynamic Column Grid matching user layout tab selections */}
        <div className="flex-1 p-4 bg-[#070A11] overflow-y-auto" id="dashboard-viewport">
          
          <AnimatePresence mode="wait">
            {activeTab === 'split' && (
              <motion.div 
                key="split-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 xl:grid-cols-3 gap-5 h-full max-w-[1800px] mx-auto pb-8"
                id="three-column-grid"
              >
                {/* Column 1: Stream Center (stream.aoto.app) */}
                <div className="h-full">
                  <StreamCenter 
                    streams={state.streams}
                    activeStreamId={state.activeStreamId}
                    onSelectStream={(id) => setState(prev => ({ ...prev, activeStreamId: id }))}
                    onAddLog={handleAddLog}
                  />
                </div>

                {/* Column 2: Chat Sidebar (chat.aoto.app) */}
                <div className="h-full">
                  <ChatSidebar 
                    channels={state.channels}
                    messages={state.chatMessages}
                    activeChannelId={state.activeChannelId}
                    onSelectChannel={(id) => setState(prev => ({ ...prev, activeChannelId: id }))}
                    onSendMessage={handleSendMessage}
                    onAddLog={handleAddLog}
                  />
                </div>

                {/* Column 3: Joint Row of AI Assistant (ai.aoto.app) & E-Commerce (shop.aoto.app) */}
                <div className="flex flex-col gap-5 h-full">
                  {/* AI Overview block */}
                  <div className="flex-1 min-h-[300px]">
                    <AIAssistant 
                      insights={state.insights}
                      tasks={state.tasks}
                      chatMessages={state.chatMessages}
                      streams={state.streams}
                      products={state.products}
                      onTriggerAction={handleTriggerAction}
                      onAddLog={handleAddLog}
                    />
                  </div>

                  {/* Shop Block */}
                  <div className="flex-1 min-h-[300px]">
                    <ShopMarketplace 
                      products={state.products}
                      balance={state.userProfile.balance}
                      onShareToChat={handleShareProductToChat}
                      onShareToAI={handleShareProductToAI}
                      onPurchase={handlePurchaseProduct}
                      onAddLog={handleAddLog}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Standalone View: Stream Center */}
            {activeTab === 'stream' && (
              <motion.div 
                key="stream-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto h-[90%] pb-6"
              >
                <StreamCenter 
                  streams={state.streams}
                  activeStreamId={state.activeStreamId}
                  onSelectStream={(id) => setState(prev => ({ ...prev, activeStreamId: id }))}
                  onAddLog={handleAddLog}
                />
              </motion.div>
            )}

            {/* Standalone View: Chat Workspace */}
            {activeTab === 'chat' && (
              <motion.div 
                key="chat-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-3xl mx-auto h-[90%] pb-6"
              >
                <ChatSidebar 
                  channels={state.channels}
                  messages={state.chatMessages}
                  activeChannelId={state.activeChannelId}
                  onSelectChannel={(id) => setState(prev => ({ ...prev, activeChannelId: id }))}
                  onSendMessage={handleSendMessage}
                  onAddLog={handleAddLog}
                />
              </motion.div>
            )}

            {/* Standalone View: AI assistant */}
            {activeTab === 'ai' && (
              <motion.div 
                key="ai-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto h-[90%] pb-6"
              >
                <AIAssistant 
                  insights={state.insights}
                  tasks={state.tasks}
                  chatMessages={state.chatMessages}
                  streams={state.streams}
                  products={state.products}
                  onTriggerAction={handleTriggerAction}
                  onAddLog={handleAddLog}
                />
              </motion.div>
            )}

            {/* Standalone View: Shop Marketplace */}
            {activeTab === 'shop' && (
              <motion.div 
                key="shop-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-3xl mx-auto h-[90%] pb-6"
              >
                <ShopMarketplace 
                  products={state.products}
                  balance={state.userProfile.balance}
                  onShareToChat={handleShareProductToChat}
                  onShareToAI={handleShareProductToAI}
                  onPurchase={handlePurchaseProduct}
                  onAddLog={handleAddLog}
                />
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

    </div>
  );
}
