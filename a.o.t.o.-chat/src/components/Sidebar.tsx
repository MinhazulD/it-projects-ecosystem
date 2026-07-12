import React from 'react';
import { Globe, Lock, FileCode, User as UserIcon, LogOut, Terminal, Radio } from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onLogout: () => void;
  onLoginRegister: (username: string, pass: string) => void;
  userList: User[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onLoginRegister,
  userList,
}) => {
  const [usernameInput, setUsernameInput] = React.useState('');
  const [passwordInput, setPasswordInput] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) {
      setErrorMsg('MISSING IDENTIFIER');
      return;
    }
    setErrorMsg('');
    onLoginRegister(usernameInput.trim(), passwordInput.trim());
    setUsernameInput('');
    setPasswordInput('');
  };

  const tabs = [
    { id: 'world', name: 'World Chat', icon: Globe },
    { id: 'private', name: 'Private Chat', icon: Lock },
    { id: 'shared', name: 'Shared Data', icon: FileCode },
    { id: 'profile', name: 'Management Profile', icon: UserIcon },
  ];

  return (
    <div id="left-sidebar" className="w-full md:w-80 border-b md:border-b-0 md:border-r border-black bg-white flex flex-col p-6 font-sans">
      {/* Platform Branding */}
      <div id="brand-container" className="mb-8 border-2 border-black p-4 bg-black text-white relative">
        <div className="absolute right-2 top-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
        </div>
        <div id="brand-title" className="font-mono text-xl tracking-tighter font-bold uppercase flex items-center gap-2">
          <Terminal size={20} className="stroke-[2.5]" />
          A.O.T.O. Chat
        </div>
        <div id="brand-subtitle" className="font-mono text-[9px] mt-2 text-neutral-400 leading-tight">
          ANONYMOUS OPEN TEXT OPERATIONS // CLASSIFIED INTEL NODE.V8
        </div>
      </div>

      {/* Connection Status & Auth Module */}
      <div id="auth-status-container" className="mb-6 p-4 border border-black bg-neutral-50 font-mono text-xs">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-300">
          <span className="font-bold text-[10px] tracking-wider text-neutral-500 uppercase">ACCESS CONTROL</span>
          <span className={`inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 border ${
            currentUser ? 'border-black bg-black text-white' : 'border-neutral-400 text-neutral-500'
          }`}>
            {currentUser ? 'OPERATIVE' : 'ANONYMOUS'}
          </span>
        </div>

        {currentUser ? (
          <div id="operative-profile-card">
            <div className="mb-1 text-neutral-500 text-[10px]">CURRENT NODE ID:</div>
            <div className="font-bold text-sm truncate mb-3 text-black">@{currentUser.username}</div>
            
            <div className="grid grid-cols-2 gap-2 mb-4 text-[10px] text-neutral-600 bg-white p-2 border border-neutral-200">
              <div>
                <span className="block text-[8px] text-neutral-400">SESSION:</span>
                ACTIVE
              </div>
              <div>
                <span className="block text-[8px] text-neutral-400">BANDWIDTH:</span>
                {currentUser.bandwidthConsumed.toFixed(1)} KB
              </div>
            </div>

            <button
              id="logout-btn"
              onClick={onLogout}
              className="w-full border border-black bg-white text-black text-xs font-bold py-2 rounded-none hover:bg-black hover:text-white transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut size={13} />
              Terminate Token
            </button>
          </div>
        ) : (
          <form id="auth-form" onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[9px] font-bold text-neutral-500 uppercase mb-1">Operative Username</label>
              <input
                id="auth-username-input"
                type="text"
                placeholder="OPERATOR_CODE..."
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                maxLength={20}
                className="w-full border border-black bg-white text-black px-2 py-1.5 text-xs rounded-none focus:outline-none uppercase placeholder-neutral-400"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-neutral-500 uppercase mb-1">Access Phrase (Password)</label>
              <input
                id="auth-password-input"
                type="password"
                placeholder="********"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full border border-black bg-white text-black px-2 py-1.5 text-xs rounded-none focus:outline-none placeholder-neutral-400"
              />
            </div>

            {errorMsg && (
              <div className="text-[10px] text-black bg-neutral-200 border border-black p-1 text-center font-bold">
                ⚠️ ERROR: {errorMsg}
              </div>
            )}

            <button
              id="login-submit-btn"
              type="submit"
              className="w-full border border-black bg-black text-white text-xs font-bold py-2 rounded-none hover:bg-white hover:text-black transition-colors uppercase tracking-wider cursor-pointer"
            >
              Authorize / Register
            </button>
            <div className="text-[9px] text-neutral-400 text-center uppercase leading-tight pt-1">
              New handle auto-registers on submit
            </div>
          </form>
        )}
      </div>

      {/* Navigation Tabs */}
      <div id="nav-tabs-container" className="flex-1 space-y-2 font-mono">
        <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest pl-1 mb-2">OPERATIONS</div>
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              id={`tab-btn-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center justify-between border ${
                isActive 
                  ? 'border-black bg-black text-white' 
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-black hover:text-black'
              } p-3 rounded-none transition-all text-xs text-left cursor-pointer`}
            >
              <span className="flex items-center gap-3 font-semibold uppercase">
                <IconComponent size={15} />
                {tab.name}
              </span>
              <span className={`text-[10px] ${isActive ? 'text-white' : 'text-neutral-400'}`}>
                {tab.id === 'world' && <Radio size={12} className="animate-pulse" />}
                {tab.id === 'private' && `(${userList.length})`}
                {tab.id === 'shared' && 'FILE'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer system details */}
      <div id="sidebar-footer" className="mt-auto pt-6 border-t border-neutral-200 font-mono text-[9px] text-neutral-400 space-y-1">
        <div>PROTOCOL: RFC-1033 SECURE</div>
        <div>DATA DECRYPTION: AES-LOCAL</div>
        <div>COORDINATES: CLOUD-CONTAINER</div>
      </div>
    </div>
  );
};
