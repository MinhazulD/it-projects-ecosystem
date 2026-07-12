import React, { useEffect, useRef } from 'react';
import { Terminal, ShieldAlert, Cpu, Trash2 } from 'lucide-react';
import { SystemLog } from '../types';

interface TerminalLogProps {
  logs: SystemLog[];
  onClearLogs: () => void;
  onSimulateEvent: () => void;
}

export const TerminalLog: React.FC<TerminalLogProps> = ({
  logs,
  onClearLogs,
  onSimulateEvent,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColorClass = (type: string) => {
    switch (type) {
      case 'SYSTEM':
        return 'text-[rgb(160,160,160)]';
      case 'DATA':
        return 'text-black font-semibold';
      case 'CHAT':
        return 'text-neutral-700 underline decoration-dotted';
      case 'AUTH':
        return 'text-black font-bold uppercase';
      default:
        return 'text-neutral-500';
    }
  };

  return (
    <div id="right-terminal" className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-black bg-neutral-50 flex flex-col p-4 font-mono text-xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-black mb-3">
        <span className="flex items-center gap-1.5 font-bold tracking-tight">
          <Terminal size={14} />
          SYSTEM_TERM_LOG
        </span>
        <span className="flex h-1.5 w-1.5 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neutral-900 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-neutral-900"></span>
        </span>
      </div>

      <div className="text-[10px] text-neutral-400 uppercase leading-snug mb-3">
        Active Node monitor for internal communication logs, system notifications, and payload triggers.
      </div>

      {/* Log Feed */}
      <div 
        ref={scrollRef}
        id="terminal-logs-feed" 
        className="flex-1 min-h-[150px] max-h-[300px] lg:max-h-none overflow-y-auto border border-black bg-white p-3 space-y-2 mb-3 scrollbar-thin select-all"
      >
        {logs.length === 0 ? (
          <div className="text-neutral-400 text-center py-8 italic text-[10px]">
            [TERM_EMPTY]: No active operations logged.
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="text-[10px] leading-tight border-b border-neutral-100 pb-1.5 last:border-0 hover:bg-neutral-50">
              <span className="text-neutral-400 block sm:inline mr-1">
                [{new Date(log.timestamp).toLocaleTimeString()}]
              </span>
              <span className={`inline-block mr-1.5 font-bold text-[9px] px-1 py-0.2 border border-black ${
                log.type === 'SYSTEM' ? 'bg-neutral-200' : 
                log.type === 'AUTH' ? 'bg-black text-white' : 
                log.type === 'DATA' ? 'bg-white text-black font-extrabold' : 'bg-neutral-100'
              }`}>
                {log.type}
              </span>
              <span className={`${getLogColorClass(log.type)} text-[11px] break-all sm:break-normal`}>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Terminal Controls */}
      <div className="space-y-2 bg-white p-2.5 border border-black">
        <button
          id="simulate-term-btn"
          onClick={onSimulateEvent}
          className="w-full border border-black bg-black text-white hover:bg-white hover:text-black hover:border-black font-bold uppercase py-1.5 text-[10px] tracking-wide transition-colors duration-150 flex items-center justify-center gap-1 cursor-pointer"
        >
          <Cpu size={12} />
          Inject Telemetry Trace
        </button>

        <button
          id="clear-term-btn"
          onClick={onClearLogs}
          className="w-full border border-neutral-300 bg-white text-neutral-500 hover:border-black hover:text-black font-bold uppercase py-1.5 text-[10px] tracking-wide transition-colors duration-150 flex items-center justify-center gap-1 cursor-pointer"
        >
          <Trash2 size={12} />
          Clear Log Stream
        </button>
      </div>

      <div className="mt-4 p-2 bg-neutral-100 border border-neutral-200 rounded-none flex items-start gap-1.5 text-[9px] text-neutral-500">
        <ShieldAlert size={12} className="shrink-0 mt-0.5 text-black" />
        <p className="leading-tight">
          OPERATOR ADVISORY: All transmitted data packets undergo instant client-side isolation hashing with auto-flushing. Ensure LocalStorage backups are verified periodically in operations profiles.
        </p>
      </div>
    </div>
  );
};
