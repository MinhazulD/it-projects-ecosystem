import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hash, MessageSquare, Send, Search, Sparkles, Code, ShoppingBag, 
  User, CheckCheck, Users, Info, Settings, FileCode
} from 'lucide-react';
import { ChatChannel, ChatMessage, Product } from '../types';

interface ChatSidebarProps {
  channels: ChatChannel[];
  messages: ChatMessage[];
  activeChannelId: string;
  onSelectChannel: (id: string) => void;
  onSendMessage: (content: string, codeBlock?: { language: string; code: string }, sharedProduct?: Product) => void;
  onAddLog: (message: string, source: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function ChatSidebar({ 
  channels, 
  messages, 
  activeChannelId, 
  onSelectChannel, 
  onSendMessage,
  onAddLog 
}: ChatSidebarProps) {
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSeoPanel, setShowSeoPanel] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChannelId]);

  const activeChannel = channels.find(c => c.id === activeChannelId) || channels[0];
  const channelMessages = messages.filter(m => m.channelId === activeChannelId);

  // Filter messages based on search query
  const filteredMessages = searchQuery.trim() === '' 
    ? channelMessages 
    : channelMessages.filter(m => m.content.toLowerCase().includes(searchQuery.toLowerCase()) || (m.sender.name.toLowerCase().includes(searchQuery.toLowerCase())));

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="flex flex-col h-full bg-[#0B0F19] border border-[#1F2937] rounded-xl overflow-hidden shadow-2xl" id="chat-sidebar-wrapper">
      
      {/* Top Header */}
      <div className="p-4 border-b border-[#1F2937] bg-slate-950/40 flex items-center justify-between" id="chat-header">
        <div className="flex items-center gap-3">
          <div className="relative">
            <MessageSquare className="w-5 h-5 text-[#00F2FE]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#00F2FE] rounded-full border-2 border-[#0B0F19] animate-pulse"></span>
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#00F2FE] tracking-[0.2em] uppercase font-sans">Chat Workspace</h2>
            <p className="text-[10px] text-slate-500 font-mono">chat.aoto.app</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setShowSeoPanel(!showSeoPanel)}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1 ${
              showSeoPanel ? 'bg-[#00F2FE]/10 text-[#00F2FE] border border-[#00F2FE]/20' : 'text-slate-400 hover:text-white bg-slate-800/40 border border-transparent'
            }`}
            id="chat-seo-btn"
          >
            <FileCode className="w-3.5 h-3.5" />
            SEO Keywords
          </button>
        </div>
      </div>

      {/* SEO Ticker Panel */}
      <AnimatePresence>
        {showSeoPanel && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-[#070A11] border-b border-[#1F2937] font-mono text-[11px] text-slate-300 overflow-hidden shadow-inner"
            id="chat-seo-detail"
          >
            <div className="p-4 space-y-2">
              <span className="text-[#00F2FE] font-bold block uppercase tracking-wider">Indexed Metadata & Search Optimization</span>
              <p className="text-slate-400 leading-normal">
                Pre-compiled structured metadata makes public spaces indexed for search terms like <strong className="text-emerald-400">"low-latency chat rooms"</strong>, <strong className="text-emerald-400">"peer-to-peer discussion"</strong>, and <strong className="text-emerald-400">"federated social hub"</strong>.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400">og:title: Real-time Social Chat</span>
                <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400">robots: index</span>
                <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400">sitemap: true</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Channel & Chat Dual Workspace Column */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side Channels Rail */}
        <div className="w-44 bg-[#070A11] border-r border-[#1F2937] flex flex-col justify-between" id="channels-rail">
          <div className="p-2 space-y-4 overflow-y-auto max-h-[450px]">
            {/* Public Channels Group */}
            <div>
              <span className="p-1 px-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-sans">Channels</span>
              <div className="space-y-0.5 mt-1.5">
                {channels.filter(c => c.type === 'channel').map(ch => {
                  const isActive = ch.id === activeChannelId;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        onSelectChannel(ch.id);
                        onAddLog(`Joined chat channel: #${ch.name}`, 'Chat Sidebar', 'info');
                      }}
                      className={`w-full p-2 py-1.5 rounded-lg text-left text-xs flex items-center justify-between group transition-all ${
                        isActive 
                          ? 'bg-[#1F2937]/50 text-white font-medium border-l-2 border-l-[#00F2FE]' 
                          : 'text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'
                      }`}
                      id={`chan-${ch.id}`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Hash className={`w-3.5 h-3.5 ${isActive ? 'text-[#00F2FE]' : 'text-slate-500 group-hover:text-slate-400'}`} />
                        <span className="truncate">{ch.name}</span>
                      </span>
                      {ch.unreadCount && ch.unreadCount > 0 && (
                        <span className="bg-[#00F2FE] text-slate-950 text-[9px] font-bold px-1.5 rounded-full">
                          {ch.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct Messages Group */}
            <div>
              <span className="p-1 px-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-sans">Direct Messages</span>
              <div className="space-y-0.5 mt-1.5">
                {channels.filter(c => c.type === 'dm').map(ch => {
                  const isActive = ch.id === activeChannelId;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        onSelectChannel(ch.id);
                        onAddLog(`Opened direct conversation with ${ch.name}`, 'Chat Sidebar', 'info');
                      }}
                      className={`w-full p-2 py-1.5 rounded-lg text-left text-xs flex items-center gap-1.5 group transition-all ${
                        isActive 
                          ? 'bg-[#1F2937]/50 text-white font-medium border-l-2 border-l-[#00B4D8]' 
                          : 'text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'
                      }`}
                      id={`dm-${ch.id}`}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                          {ch.name[0]}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full border border-slate-950"></span>
                      </div>
                      <span className="truncate font-sans text-[11px]">{ch.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Current login display inside Chat Rail */}
          <div className="p-2 border-t border-[#1F2937] bg-[#070A11] text-[10px] font-mono text-slate-500" id="chat-sso-status">
            <div className="flex items-center gap-1 text-emerald-400 font-bold mb-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>SSO AUTH ACTIVE</span>
            </div>
            <p className="truncate text-[9px]">cnissengabriel@gmail.com</p>
          </div>
        </div>

        {/* Right Chat Threads Content */}
        <div className="flex-1 flex flex-col bg-slate-950/10" id="chat-conversation">
          
          {/* Channel Name bar & Search */}
          <div className="p-3 border-b border-[#1F2937] bg-[#0B0F19]/50 flex items-center justify-between" id="chat-search-bar">
            <div className="flex items-center gap-1.5">
              <span className="text-white text-xs font-semibold font-mono">
                {activeChannel.type === 'channel' ? `#${activeChannel.name}` : `@${activeChannel.name}`}
              </span>
            </div>

            {/* Quick search */}
            <div className="relative max-w-[140px]">
              <input 
                type="text" 
                placeholder="Search stream..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black border border-[#1F2937] rounded-lg pl-7 pr-2 py-1 text-[11px] font-sans text-white placeholder-slate-500 focus:outline-none focus:border-[#00F2FE]"
                id="search-input"
              />
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
            </div>
          </div>

          {/* Message Thread Area */}
          <div 
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-4 min-h-[180px] max-h-[380px]"
            id="chat-messages-thread"
          >
            {filteredMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <p className="text-slate-500 text-xs">No conversations yet in this pipeline.</p>
                <p className="text-slate-600 text-[10px] mt-0.5">Send an optimistic packet below to sync!</p>
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <div key={msg.id} className="flex gap-3 text-left items-start" id={`msg-item-${msg.id}`}>
                  {/* User Profile Avatar with Presence Indicator */}
                  <div className="relative flex-shrink-0">
                    <img 
                      src={msg.sender.avatar} 
                      alt={msg.sender.name} 
                      className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-slate-950 ${msg.sender.isOnline ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                  </div>

                  {/* Bubble & Metadata */}
                  <div className="flex-1 space-y-1 max-w-[85%]">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-bold text-slate-200">{msg.sender.name}</span>
                      <span className="text-[9px] bg-slate-800 text-[#00F2FE] px-1 rounded uppercase font-mono">{msg.sender.role}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{msg.timestamp}</span>
                    </div>

                    <div className="p-2.5 bg-[#1F2937]/30 rounded-xl rounded-tl-none border border-[#1F2937] text-xs text-slate-300 leading-relaxed font-sans shadow-md break-words">
                      {msg.content}

                      {/* Code Block renderer */}
                      {msg.codeBlock && (
                        <div className="mt-2.5 rounded border border-[#1F2937] overflow-hidden" id="chat-code-block">
                          <div className="bg-slate-950 px-3 py-1 text-[10px] font-mono text-[#00F2FE] border-b border-[#1F2937] flex items-center justify-between">
                            <span>{msg.codeBlock.language.toUpperCase()}</span>
                            <Code className="w-3.5 h-3.5" />
                          </div>
                          <pre className="p-3 bg-slate-950/40 text-[10px] font-mono overflow-x-auto text-slate-300 select-all">
                            <code>{msg.codeBlock.code}</code>
                          </pre>
                        </div>
                      )}

                      {/* Nested E-Commerce Shared Card */}
                      {msg.sharedProduct && (
                        <div className="mt-2.5 p-2 bg-slate-950/80 border border-[#00B4D8]/30 rounded-lg flex gap-3 shadow-inner max-w-sm" id="chat-shared-product">
                          <div className="w-12 h-12 rounded-md bg-[#00F2FE]/5 border border-[#00F2FE]/20 flex items-center justify-center flex-shrink-0 text-white font-bold font-mono">
                            {msg.sharedProduct.image === 'neural_link' ? '🔗' : '🔊'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-bold text-[#00F2FE] uppercase tracking-wider block">RECOMMENDED ITEM</span>
                            <h5 className="text-[11px] font-semibold text-white truncate">{msg.sharedProduct.title}</h5>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-[11px] font-mono font-bold text-emerald-400">${msg.sharedProduct.price}</span>
                              <span className="text-[9px] bg-[#00B4D8]/10 text-[#00B4D8] px-1.5 rounded border border-[#00B4D8]/20 uppercase font-mono">Marketplace</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Chat Input form */}
          <form onSubmit={handleSend} className="p-3 border-t border-[#1F2937] bg-[#0B0F19]/50" id="chat-form">
            <div className="relative flex items-center">
              <input 
                type="text" 
                placeholder={`Message ${activeChannel.type === 'channel' ? '#' + activeChannel.name : '@' + activeChannel.name}...`}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full bg-black border border-[#1F2937] rounded-xl pl-4 pr-12 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00F2FE]"
                id="message-input"
              />
              
              <button 
                type="submit"
                disabled={!inputText.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#00F2FE]/10 text-[#00F2FE] hover:bg-[#00F2FE] hover:text-slate-950 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#00F2FE] transition-all"
                id="message-submit-btn"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="flex items-center justify-between mt-1.5 text-[9px] text-slate-500 font-mono px-1">
              <span>Press Enter to broadcast instantly</span>
              <span className="flex items-center gap-1">
                <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                Optimistic UI dispatch enabled
              </span>
            </div>
          </form>

        </div>

      </div>

    </div>
  );
}
