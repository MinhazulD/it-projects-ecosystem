import React from 'react';
import { User, Message, PrivateMessage, SharedFile } from '../types';
import { Cpu, Trash, Radio, ShieldAlert, ArrowUpRight, Activity } from 'lucide-react';

interface ManagementProfileProps {
  currentUser: User | null;
  userList: User[];
  messages: Message[];
  privateMessages: PrivateMessage[];
  files: SharedFile[];
  onResetAllData: () => void;
  onInjectUser: (username: string) => void;
  onAddBandwidth: (amountKb: number) => void;
}

export const ManagementProfile: React.FC<ManagementProfileProps> = ({
  currentUser,
  userList,
  messages,
  privateMessages,
  files,
  onResetAllData,
  onInjectUser,
  onAddBandwidth,
}) => {
  const [newPeerName, setNewPeerName] = React.useState('');
  const [injectError, setInjectError] = React.useState('');

  const handleInjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPeerName.trim()) {
      setInjectError('MISSING HANDLE');
      return;
    }
    const cleanName = newPeerName.trim().replace(/\s+/g, '_');
    if (userList.some((u) => u.username.toLowerCase() === cleanName.toLowerCase())) {
      setInjectError('NODE IDENTIFIER ALREADY TAKEN');
      return;
    }
    setInjectError('');
    onInjectUser(cleanName);
    setNewPeerName('');
  };

  // State stats variables
  const countMyPublicMessages = currentUser 
    ? messages.filter((m) => m.username === currentUser.username).length 
    : 0;

  const countMyPrivateMessages = currentUser
    ? privateMessages.filter((pm) => pm.senderUsername === currentUser.username).length
    : 0;

  // Let's count estimated localStorage size
  const getLocalStorageUsage = () => {
    let totalSize = 0;
    try {
      for (const x in localStorage) {
        if (localStorage.hasOwnProperty(x)) {
          totalSize += (localStorage[x].length + x.length) * 2; // Roughly 2 bytes per char
        }
      }
    } catch {
      return 0;
    }
    return parseFloat((totalSize / 1024).toFixed(2)); // in KB
  };

  return (
    <div id="management-profile-panel" className="flex-1 overflow-y-auto p-6 bg-white space-y-6 font-mono text-xs">
      {/* Title Header */}
      <div className="border-b border-black pb-4 mb-4">
        <h2 className="text-sm font-bold tracking-tight uppercase flex items-center gap-1.5 text-black">
          <span className="h-2 w-2 bg-black"></span>
          MANAGEMENT_PROFILE_DASHBOARD
        </h2>
        <p className="text-[10px] text-neutral-500 mt-1 uppercase leading-snug">
          Admin metrics, offline Storage analytics, memory diagnostics, and core simulation parameters.
        </p>
      </div>

      {currentUser ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Operative Specs */}
          <div className="border-2 border-black p-4 space-y-4">
            <h3 className="font-bold border-b border-neutral-200 pb-2 flex items-center gap-2 uppercase tracking-wide">
              <Activity size={14} />
              Operative Authentication Stats
            </h3>
            
            <table className="w-full text-left font-mono">
              <tbody className="divide-y divide-neutral-100">
                <tr>
                  <td className="py-2 font-bold text-neutral-400">OPERATOR:</td>
                  <td className="py-2 text-black font-semibold text-right">@{currentUser.username}</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-neutral-400">REGISTRATION EPOCH:</td>
                  <td className="py-2 text-neutral-600 text-[10px] text-right">
                    {new Date(currentUser.registeredAt).toLocaleString()}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-neutral-400">GLOBAL EMISSIONS:</td>
                  <td className="py-2 text-black font-semibold text-right">
                    {countMyPublicMessages} lines sent
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-neutral-400">PRIVATE SECURE TX:</td>
                  <td className="py-2 text-black font-semibold text-right">
                    {countMyPrivateMessages} lines sent
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-neutral-400">DATA BANDWIDTH:</td>
                  <td className="py-2 text-right">
                    <span className="font-bold font-mono text-xs text-black">{currentUser.bandwidthConsumed.toFixed(1)} KB</span>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Quick calibration triggers */}
            <div className="pt-2">
              <button
                id="load-test-btn"
                onClick={() => onAddBandwidth(125.5)}
                className="w-full border border-black bg-neutral-100 text-black hover:bg-black hover:text-white transition-colors uppercase font-bold py-2 text-[10px]"
              >
                Simulate Payload Transmission (+125.5 KB)
              </button>
            </div>
          </div>

          {/* Database & Memory Indices */}
          <div className="border-2 border-black p-4 space-y-4 bg-neutral-50">
            <h3 className="font-bold border-b border-black pb-2 flex items-center gap-2 uppercase tracking-wide">
              <Cpu size={14} />
              Offline Datastore Indices
            </h3>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="border border-black p-3 bg-white">
                <div className="text-[14px] font-extrabold text-black">{userList.length}</div>
                <div className="text-[8px] text-neutral-500 uppercase mt-1">OPERATIVES RESERVED</div>
              </div>
              <div className="border border-black p-3 bg-white">
                <div className="text-[14px] font-extrabold text-black">{messages.length}</div>
                <div className="text-[8px] text-neutral-500 uppercase mt-1">PUBLIC MESSAGES</div>
              </div>
              <div className="border border-black p-3 bg-white">
                <div className="text-[14px] font-extrabold text-black">{files.length}</div>
                <div className="text-[8px] text-neutral-500 uppercase mt-1">DATA ATTACHMENTS</div>
              </div>
              <div className="border border-black p-3 bg-white">
                <div className="text-[14px] font-extrabold text-black">{getLocalStorageUsage()} KB</div>
                <div className="text-[8px] text-neutral-500 uppercase mt-1">LOCALSTORAGE VOLUME</div>
              </div>
            </div>

            <div className="p-2 border border-black bg-white space-y-1">
              <p className="text-[8px] text-neutral-400 leading-tight uppercase">
                * Zero server costs. LocalStorage operates within a sandbox isolated fully inside the user's web browser environment parameters.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 border-2 border-dashed border-black bg-neutral-50 text-center font-mono">
          <ShieldAlert className="mx-auto text-neutral-400 mb-2" size={24} />
          <h3 className="font-bold text-xs uppercase text-black">RESTRICTED SECTION</h3>
          <p className="text-[10px] text-neutral-500 max-w-sm mx-auto mt-2 leading-relaxed uppercase">
            Administrative diagnostic interfaces require active Node credentials. Configure Operative Handle in the Left Access Control Module before proceeding.
          </p>
        </div>
      )}

      {/* Admin Operations Console */}
      <div className="border-2 border-black p-4 space-y-4">
        <h3 className="font-bold border-b border-neutral-200 pb-2 uppercase tracking-wide flex items-center gap-1">
          <Radio size={14} />
          Core Diagnostic Operations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Peer injector client */}
          <div className="p-3 border border-neutral-300 space-y-2">
            <h4 className="font-bold text-[10px] uppercase text-neutral-700">Client Node Peer Injector</h4>
            <p className="text-[9px] text-neutral-500 leading-tight">
              Inject synthetic peer identities into the client's LocalStorage session for local testing.
            </p>

            <form onSubmit={handleInjectSubmit} className="space-y-2 pt-1 font-mono">
              <div className="flex gap-1.5">
                <input
                  id="peer-inject-input"
                  type="text"
                  placeholder="PEER_HANDLE..."
                  maxLength={15}
                  value={newPeerName}
                  onChange={(e) => setNewPeerName(e.target.value)}
                  className="flex-1 border border-black bg-white text-black px-2 py-1 text-[10px] uppercase focus:outline-none placeholder-neutral-400"
                />
                <button
                  type="submit"
                  className="border border-black bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase px-2 text-[10.5px] cursor-pointer"
                >
                  INJECT
                </button>
              </div>
              {injectError && <div className="text-[9px] font-bold text-black bg-neutral-200 p-1 text-center">{injectError}</div>}
            </form>
          </div>

          {/* Clean system storage */}
          <div className="p-3 border border-neutral-300 space-y-2 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-[10px] uppercase text-neutral-700">Factory Diagnostic Reset</h4>
              <p className="text-[9px] text-neutral-500 leading-tight">
                Instantly clean the complete internal LocalStorage database engines and restore standard mock simulation indexes.
              </p>
            </div>

            <button
              id="reset-state-btn"
              onClick={() => {
                if (confirm('CONFIRM DIAGNOSTIC PROTOCOL: CLEAR ALL OPERATIVE PROFILES AND RESTORE DEFAULT DATA STREAMS?')) {
                  onResetAllData();
                }
              }}
              className="mt-2 w-full border border-black bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase py-2 text-[10px] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Trash size={12} />
              Reset Datastore Core
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
