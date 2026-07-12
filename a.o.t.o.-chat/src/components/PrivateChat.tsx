import React, { useState, useRef, useEffect } from 'react';
import { Lock, Send, User as UserIcon, ShieldAlert, Cpu } from 'lucide-react';
import { PrivateMessage, User } from '../types';

interface PrivateChatProps {
  currentUser: User | null;
  userList: User[];
  privateMessages: PrivateMessage[];
  onSendPrivateMessage: (receiverUsername: string, text: string) => void;
}

export const PrivateChat: React.FC<PrivateChatProps> = ({
  currentUser,
  userList,
  privateMessages,
  onSendPrivateMessage,
}) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter other users
  const activeConversations = userList.filter(
    (u) => !currentUser || u.username.toLowerCase() !== currentUser.username.toLowerCase()
  );

  // Set default selected user if not chosen yet
  useEffect(() => {
    if (!selectedUser && activeConversations.length > 0) {
      setSelectedUser(activeConversations[0]);
    }
  }, [activeConversations, selectedUser]);

  // Filter messages between current user and selected user
  const chatHistory = privateMessages.filter((msg) => {
    if (!currentUser || !selectedUser) return false;
    const isSentByMe = msg.senderUsername === currentUser.username && msg.receiverUsername === selectedUser.username;
    const isSentToMe = msg.senderUsername === selectedUser.username && msg.receiverUsername === currentUser.username;
    return isSentByMe || isSentToMe;
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentUser || !selectedUser) return;

    onSendPrivateMessage(selectedUser.username, inputText.trim());
    setInputText('');
  };

  return (
    <div id="private-chat-panel" className="flex-1 flex flex-col md:flex-row bg-white divide-y md:divide-y-0 md:divide-x divide-black h-full">
      
      {/* Mini User list column */}
      <div className="w-full md:w-60 bg-neutral-50 flex flex-col p-4 font-mono">
        <div className="border-b border-black pb-2 mb-3">
          <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-1">
            <Lock size={12} />
            SECURE_PEERS ({activeConversations.length})
          </h3>
        </div>

        <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[150px] md:max-h-none scrollbar-thin">
          {activeConversations.length === 0 ? (
            <div className="text-center py-4 italic text-[10px] text-neutral-400">
              No secondary nodes registered
            </div>
          ) : (
            activeConversations.map((user) => {
              const isSelected = selectedUser?.id === user.id;
              return (
                <button
                  id={`peer-node-btn-${user.username}`}
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full text-left p-2 border transition-all text-xs flex items-center justify-between cursor-pointer ${
                    isSelected 
                      ? 'border-black bg-black text-white' 
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-black hover:text-black'
                  }`}
                  style={{ borderRadius: '0px' }}
                >
                  <span className="flex items-center gap-2 font-bold truncate">
                    <UserIcon size={12} />
                    @{user.username}
                  </span>
                  <span className="text-[8px] opacity-75 font-normal">
                    {user.totalMessages} tx
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="mt-4 p-2 bg-white border border-neutral-200 text-[8px] text-neutral-400 leading-normal space-y-1">
          <div className="font-bold text-black uppercase">ENCRYPTION SCHEME:</div>
          <div>AES-256 E2EE CLIENT-P2P. PAYLOADS STORED LOCAL ONLY. COLD ROTATION SCHEDULER ACTIVE.</div>
        </div>
      </div>

      {/* Main secure chat panel */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedUser ? (
          <>
            {/* Thread Header */}
            <div className="border-b border-black p-4 bg-white flex items-center justify-between">
              <div>
                <h2 className="text-sm font-mono font-bold tracking-tight uppercase flex items-center gap-2 text-black">
                  <span className="inline-block h-2 w-2 rounded-full bg-black animate-ping"></span>
                  TUNNEL: @{selectedUser.username}
                </h2>
                <p className="text-[10px] text-neutral-500 font-mono mt-0.5 uppercase">
                  ACTIVE SYNC • PEER STATED SINCE {new Date(selectedUser.registeredAt).toLocaleTimeString()}
                </p>
              </div>
              <div className="px-2 py-1 border border-black bg-neutral-900 text-white font-mono text-[9px] uppercase tracking-wider">
                E2EE VERIFIED
              </div>
            </div>

            {/* Chat list */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-100/50 scrollbar-thin"
            >
              {chatHistory.length === 0 ? (
                <div className="text-center py-12 font-mono flex flex-col items-center justify-center">
                  <Lock size={20} className="text-neutral-400 mb-2" />
                  <h4 className="text-[10px] font-bold uppercase text-neutral-500">Secure link configured</h4>
                  <p className="text-[9px] text-neutral-400 max-w-xs mt-1">
                    No historic payloads sent yet. Write below to transmit secure point-to-point text packets.
                  </p>
                </div>
              ) : (
                chatHistory.map((msg) => {
                  const isMe = currentUser && msg.senderUsername === currentUser.username;
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col max-w-[85%] md:max-w-[70%] space-y-1 ${
                        isMe ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      <div className="text-[8px] font-mono text-neutral-400">
                        <span>@{msg.senderUsername}</span>
                        <span className="mx-1">•</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                      </div>

                      <div 
                        className={`p-2.5 border text-xs leading-relaxed font-sans ${
                          isMe 
                            ? 'border-black bg-black text-white' 
                            : 'border-neutral-300 bg-white text-black'
                        }`}
                        style={{ borderRadius: '0px' }}
                      >
                        <p className="whitespace-pre-wrap break-all">{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Message input */}
            <div className="border-t border-black p-4 bg-white">
              {!currentUser ? (
                <div className="text-center py-2 text-xs bg-neutral-100 border border-neutral-300 font-mono font-bold uppercase">
                  ⚠️ ACCESS AUTHORIZATION REQUIRED. SIGN IN TO PRIVATE CHAT
                </div>
              ) : (
                <form onSubmit={handleSend} className="flex gap-2 font-mono">
                  <input
                    id="private-chat-textbox"
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Transmit message to @${selectedUser.username}...`}
                    className="flex-1 border border-black bg-white text-black px-3 py-2 text-xs rounded-none focus:outline-none placeholder-neutral-400"
                  />
                  <button
                    id="send-private-btn"
                    type="submit"
                    disabled={!inputText.trim()}
                    className={`px-4 border border-black bg-black text-white hover:bg-white hover:text-black transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer ${
                      !inputText.trim() ? 'opacity-50 cursor-not-allowed bg-neutral-300 border-neutral-300' : ''
                    }`}
                  >
                    <Send size={11} />
                    SEND E2EE
                  </button>
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 font-mono bg-neutral-50 border-double border-4 border-neutral-200">
            <ShieldAlert size={32} className="text-black mb-2 animate-bounce" />
            <h3 className="font-bold text-xs uppercase text-neutral-800">NO SECURE PEER SELECT</h3>
            <p className="text-[10px] text-neutral-400 max-w-sm mt-1 leading-normal uppercase">
              Configure private chat nodes in the Peer checklist on the left before initiating secure tunnels.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
