import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tv, Video, VideoOff, Mic, MicOff, Monitor, Settings, Radio, 
  Users, Layers, Sparkles, RefreshCw, AlertCircle, Eye, ShieldAlert, FileCode
} from 'lucide-react';
import { StreamSource } from '../types';

interface StreamCenterProps {
  streams: StreamSource[];
  activeStreamId: string;
  onSelectStream: (id: string) => void;
  onAddLog: (message: string, source: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function StreamCenter({ streams, activeStreamId, onSelectStream, onAddLog }: StreamCenterProps) {
  const activeStream = streams.find(s => s.id === activeStreamId) || streams[0];
  const [isMuted, setIsMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [bitrate, setBitrate] = useState(4200);
  const [fps, setFps] = useState(60);
  const [latency, setLatency] = useState(14);
  const [showSeoPanel, setShowSeoPanel] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Simulated live stats jitter
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isCamOff || isSharingScreen) {
        setBitrate(prev => Math.floor(prev + (Math.random() * 200 - 100)));
        setFps(prev => Math.max(58, Math.min(60, Math.floor(prev + (Math.random() * 2 - 1)))));
        setLatency(prev => Math.max(8, Math.min(22, Math.floor(prev + (Math.random() * 4 - 2)))));
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [isCamOff, isSharingScreen]);

  // Canvas-based fallback visualization
  useEffect(() => {
    if (isCamOff && !isSharingScreen) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.fillStyle = '#0B0F19';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid Pattern
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.05)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      if (isSharingScreen) {
        // Draw simulated Desktop Screen
        ctx.fillStyle = 'rgba(0, 242, 254, 0.02)';
        ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);
        ctx.strokeStyle = '#00F2FE';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

        // Draw Simulated Code Editor UI
        ctx.fillStyle = '#111827';
        ctx.fillRect(40, 40, canvas.width - 80, canvas.height - 80);

        ctx.fillStyle = '#1F2937';
        ctx.fillRect(40, 40, canvas.width - 80, 30); // Header

        // Code bullets
        ctx.fillStyle = '#00F2FE';
        ctx.fillRect(50, 48, 8, 8);
        ctx.fillStyle = '#00B4D8';
        ctx.fillRect(65, 48, 8, 8);
        ctx.fillStyle = '#10B981';
        ctx.fillRect(80, 48, 8, 8);

        // Draw Lines of Code
        ctx.font = '14px monospace';
        ctx.fillStyle = '#6B7280';
        for (let i = 0; i < 10; i++) {
          ctx.fillText((10 + i).toString(), 60, 100 + i * 22);
        }

        ctx.fillStyle = '#38BDF8';
        ctx.fillText('import { WebRTCStreamer } from "@aoto/core";', 100, 100);
        ctx.fillStyle = '#F472B6';
        ctx.fillText('const streamer = new WebRTCStreamer({', 100, 122);
        ctx.fillStyle = '#FBBF24';
        ctx.fillText('  codec: "AV1",', 100, 144);
        ctx.fillText('  bitrateTarget: 4200000,', 100, 166);
        ctx.fillText('  optimisticUI: true,', 100, 188);
        ctx.fillStyle = '#34D399';
        ctx.fillText('  latencyMode: "subsecond"', 100, 210);
        ctx.fillStyle = '#F472B6';
        ctx.fillText('});', 100, 232);

        // Draw pulsing cursor
        if (Math.floor(frame / 20) % 2 === 0) {
          ctx.fillStyle = '#00F2FE';
          ctx.fillRect(280, 218, 10, 15);
        }

        // Mini preview window label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(45, 80, 140, 24);
        ctx.fillStyle = '#00F2FE';
        ctx.font = '11px sans-serif';
        ctx.fillText('SCREEN SHARE ACTIVE', 55, 96);
      } else {
        // Camera / Stream visualizer
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);

        // Audio responsive waves
        const totalCircles = 4;
        for (let i = totalCircles; i > 0; i--) {
          const radius = 60 + i * 40 + Math.sin(frame * 0.05 + i) * 15;
          const alpha = (0.4 / i) * (isMuted ? 0.1 : 1);
          ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
          ctx.lineWidth = 3 - i * 0.5;
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.stroke();

          // Outer secondary emerald ring
          if (i === 2) {
            ctx.strokeStyle = `rgba(16, 185, 129, ${alpha * 0.5})`;
            ctx.strokeRect(-radius, -radius, radius * 2, radius * 2);
          }
        }

        // Central Hologram
        ctx.shadowColor = '#00F2FE';
        ctx.shadowBlur = 20;
        ctx.fillStyle = 'rgba(0, 242, 254, 0.15)';
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#00F2FE';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.restore();

        // Overlay status text on Canvas
        ctx.fillStyle = 'rgba(11, 15, 25, 0.6)';
        ctx.fillRect(20, 20, 190, 40);
        ctx.strokeStyle = 'rgba(0, 242, 254, 0.3)';
        ctx.strokeRect(20, 20, 190, 40);

        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#00F2FE';
        ctx.fillText(`FEED: ${activeStream.streamer.toUpperCase()}`, 32, 36);
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(`Mode: WebRTC low-latency`, 32, 52);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isCamOff, isSharingScreen, activeStreamId, isMuted]);

  // Turn local camera stream on/off
  const toggleCamera = async () => {
    if (isCamOff) {
      // Turn camera on
      try {
        const constraints = { video: { width: 1280, height: 720 }, audio: true };
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
        setIsCamOff(false);
        onAddLog('Local hardware camera feed active (WebRTC local loopback initiated)', 'Stream Center', 'success');
      } catch (err) {
        console.warn('Camera access denied or unavailable, using canvas fallback.', err);
        setIsCamOff(false); // Enable the canvas fallback
        onAddLog('Camera access unavailable. Fallback to ambient WebRTC render buffer.', 'Stream Center', 'info');
      }
    } else {
      // Turn camera off
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsCamOff(true);
      onAddLog('Local camera feed deactivated', 'Stream Center', 'info');
    }
  };

  const toggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      onAddLog(next ? 'Audio source muted' : 'Audio source unmuted', 'Stream Center', 'info');
      return next;
    });
  };

  const toggleScreenShare = async () => {
    if (!isSharingScreen) {
      try {
        const mediaStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        // Handle desktop share stop event by user via system UI
        mediaStream.getVideoTracks()[0].onended = () => {
          setIsSharingScreen(false);
          onAddLog('Screen sharing terminated by user', 'Stream Center', 'info');
        };
        setIsSharingScreen(true);
        onAddLog('Display share negotiated successfully via getDisplayMedia', 'Stream Center', 'success');
      } catch (err) {
        console.warn('Screen share cancelled or unavailable, utilizing simulation canvas.', err);
        setIsSharingScreen(true); // fall back to beautiful canvas code share simulator
        onAddLog('Initiating secure sandbox screen share simulation', 'Stream Center', 'info');
      }
    } else {
      setIsSharingScreen(false);
      onAddLog('Screen share disabled', 'Stream Center', 'info');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0B0F19] border border-[#1F2937] rounded-xl overflow-hidden shadow-2xl" id="stream-center-wrapper">
      {/* Top Header */}
      <div className="p-4 border-b border-[#1F2937] bg-slate-950/40 flex items-center justify-between" id="stream-header">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Radio className="w-5 h-5 text-[#00F2FE] animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#10B981] rounded-full border-2 border-[#0B0F19]"></span>
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#00F2FE] tracking-[0.2em] uppercase font-sans">Stream Center</h2>
            <p className="text-[10px] text-slate-500 font-mono">stream.aoto.app</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* SEO Button */}
          <button 
            onClick={() => setShowSeoPanel(!showSeoPanel)}
            className={`p-1.5 px-3 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 ${
              showSeoPanel ? 'bg-[#00F2FE]/10 text-[#00F2FE] border border-[#00F2FE]/20' : 'text-slate-400 hover:text-white bg-slate-800/40 border border-transparent'
            }`}
            id="btn-seo"
          >
            <FileCode className="w-3.5 h-3.5" />
            SEO Tag Matrix
          </button>

          <span className="p-1 px-2.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            Live (WebRTC)
          </span>
        </div>
      </div>

      {/* Main Stream Area */}
      <div className="relative flex-1 bg-slate-950 flex flex-col items-center justify-center min-h-[300px]">
        
        {/* SEO Strategy HUD Overlay */}
        <AnimatePresence>
          {showSeoPanel && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-x-4 top-4 bottom-16 z-20 bg-slate-950/95 border border-[#00F2FE]/20 rounded-lg p-4 font-mono text-xs overflow-y-auto shadow-2xl backdrop-blur-md"
              id="seo-overlay-panel"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <span className="text-[#00F2FE] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#00F2FE]" />
                  Active Crawl Strategy & Structured Data
                </span>
                <button 
                  onClick={() => setShowSeoPanel(false)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <p className="text-slate-300 mb-3 leading-relaxed">
                The public portal of <code className="text-[#00F2FE]">stream.aoto.app</code> is dynamically pre-rendered (SSR) to expose stream schedules, hosts, and product catalogs directly to search engines. The interactive WebRTC peer channels remain secure behind single sign-on authentication.
              </p>
              
              <div className="space-y-3">
                <div>
                  <span className="text-[#00B4D8]">JSON-LD Structured Schema (schema.org/BroadcastEvent)</span>
                  <pre className="bg-slate-900/60 p-2.5 rounded border border-slate-800 mt-1 text-[10px] text-emerald-400 overflow-x-auto">
{`{
  "@context": "https://schema.org",
  "@type": "BroadcastEvent",
  "name": "${activeStream.title}",
  "isLiveBroadcast": true,
  "videoFormat": "1080p60fps",
  "broadcaster": {
    "@type": "Organization",
    "name": "AOTO Network",
    "url": "https://aoto.app"
  },
  "workPerformed": {
    "@type": "CreativeWork",
    "name": "${activeStream.category} stream hosted by ${activeStream.streamer}",
    "author": {
      "@type": "Person",
      "name": "${activeStream.streamer}"
    }
  }
}`}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-slate-900/40 rounded border border-slate-800">
                    <span className="text-slate-400 block mb-1">HTML Meta Tags</span>
                    <div className="text-[10px] text-slate-300 space-y-1">
                      <div><strong className="text-slate-500">title:</strong> Low-Latency Live Streaming | AOTO</div>
                      <div><strong className="text-slate-500">og:type:</strong> video.other</div>
                      <div><strong className="text-slate-500">robots:</strong> index, follow</div>
                    </div>
                  </div>
                  <div className="p-2 bg-slate-900/40 rounded border border-slate-800 flex flex-col justify-between">
                    <div>
                      <span className="text-slate-400 block mb-1">Index Ranking Optimization</span>
                      <p className="text-[10px] text-slate-400">
                        Active broadcast streams are propagated to search index pools automatically every 5 minutes.
                      </p>
                    </div>
                    <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider mt-1 block">
                      ✓ Canonical verification active
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Video stream container */}
        <div className="relative w-full h-full flex items-center justify-center p-3">
          {(!isCamOff || isSharingScreen) ? (
            <canvas 
              ref={canvasRef} 
              width={640} 
              height={360} 
              className="w-full max-h-[360px] aspect-video object-cover rounded-lg border border-[#1F2937] shadow-lg bg-[#0B0F19]"
              id="stream-canvas-player"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center" id="stream-paused-placeholder">
              <div className="w-16 h-16 rounded-full bg-slate-950 border border-[#1F2937] flex items-center justify-center mb-4">
                <VideoOff className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-sm font-semibold text-white tracking-wider">VIDEO SOURCE OFFLINE</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1 leading-relaxed">
                WebRTC stream session is active. Initialize your local device camera or start screen sharing to broadcast.
              </p>
              <button 
                onClick={toggleCamera}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-[#00F2FE] to-[#00B4D8] text-slate-950 font-bold text-xs rounded-lg hover:shadow-lg hover:shadow-[#00F2FE]/20 transition-all uppercase tracking-wider flex items-center gap-1.5"
                id="btn-quick-cam"
              >
                <Video className="w-4 h-4" />
                Initialize Camera
              </button>
            </div>
          )}

          {/* Floating Telemetry Stats overlay */}
          {(!isCamOff || isSharingScreen) && (
            <div className="absolute top-6 right-6 p-2 px-3 bg-slate-950/85 border border-[#00F2FE]/30 rounded-lg backdrop-blur-md font-mono text-[10px] text-slate-300 space-y-1 select-none pointer-events-none shadow-xl border-l-4 border-l-[#00F2FE]" id="telemetry-box">
              <div className="flex items-center gap-1.5 text-[#00F2FE] font-bold">
                <Radio className="w-3 h-3 text-[#00F2FE] animate-pulse" />
                <span>WebRTC TELEMETRY</span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 pt-1 border-t border-[#1F2937]">
                <span>Bitrate:</span> <span className="text-white text-right">{bitrate} kbps</span>
                <span>Framerate:</span> <span className="text-white text-right">{fps} fps</span>
                <span>Latency:</span> <span className="text-emerald-400 text-right font-bold">{latency} ms</span>
                <span>Codec:</span> <span className="text-white text-right">AV1 (Secure)</span>
                <span>Packet Loss:</span> <span className="text-emerald-400 text-right">0.00%</span>
              </div>
            </div>
          )}

          {/* Bottom Floating Media Overlay controls */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 p-2 bg-slate-950/90 border border-[#1F2937] rounded-full shadow-2xl backdrop-blur-md" id="media-controls-dock">
            {/* Camera */}
            <button 
              onClick={toggleCamera}
              className={`p-2.5 rounded-full transition-all flex items-center justify-center ${
                isCamOff 
                  ? 'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25' 
                  : 'bg-slate-800 text-[#00F2FE] border border-slate-700 hover:bg-slate-700'
              }`}
              title={isCamOff ? "Turn Cam On" : "Turn Cam Off"}
              id="control-cam"
            >
              {isCamOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
            </button>

            {/* Mic */}
            <button 
              onClick={toggleMute}
              className={`p-2.5 rounded-full transition-all flex items-center justify-center ${
                isMuted 
                  ? 'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25' 
                  : 'bg-slate-800 text-[#00F2FE] border border-slate-700 hover:bg-slate-700'
              }`}
              title={isMuted ? "Unmute" : "Mute"}
              id="control-mic"
            >
              {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Screen share */}
            <button 
              onClick={toggleScreenShare}
              className={`p-2.5 rounded-full transition-all flex items-center justify-center ${
                isSharingScreen 
                  ? 'bg-[#00F2FE]/15 text-[#00F2FE] border border-[#00F2FE]/30 hover:bg-[#00F2FE]/25' 
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white'
              }`}
              title="Share Screen"
              id="control-screen"
            >
              <Monitor className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-[#1F2937] mx-1"></span>

            <button 
              className="px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold tracking-wider transition-all"
              onClick={() => {
                onAddLog('Re-shaking WebRTC media connections with central routing engine...', 'Stream Center', 'info');
              }}
              title="Reconnect WebRTC Channel"
              id="control-reconnect"
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin-hover" />
            </button>
          </div>
        </div>
      </div>

      {/* Streams Navigation Rail / Selector List */}
      <div className="p-3 bg-[#070A11] border-t border-[#1F2937]" id="streams-selector">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block font-sans">
          Available Multi-Source Feeds
        </span>
        <div className="grid grid-cols-3 gap-2">
          {streams.map(st => {
            const isActive = st.id === activeStreamId;
            return (
              <button
                key={st.id}
                onClick={() => {
                  onSelectStream(st.id);
                  onAddLog(`Switched viewing pipeline to feed: ${st.title}`, 'Stream Center', 'info');
                }}
                className={`p-2 rounded-lg text-left transition-all border ${
                  isActive 
                    ? 'bg-[#00F2FE]/10 border-[#00F2FE]/30 text-white' 
                    : 'bg-[#0B0F19] border-[#1F2937] hover:border-[#00F2FE]/40 text-slate-400 hover:text-slate-200'
                }`}
                id={`feed-${st.id}`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold truncate max-w-[80px]">{st.streamer}</span>
                  <span className="text-[9px] font-mono text-slate-500 flex items-center gap-0.5">
                    <Users className="w-2.5 h-2.5 text-[#00F2FE]" />
                    {st.viewerCount >= 1000 ? `${(st.viewerCount/1000).toFixed(1)}k` : st.viewerCount}
                  </span>
                </div>
                <h4 className="text-[11px] font-medium truncate leading-tight">{st.title}</h4>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
