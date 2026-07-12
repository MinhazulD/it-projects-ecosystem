import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { WorldChat } from './components/WorldChat';
import { PrivateChat } from './components/PrivateChat';
import { SharedGallery } from './components/SharedGallery';
import { ManagementProfile } from './components/ManagementProfile';
import { TerminalLog } from './components/TerminalLog';
import { User, Message, PrivateMessage, SharedFile, SystemLog } from './types';
import {
  defaultUsers,
  defaultMessages,
  defaultPrivateMessages,
  defaultSystemLogs,
} from './initialData';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('world');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Datastore states
  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [privateMessages, setPrivateMessages] = useState<PrivateMessage[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // 1. Core State Initialization with LocalStorage persistence checks
  useEffect(() => {
    // Users
    const storedUsers = localStorage.getItem('aoto_users');
    let initializedUsers = defaultUsers;
    if (storedUsers) {
      try {
        initializedUsers = JSON.parse(storedUsers);
      } catch (e) {
        console.error('Core Datastore corrupted. Restoring backup config.', e);
      }
    }
    setUsers(initializedUsers);
    localStorage.setItem('aoto_users', JSON.stringify(initializedUsers));

    // Messages
    const storedMessages = localStorage.getItem('aoto_messages');
    let initializedMessages = defaultMessages;
    if (storedMessages) {
      try {
        initializedMessages = JSON.parse(storedMessages);
      } catch (e) {
        console.error(e);
      }
    }
    setMessages(initializedMessages);
    localStorage.setItem('aoto_messages', JSON.stringify(initializedMessages));

    // Private Messages
    const storedPMs = localStorage.getItem('aoto_private_messages');
    let initializedPMs = defaultPrivateMessages;
    if (storedPMs) {
      try {
        initializedPMs = JSON.parse(storedPMs);
      } catch (e) {
        console.error(e);
      }
    }
    setPrivateMessages(initializedPMs);
    localStorage.setItem('aoto_private_messages', JSON.stringify(initializedPMs));

    // System Logs
    const storedLogs = localStorage.getItem('aoto_system_logs');
    let initializedLogs = defaultSystemLogs;
    if (storedLogs) {
      try {
        initializedLogs = JSON.parse(storedLogs);
      } catch (e) {
        console.error(e);
      }
    }
    setLogs(initializedLogs);
    localStorage.setItem('aoto_system_logs', JSON.stringify(initializedLogs));

    // Active User session
    const storedSession = localStorage.getItem('aoto_current_user');
    if (storedSession) {
      try {
        setCurrentUser(JSON.parse(storedSession));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Helper utility to write general updates
  const updateStore = (key: string, data: any, stateSetter: (v: any) => void) => {
    stateSetter(data);
    localStorage.setItem(key, JSON.stringify(data));
  };

  const addLog = (type: 'SYSTEM' | 'DATA' | 'CHAT' | 'AUTH', message: string) => {
    const newLog: SystemLog = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      type,
      message,
    };
    const updated = [...logs, newLog];
    updateStore('aoto_system_logs', updated, setLogs);
  };

  // Helper helper to update single user bandwidth & stats across the system database
  const bumpUserStats = (username: string, addedKb: number, incrementMessagesCount = true) => {
    const updatedUsers = users.map((u) => {
      if (u.username === username) {
        return {
          ...u,
          bandwidthConsumed: u.bandwidthConsumed + addedKb,
          totalMessages: incrementMessagesCount ? u.totalMessages + 1 : u.totalMessages,
        };
      }
      return u;
    });

    updateStore('aoto_users', updatedUsers, setUsers);

    // Sync current session user is they are me
    if (currentUser && currentUser.username === username) {
      const updatedMe = {
        ...currentUser,
        bandwidthConsumed: currentUser.bandwidthConsumed + addedKb,
        totalMessages: incrementMessagesCount ? currentUser.totalMessages + 1 : currentUser.totalMessages,
      };
      setCurrentUser(updatedMe);
      localStorage.setItem('aoto_current_user', JSON.stringify(updatedMe));
    }
  };

  // 2. Authentication Logic (Silent automatic Register/Login)
  const handleLoginRegister = (username: string, pass: string) => {
    const userLower = username.toLowerCase();
    const existing = users.find((u) => u.username.toLowerCase() === userLower);

    if (existing) {
      // Login successfully
      setCurrentUser(existing);
      localStorage.setItem('aoto_current_user', JSON.stringify(existing));
      addLog('AUTH', `[ACCESS]: User @${existing.username} logged in successfully via AES-key.`);
    } else {
      // Register since name does not exist
      const newUser: User = {
        id: `usr-${Date.now()}`,
        username: username,
        registeredAt: Date.now(),
        totalMessages: 0,
        bandwidthConsumed: 0.1, // Initial setup bandwidth
      };
      const updatedUsers = [...users, newUser];
      updateStore('aoto_users', updatedUsers, setUsers);
      
      setCurrentUser(newUser);
      localStorage.setItem('aoto_current_user', JSON.stringify(newUser));
      addLog('AUTH', `[REGISTRATION]: New node @${username} established. Welcome to A.O.T.O. chat.`);
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      addLog('AUTH', `[TERMINATE]: Operative @${currentUser.username} closed secure terminal session.`);
    }
    setCurrentUser(null);
    localStorage.removeItem('aoto_current_user');
  };

  // 3. File attachments & message broker integration
  const handleSendMessage = (text: string, fileAttachment?: SharedFile) => {
    if (!currentUser) return;

    let totalPayloadSizeKb = 0.5; // Base socket text frame size
    let fileToSave: SharedFile | undefined = undefined;

    if (fileAttachment) {
      fileToSave = {
        ...fileAttachment,
        senderUsername: currentUser.username,
        timestamp: Date.now(),
      };
      totalPayloadSizeKb += fileAttachment.sizeKb;
    }

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      text: text,
      timestamp: Date.now(),
      file: fileToSave,
    };

    const updatedMessages = [...messages, newMsg];
    updateStore('aoto_messages', updatedMessages, setMessages);

    // Apply stats upgrades
    bumpUserStats(currentUser.username, totalPayloadSizeKb, true);

    addLog('CHAT', `[GLOBAL_TX]: @${currentUser.username} sent packet. size: ${totalPayloadSizeKb.toFixed(1)}KB`);

    if (fileAttachment) {
      addLog('DATA', `[PAYLOAD]: File ${fileAttachment.name} with ${fileAttachment.type.toUpperCase()} layout index active.`);
    }
  };

  // 1-on-1 private E2EE thread routing
  const handleSendPrivateMessage = (receiverUsername: string, text: string) => {
    if (!currentUser) return;

    const newPM: PrivateMessage = {
      id: `pm-${Date.now()}`,
      senderId: currentUser.id,
      senderUsername: currentUser.username,
      receiverId: users.find((u) => u.username === receiverUsername)?.id || 'unknown',
      receiverUsername,
      text,
      timestamp: Date.now(),
    };

    const updatedPMs = [...privateMessages, newPM];
    updateStore('aoto_private_messages', updatedPMs, setPrivateMessages);

    // Apply E2EE transmission bandwidth cost bump
    bumpUserStats(currentUser.username, 0.8, true);

    addLog('CHAT', `[SECURE_TUNNEL]: Point-to-point text package dispatched to node @${receiverUsername}.`);
  };

  // Extract shared files from messages to feed Shared Data Gallery cleanly
  // Keeps it synced perfectly with what users post or delete!
  const getAllSharedFiles = (): SharedFile[] => {
    const filesArray: SharedFile[] = [];
    messages.forEach((msg) => {
      if (msg.file) {
        filesArray.push(msg.file);
      }
    });
    return filesArray.sort((a, b) => b.timestamp - a.timestamp);
  };

  const handleDeleteMessage = (msgId: string) => {
    if (!currentUser) return;
    const msg = messages.find((m) => m.id === msgId);
    if (!msg) return;

    // Filter messages
    const updated = messages.filter((m) => m.id !== msgId);
    updateStore('aoto_messages', updated, setMessages);

    addLog('DATA', `[WIPE]: Broadscasted message ${msgId} and associations purged from database cache.`);
  };

  // 4. Administrative Diagnostic Operations
  const handleResetAllData = () => {
    localStorage.removeItem('aoto_users');
    localStorage.removeItem('aoto_messages');
    localStorage.removeItem('aoto_private_messages');
    localStorage.removeItem('aoto_system_logs');
    localStorage.removeItem('aoto_current_user');

    setUsers(defaultUsers);
    setMessages(defaultMessages);
    setPrivateMessages(defaultPrivateMessages);
    
    // Refresh current operative
    setCurrentUser(null);
    setActiveTab('world');

    // Create single restart default log
    const resetLogs: SystemLog[] = [
      {
        id: `log-init-${Date.now()}`,
        timestamp: Date.now(),
        type: 'SYSTEM',
        message: '[FACTORY_RESET]: Datastore kernels truncated. Clean defaults initialized successfully.',
      },
    ];
    setLogs(resetLogs);
    localStorage.setItem('aoto_system_logs', JSON.stringify(resetLogs));
  };

  const handleInjectUser = (username: string) => {
    const newUser: User = {
      id: `usr-injected-${Date.now()}`,
      username: username,
      registeredAt: Date.now(),
      totalMessages: Math.floor(Math.random() * 40 + 5),
      bandwidthConsumed: parseFloat((Math.random() * 450 + 10).toFixed(1)),
    };

    const updatedUsers = [...users, newUser];
    updateStore('aoto_users', updatedUsers, setUsers);

    addLog('SYSTEM', `[INJECT]: Virtual peer Node @${username} synthetic variables appended to local user list.`);
  };

  const handleAddBandwidth = (amountKb: number) => {
    if (!currentUser) return;
    bumpUserStats(currentUser.username, amountKb, false);
    addLog('SYSTEM', `[CALIBRATION]: Forced bandwidth trace simulation run. Added ${amountKb}KB payload metrics.`);
  };

  const handleInjectTelemetryTrace = () => {
    const traceEvents = [
      { type: 'SYSTEM' as const, msg: '[TRACE]: Core virtual paging threshold checked. Node is 100% compliant.' },
      { type: 'SYSTEM' as const, msg: '[DIAG]: Hot Module Replacement bypass protocol loaded. Frames isolated.' },
      { type: 'DATA' as const, msg: '[TRX]: Incoming dummy diagnostic telemetry packet received from exit-relay.' },
      { type: 'AUTH' as const, msg: '[SECURITY]: Periodic AES keystore checksum check passed.' },
    ];
    const picked = traceEvents[Math.floor(Math.random() * traceEvents.length)];
    addLog(picked.type, picked.msg);
  };

  const handleClearLogsOnly = () => {
    updateStore('aoto_system_logs', [], setLogs);
  };

  return (
    <div id="application-root" className="min-h-screen bg-neutral-100 flex items-center justify-center p-0 md:p-4 font-sans selection:bg-black selection:text-white antialiased">
      <div 
        id="app-container" 
        className="w-full max-w-7xl bg-white border-2 border-black flex flex-col md:flex-row divide-y md:divide-y-0 divide-black overflow-hidden relative shadow-none"
        style={{ minHeight: 'calc(100vh - 2rem)', borderRadius: '0px' }}
      >
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          onLogout={handleLogout}
          onLoginRegister={handleLoginRegister}
          userList={users}
        />

        {/* Central Active Feed Area */}
        <div id="central-feed-container" className="flex-1 flex flex-col overflow-hidden bg-white">
          {activeTab === 'world' && (
            <WorldChat
              messages={messages}
              currentUser={currentUser}
              onSendMessage={handleSendMessage}
              onDeleteMessage={handleDeleteMessage}
            />
          )}

          {activeTab === 'private' && (
            <PrivateChat
              currentUser={currentUser}
              userList={users}
              privateMessages={privateMessages}
              onSendPrivateMessage={handleSendPrivateMessage}
            />
          )}

          {activeTab === 'shared' && (
            <SharedGallery
              files={getAllSharedFiles()}
              currentUserUsername={currentUser?.username}
              onDeleteFile={(fileId) => {
                // Delete parent message that contains this file Attachment
                const targetMsg = messages.find((m) => m.file?.id === fileId);
                if (targetMsg) {
                  handleDeleteMessage(targetMsg.id);
                }
              }}
            />
          )}

          {activeTab === 'profile' && (
            <ManagementProfile
              currentUser={currentUser}
              userList={users}
              messages={messages}
              privateMessages={privateMessages}
              files={getAllSharedFiles()}
              onResetAllData={handleResetAllData}
              onInjectUser={handleInjectUser}
              onAddBandwidth={handleAddBandwidth}
            />
          )}
        </div>

        {/* Right-Side Technical Log terminal panel */}
        <TerminalLog
          logs={logs}
          onClearLogs={handleClearLogsOnly}
          onSimulateEvent={handleInjectTelemetryTrace}
        />
      </div>
    </div>
  );
}
