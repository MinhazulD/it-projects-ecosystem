import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Terminal, Activity, CheckCircle2, Play, CircleDot, 
  Cpu, Send, Trash2, ShieldCheck, RefreshCw, Layers
} from 'lucide-react';
import { AutomatedInsight, TaskStatus, ChatMessage, StreamSource, Product } from '../types';

interface AIAssistantProps {
  insights: AutomatedInsight[];
  tasks: TaskStatus[];
  chatMessages: ChatMessage[];
  streams: StreamSource[];
  products: Product[];
  onTriggerAction: (actionType: string, actionPayload: any) => void;
  onAddLog: (message: string, source: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function AIAssistant({ 
  insights, 
  tasks, 
  chatMessages, 
  streams, 
  products,
  onTriggerAction,
  onAddLog 
}: AIAssistantProps) {
  const [queryInput, setQueryInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiHistory, setAiHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string; action?: string }>>([
    {
      role: 'assistant',
      text: 'Greetings. I am the AOTO AI Orchestrator. I can query state, deploy discount codes, trigger automated cascades, or post messages to the chat sidebar. What tasks shall we execute?',
    }
  ]);

  const historyEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiHistory]);

  const handleQuerySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim() || isLoading) return;

    const userQuery = queryInput.trim();
    setQueryInput('');
    setIsLoading(true);
    
    // Add user query to thread history
    setAiHistory(prev => [...prev, { role: 'user', text: userQuery }]);
    onAddLog(`Dispatched AI query: "${userQuery}"`, 'AI Orchestrator', 'info');

    try {
      const response = await fetch('/api/gemini/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userQuery,
          context: {
            messages: chatMessages.slice(-5), // last 5 messages for brevity
            streams: streams.map(s => ({ title: s.title, streamer: s.streamer, viewers: s.viewerCount })),
            products: products.map(p => ({ title: p.title, price: p.price, desc: p.description }))
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI insights from Gemini gateway.');
      }

      const data = await response.json();
      
      // Update AI history thread with Gemini response
      setAiHistory(prev => [...prev, { 
        role: 'assistant', 
        text: data.answer || 'System online. Tasks performed successfully.',
        action: data.action?.type
      }]);

      // If Gemini returned an automated action, dispatch it optimistically!
      if (data.action) {
        onTriggerAction(data.action.type, data.action.payload);
        onAddLog(`AI Orchestrator executed automated system action: ${data.action.type}`, 'AI Orchestrator', 'success');
      }

    } catch (err: any) {
      console.error(err);
      setAiHistory(prev => [...prev, { 
        role: 'assistant', 
        text: `⚠️ Engine Error: ${err.message || 'Gemini Gateway timeout.'}` 
      }]);
      onAddLog('Failed to process AI Orchestrator query (Gateway Error)', 'AI Orchestrator', 'critical');
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setAiHistory([
      {
        role: 'assistant',
        text: 'Ecosystem state flushed. Orchestration lines clear. Ready for automation.',
      }
    ]);
  };

  return (
    <div className="flex flex-col h-full bg-[#0B0F19] border border-[#1F2937] rounded-xl overflow-hidden shadow-2xl" id="ai-assistant-wrapper">
      {/* Top Header */}
      <div className="p-4 border-b border-[#1F2937] bg-slate-950/40 flex items-center justify-between" id="ai-header">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Cpu className="w-5 h-5 text-[#00F2FE]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#00F2FE] rounded-full border-2 border-[#0B0F19] animate-pulse"></span>
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#00F2FE] tracking-[0.2em] uppercase font-sans">AI Assistant & Automation</h2>
            <p className="text-[10px] text-slate-500 font-mono">ai.aoto.app</p>
          </div>
        </div>

        <button 
          onClick={clearHistory}
          className="text-slate-500 hover:text-white p-1 rounded-md transition-colors"
          title="Clear AI Thread History"
          id="btn-clear-ai"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Main Two-Row Split View */}
      <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[#1F2937] overflow-hidden">
        
        {/* Left Row: Natural Language Command Center */}
        <div className="flex-1 flex flex-col bg-slate-950/20" id="ai-chat-section">
          {/* Conversation history */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 max-h-[300px] md:max-h-none text-left" id="ai-chat-history">
            {aiHistory.map((h, idx) => (
              <div 
                key={idx} 
                className={`p-3 rounded-lg border text-xs leading-relaxed max-w-[90%] ${
                  h.role === 'user' 
                    ? 'ml-auto bg-[#1F2937]/50 border-[#1F2937] text-white' 
                    : 'bg-[#1F2937]/20 border-[#1F2937] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <Sparkles className={`w-3.5 h-3.5 ${h.role === 'user' ? 'text-slate-400' : 'text-[#00F2FE]'}`} />
                  <span className="uppercase font-mono text-[10px]">
                    {h.role === 'user' ? 'HUMAN OPERATOR' : 'AOTO AUTOMATION CORE'}
                  </span>
                </div>
                <p className="font-sans break-words">{h.text}</p>
                {h.action && (
                  <div className="mt-2 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-1 px-2 rounded flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Triggered action: {h.action}</span>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="p-3 rounded-lg bg-[#1F2937]/30 border border-[#1F2937] text-xs text-slate-400 max-w-[90%]">
                <div className="flex items-center gap-2 font-mono text-[10px] text-[#00F2FE] font-bold">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00F2FE]" />
                  <span>LLM GROUNDING ENGINE PROCESS...</span>
                </div>
              </div>
            )}
            <div ref={historyEndRef} />
          </div>

          {/* Prompt Command bar */}
          <form onSubmit={handleQuerySubmit} className="p-3 border-t border-[#1F2937] bg-[#0B0F19]/50" id="ai-query-form">
            <div className="relative flex items-center">
              <input 
                type="text" 
                placeholder="Ask AI to share product, draft chat, alerts..."
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                className="w-full bg-black border border-[#1F2937] rounded-xl pl-4 pr-12 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00F2FE]"
                id="ai-prompt-input"
              />
              
              <button 
                type="submit"
                disabled={!queryInput.trim() || isLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#00F2FE]/10 text-[#00F2FE] hover:bg-[#00F2FE] hover:text-slate-950 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#00F2FE] transition-all"
                id="ai-submit-btn"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-1.5 flex justify-between items-center px-1">
              <span className="text-[9px] text-slate-500 font-mono">Try: "Share the cyber-viper link in chat" or "Make a discount"</span>
              <span className="text-[9px] text-emerald-500 font-mono flex items-center gap-0.5">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Gemini 3.5 Grounded
              </span>
            </div>
          </form>
        </div>

        {/* Right Row: Automated Insights feed & background tracker */}
        <div className="w-full md:w-64 flex flex-col bg-[#070A11]" id="ai-metrics-section">
          
          {/* Live data cascades */}
          <div className="flex-1 p-3 flex flex-col overflow-hidden" id="ai-insights-cascade">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-2.5 font-sans">
              <Activity className="w-3.5 h-3.5 text-[#00F2FE]" />
              Insights Cascade
            </span>

            <div className="flex-1 overflow-y-auto space-y-2 max-h-[160px] md:max-h-none" id="insights-log-list">
              {insights.map((ins) => (
                <div 
                  key={ins.id} 
                  className={`p-2 rounded text-[11px] font-mono border ${
                    ins.type === 'success' ? 'bg-[#10B981]/5 border-emerald-500/20 text-emerald-400' :
                    ins.type === 'warning' ? 'bg-amber-500/5 border-amber-500/20 text-amber-400' :
                    ins.type === 'critical' ? 'bg-red-500/5 border-red-500/20 text-red-400' :
                    'bg-[#0B0F19] border-[#1F2937] text-slate-400'
                  }`}
                  id={`insight-${ins.id}`}
                >
                  <div className="flex items-center justify-between font-bold mb-0.5">
                    <span>{ins.source.toUpperCase()}</span>
                    <span className="text-[9px] text-slate-500">{ins.timestamp}</span>
                  </div>
                  <p className="leading-tight text-slate-300">{ins.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Timely background task tracking panel */}
          <div className="p-3 border-t border-[#1F2937] bg-[#0B0F19]/30" id="ai-task-tracker">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-2.5 font-sans">
              <Terminal className="w-3.5 h-3.5 text-[#00F2FE]" />
              Background Overview
            </span>

            <div className="space-y-2" id="tasks-list">
              {tasks.map((tk) => (
                <div key={tk.id} className="text-[11px] font-mono space-y-1 p-1.5 bg-[#070A11] border border-[#1F2937] rounded" id={`task-${tk.id}`}>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="truncate max-w-[130px]">{tk.name}</span>
                    {tk.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    {tk.status === 'running' && <CircleDot className="w-3.5 h-3.5 text-[#00F2FE] animate-pulse" />}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${tk.status === 'completed' ? 'bg-emerald-400' : 'bg-[#00F2FE]'}`} 
                        style={{ width: `${tk.progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 text-right w-8">{tk.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
