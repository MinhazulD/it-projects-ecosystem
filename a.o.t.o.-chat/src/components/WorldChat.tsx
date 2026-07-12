import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, File, Image, Code, Download, Trash, AlertTriangle } from 'lucide-react';
import { Message, SharedFile, User, AssetType } from '../types';
import { mockB64Image, mockImageContent } from '../initialData';

interface WorldChatProps {
  messages: Message[];
  currentUser: User | null;
  onSendMessage: (text: string, fileAttachment?: SharedFile) => void;
  onDeleteMessage?: (id: string) => void;
}

export const WorldChat: React.FC<WorldChatProps> = ({
  messages,
  currentUser,
  onSendMessage,
  onDeleteMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const [showAttachmentDropdown, setShowAttachmentDropdown] = useState(false);
  const [selectedSimulatedFile, setSelectedSimulatedFile] = useState<SharedFile | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle clicking outside attachment dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowAttachmentDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedSimulatedFile) return;

    if (!currentUser) {
      alert('AUTHORIZATION EXPIRED: PLEASE CHOOSE A USERNAME TO ACCESS BROADCST LINES');
      return;
    }

    onSendMessage(inputText, selectedSimulatedFile || undefined);
    setInputText('');
    setSelectedSimulatedFile(null);
  };

  // Pre-configured simulation injectors for AOTO platform
  const simulateAttachment = (type: AssetType) => {
    const sender = currentUser?.username || 'ANONYMOUS_OPERATIVE';
    let fileObj: SharedFile;

    if (type === 'image') {
      fileObj = {
        id: `sim-file-img-${Date.now()}`,
        name: `downsampled_scan_${Math.floor(Math.random() * 899 + 100)}.png`,
        type: 'image',
        sizeKb: 18.5,
        timestamp: Date.now(),
        senderUsername: sender,
        content: mockImageContent, // Beautiful custom SVG visualizer pattern
      };
    } else if (type === 'json') {
      const randomSystemConfig = {
        transmission_id: `TX-${Math.floor(Math.random() * 89999 + 10000)}`,
        node_epoch: Date.now(),
        payload_encryption: 'AES-GCM-256',
        routing: ['AOTO-ENTRY', 'TOR-STATION-D', 'AOTO-EXIT'],
        signature: '0xDEADAFF77' + Math.floor(Math.random() * 90 + 10),
        diagnostics: {
          cpu_utilization: `${Math.floor(Math.random() * 40 + 5)}%`,
          memory_allocated: '14MB',
          storage_capacity_remaining: 'FREE_TIER_OPTIMAL_100%',
        }
      };
      fileObj = {
        id: `sim-file-json-${Date.now()}`,
        name: `telemetry_node_${Math.floor(Math.random() * 99 + 1)}.json`,
        type: 'json',
        sizeKb: 1.2,
        timestamp: Date.now(),
        senderUsername: sender,
        content: JSON.stringify(randomSystemConfig, null, 2),
      };
    } else {
      fileObj = {
        id: `sim-file-pdf-${Date.now()}`,
        name: `aoto_intel_briefing_${Math.floor(Math.random() * 99 + 1)}.pdf`,
        type: 'pdf',
        sizeKb: 142.0,
        timestamp: Date.now(),
        senderUsername: sender,
        content: `A.O.T.O. INTEL BRIEFING: SECURE CLIENT-SIDE DATA INTERNALS REVEAL LOCAL_STORAGE HAS REPLACED EXTERNAL BACKENDS. PERFORMANCE: OPTIMAL. CHARGES: ZERO.`,
      };
    }

    setSelectedSimulatedFile(fileObj);
    setShowAttachmentDropdown(false);
  };

  // Browser download trigger helper
  const triggerDownload = (file: SharedFile) => {
    let dataUrl = '';
    if (file.type === 'image') {
      dataUrl = file.content;
    } else if (file.type === 'json') {
      dataUrl = `data:application/json;charset=utf-8,${encodeURIComponent(file.content)}`;
    } else {
      dataUrl = `data:application/pdf;charset=utf-8,${encodeURIComponent(file.content)}`;
    }
    
    const element = document.createElement('a');
    element.setAttribute('href', dataUrl);
    element.setAttribute('download', file.name);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Parse computer local user uploads
  const handleLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const sizeKb = parseFloat((file.size / 1024).toFixed(1));
    const sender = currentUser?.username || 'ANONYMOUS_OPERATIVE';

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          const fileObj: SharedFile = {
            id: `usr-file-${Date.now()}`,
            name: file.name,
            type: 'image',
            sizeKb,
            timestamp: Date.now(),
            senderUsername: sender,
            content: event.target.result as string,
          };
          setSelectedSimulatedFile(fileObj);
        }
      };
      reader.readAsDataURL(file);
    } else if (file.type === 'application/json' || file.name.endsWith('.json') || file.name.endsWith('.txt') || file.name.endsWith('.js') || file.name.endsWith('.ts')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          const fileObj: SharedFile = {
            id: `usr-file-${Date.now()}`,
            name: file.name,
            type: 'json',
            sizeKb,
            timestamp: Date.now(),
            senderUsername: sender,
            content: event.target.result as string,
          };
          setSelectedSimulatedFile(fileObj);
        }
      };
      reader.readAsText(file);
    } else {
      // Anything else is handled as a downloadable raw text document setup (simulated PDF card layout)
      const fileObj: SharedFile = {
        id: `usr-file-${Date.now()}`,
        name: file.name.endsWith('.pdf') ? file.name : `${file.name}.pdf`,
        type: 'pdf',
        sizeKb,
        timestamp: Date.now(),
        senderUsername: sender,
        content: `MIME-TYPE: ${file.type}. Loaded through client-side sandbox container uploads.`,
      };
      setSelectedSimulatedFile(fileObj);
    }
  };

  return (
    <div id="world-chat-panel" className="flex-1 flex flex-col bg-white">
      {/* Title Header bar */}
      <div className="border-b border-black p-4 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-sm font-mono font-bold tracking-tight uppercase flex items-center gap-1.5 text-black">
            <span className="h-2 w-2 bg-black animate-pulse"></span>
            WORLD_BROADCAST_LINE
          </h2>
          <p className="text-[10px] text-neutral-500 font-mono mt-0.5 uppercase">
            Global communication net. Messages are shared anonymously with all online operators.
          </p>
        </div>
        <div className="font-mono text-[9px] text-neutral-400 bg-neutral-100 px-2 py-1 border border-neutral-300">
          NODE: GLOBAL_OPERATIONS
        </div>
      </div>

      {/* Messages Feed */}
      <div 
        ref={scrollRef}
        id="world-chat-feed" 
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50 scrollbar-thin"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 border-2 border-dashed border-neutral-300 bg-white">
            <AlertTriangle className="text-black mb-2" size={24} />
            <h3 className="font-mono text-xs font-bold uppercase">No transmissions recorded</h3>
            <p className="font-mono text-[10px] text-neutral-400 max-w-sm mt-1">
              The airwaves are currently silent. Be the first to broadcast text packets or data bundles.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = currentUser && msg.username === currentUser.username;
            return (
              <div 
                key={msg.id} 
                className={`flex flex-col max-w-[85%] md:max-w-[70%] space-y-1 ${
                  isMe ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                {/* Meta details */}
                <div className="flex items-center gap-2 text-[9px] font-mono text-neutral-400">
                  <span className={`font-bold ${isMe ? 'text-black font-extrabold' : 'text-neutral-600'}`}>
                    @{msg.username} {isMe && '(YOU)'}
                  </span>
                  <span>•</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                  {isMe && onDeleteMessage && (
                    <>
                      <span>•</span>
                      <button 
                        onClick={() => onDeleteMessage(msg.id)}
                        className="text-neutral-500 hover:text-black transition-colors"
                        title="Purge transmission"
                      >
                        [PURGE]
                      </button>
                    </>
                  )}
                </div>

                {/* Content block */}
                <div 
                  className={`p-3 border text-xs leading-relaxed font-sans ${
                    isMe 
                      ? 'border-black bg-black text-white' 
                      : 'border-neutral-300 bg-white text-black'
                  }`}
                  style={{ borderRadius: '0px' }}
                >
                  <p className="whitespace-pre-wrap selection:bg-neutral-500 break-words">{msg.text}</p>

                  {/* Render files in-stream */}
                  {msg.file && (
                    <div className="mt-3 border-t border-neutral-200 pt-3">
                      
                      {/* Render images with downsampling filters (pure grayscales, high contrast, pixel art borders) */}
                      {msg.file.type === 'image' && (
                        <div className="space-y-1.5">
                          <div className="text-[9px] font-mono font-bold uppercase flex items-center gap-1">
                            <Image size={10} />
                            DOWN_SAMPLED_SCAN: {msg.file.name} ({msg.file.sizeKb}KB)
                          </div>
                          <div className="border border-black bg-white p-1 inline-block">
                            <img 
                              src={msg.file.content} 
                              alt={msg.file.name} 
                              className="max-h-52 object-contain grayscale contrast-125 saturate-0"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        </div>
                      )}

                      {/* Render code chunks beautifully */}
                      {msg.file.type === 'json' && (
                        <div className="space-y-1.5">
                          <div className="text-[9px] font-mono font-bold uppercase flex items-center gap-1 text-inherit">
                            <Code size={10} />
                            DATA_OBJECT: {msg.file.name} ({msg.file.sizeKb}KB)
                          </div>
                          <pre className="p-3 bg-neutral-900 text-[10px] text-neutral-300 font-mono overflow-x-auto border border-black selection:bg-neutral-800 text-left max-w-full">
                            <code>{msg.file.content}</code>
                          </pre>
                        </div>
                      )}

                      {/* Render PDFs as rich customizable cards */}
                      {msg.file.type === 'pdf' && (
                        <div className={`p-3 border flex items-center justify-between gap-4 font-mono ${
                          isMe ? 'border-neutral-700 bg-neutral-900 text-white' : 'border-neutral-300 bg-white text-black'
                        }`}>
                          <div className="flex items-center gap-2">
                            <File size={16} className={`${isMe ? 'text-white' : 'text-black'}`} />
                            <div className="text-left">
                              <div className="text-[10px] font-bold uppercase truncate max-w-xs">{msg.file.name}</div>
                              <div className="text-[8px] text-neutral-500">{msg.file.sizeKb} KB • PDF_INTEL_DOCUMENT</div>
                            </div>
                          </div>
                          <button
                            onClick={() => triggerDownload(msg.file!)}
                            className={`px-2.5 py-1 text-[9px] font-mono text-xs font-bold border transition-colors flex items-center gap-1 hover:bg-white hover:text-black ${
                              isMe ? 'border-white bg-transparent text-white' : 'border-black bg-black text-white hover:bg-neutral-100 hover:text-black'
                            }`}
                          >
                            <Download size={10} />
                            GET_FILE
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input controls box */}
      <div className="border-t border-black p-4 bg-white">
        {/* If file is staged for attaching */}
        {selectedSimulatedFile && (
          <div className="mb-3 p-2 bg-neutral-100 border border-black flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 truncate">
              {selectedSimulatedFile.type === 'image' && <Image size={14} />}
              {selectedSimulatedFile.type === 'json' && <Code size={14} />}
              {selectedSimulatedFile.type === 'pdf' && <File size={14} />}
              <div>
                <span className="font-bold underline uppercase">{selectedSimulatedFile.name}</span>
                <span className="text-[9px] text-neutral-500 ml-2">({selectedSimulatedFile.type.toUpperCase()} • {selectedSimulatedFile.sizeKb}KB)</span>
              </div>
            </div>
            <button 
              onClick={() => setSelectedSimulatedFile(null)}
              className="text-neutral-500 hover:text-black p-1 border border-transparent hover:border-black transition-colors"
              title="Remove attachment"
            >
              [REMOVE]
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="space-y-3 font-mono">
          {!currentUser ? (
            <div className="text-center py-2.5 text-xs bg-neutral-100 border border-neutral-300 font-bold uppercase">
              ⚠️ REGISTRATION MANDATORY TO DEPLOY TRANSMISSIONS (LOG IN VIA LEFT SIDEBAR)
            </div>
          ) : (
            <div className="flex gap-2 relative">
              {/* Manual Drag and Drop Input */}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleLocalFileUpload} 
                className="hidden" 
                accept="image/*,application/json,.json,.txt,.pdf"
              />

              {/* Attach Dropdown Panel */}
              <div ref={dropdownRef} className="relative">
                <button
                  id="attach-media-btn"
                  type="button"
                  onClick={() => setShowAttachmentDropdown(!showAttachmentDropdown)}
                  className="h-10 px-3 border border-black hover:bg-black hover:text-white transition-colors py-2 flex items-center justify-center gap-1.5 text-xs text-black font-semibold cursor-pointer"
                >
                  <Paperclip size={14} />
                  Attach Data/Media
                </button>

                {showAttachmentDropdown && (
                  <div className="absolute bottom-12 left-0 w-56 bg-white border-2 border-black z-30 font-mono text-xs shadow-none">
                    <div className="p-2 border-b border-black font-bold uppercase bg-black text-white text-[10px] tracking-wide">
                      Select Simulated Asset:
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => simulateAttachment('image')}
                      className="w-full text-left p-2.5 hover:bg-neutral-100 transition-colors uppercase text-[10px] flex items-center gap-2 border-b border-neutral-200"
                    >
                      <Image size={12} />
                      Image (Base64 Visualizer)
                    </button>

                    <button
                      type="button"
                      onClick={() => simulateAttachment('json')}
                      className="w-full text-left p-2.5 hover:bg-neutral-100 transition-colors uppercase text-[10px] flex items-center gap-2 border-b border-neutral-200"
                    >
                      <Code size={12} />
                      JSON System Diagnostics
                    </button>

                    <button
                      type="button"
                      onClick={() => simulateAttachment('pdf')}
                      className="w-full text-left p-2.5 hover:bg-neutral-100 transition-colors uppercase text-[10px] flex items-center gap-2 border-b border-neutral-200"
                    >
                      <File size={12} />
                      PDF Platform Intel Document
                    </button>

                    <div className="p-2 border-b border-neutral-200 font-bold uppercase bg-neutral-100 text-[8px] text-neutral-500 tracking-wide">
                      Upload local computer file:
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        fileInputRef.current?.click();
                        setShowAttachmentDropdown(false);
                      }}
                      className="w-full text-left p-2.5 hover:bg-neutral-100 transition-colors uppercase text-[10px] flex items-center gap-2 text-black font-bold"
                    >
                      <Paperclip size={12} />
                      Browse Hardware...
                    </button>
                  </div>
                )}
              </div>

              {/* Text Input Field */}
              <input
                id="word-chat-textbox"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Secure text transmission details. Type info package..."
                className="flex-1 min-w-0 border border-black bg-white text-black px-3 py-2 text-xs rounded-none focus:outline-none placeholder-neutral-400"
              />

              {/* Submit Action Button */}
              <button
                id="send-broadcast-btn"
                type="submit"
                disabled={!inputText.trim() && !selectedSimulatedFile}
                className={`h-10 px-4 border border-black bg-black text-white hover:bg-white hover:text-black transition-all flex items-center justify-center gap-1 text-xs cursor-pointer ${
                  !inputText.trim() && !selectedSimulatedFile ? 'opacity-50 cursor-not-allowed bg-neutral-300 border-neutral-300' : ''
                }`}
              >
                <Send size={12} />
                SEND
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
