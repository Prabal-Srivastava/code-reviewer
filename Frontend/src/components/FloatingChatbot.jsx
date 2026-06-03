import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, X, Upload, Send, RefreshCw, Trash2, Download, MessageSquare,
} from 'lucide-react';
import { apiFetch } from '../utils/apiFetch';
import { useApp } from '../context/AppContext';

// ── Same localStorage helpers as the dashboard RAG panel ─────────────────────
const BOT_SESSION_KEY = 'bot_rag_session';

function loadBotSession(email) {
  try { return JSON.parse(localStorage.getItem(`${BOT_SESSION_KEY}_${email}`)) || null; }
  catch { return null; }
}
function saveBotSession(email, data) {
  try { localStorage.setItem(`${BOT_SESSION_KEY}_${email}`, JSON.stringify(data)); }
  catch { /* quota */ }
}
function clearBotSession(email) {
  localStorage.removeItem(`${BOT_SESSION_KEY}_${email}`);
}

// ── Thinking dots (same visual as dashboard) ──────────────────────────────────
function ThinkingDots() {
  return (
    <div className="flex justify-start">
      <div className="bg-slate-100 dark:bg-slate-800 px-3 py-2.5 rounded-2xl rounded-bl-sm flex items-center gap-1">
        {[0, 1, 2].map(i => (
          <motion.span key={i}
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.18 }}
            className="w-1.5 h-1.5 rounded-full bg-purple-400 inline-block"
          />
        ))}
        <span className="text-[10px] text-slate-400 ml-1.5">Thinking...</span>
      </div>
    </div>
  );
}

export default function FloatingChatbot() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);

  // ── Exact same state shape as RagChatPanel in Dashboard ──────────────────
  const [sessionId, setSessionId] = useState(() => {
    if (typeof window === 'undefined') return `rag_bot_${Date.now()}`;
    const saved = loadBotSession(null); // loaded properly after user is known
    return saved?.sessionId ?? `rag_bot_${Date.now()}`;
  });
  const [file, setFile]       = useState(null);
  const [indexed, setIndexed] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput]     = useState('');
  const [thinking, setThinking] = useState(false);

  const fileRef   = useRef(null);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Load persisted session when user becomes known
  useEffect(() => {
    if (!user?.email) return;
    const saved = loadBotSession(user.email);
    if (saved) {
      setSessionId(saved.sessionId ?? `rag_bot_${Date.now()}`);
      setFile(saved.fileName ? { name: saved.fileName } : null);
      setIndexed(saved.indexed ?? false);
      setMessages(saved.messages ?? []);
    }
  }, [user?.email]);

  // Persist session on every relevant change
  useEffect(() => {
    if (!user?.email) return;
    saveBotSession(user.email, {
      sessionId,
      fileName: file?.name ?? null,
      indexed,
      messages,
    });
  }, [sessionId, file, indexed, messages, user?.email]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking, open]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  // Don't render for guests
  if (!user) return null;

  // ── Handlers — identical logic to Dashboard's RagChatPanel ───────────────

  const handleClearChat = () => setMessages([]);

  const handleDownloadChat = () => {
    if (!messages.length) return;
    const header = `RAG CHAT\nFile: ${file?.name ?? 'unknown'}\nDate: ${new Date().toLocaleString()}\n${'─'.repeat(50)}\n`;
    const body = messages.map(m => `[${m.role === 'user' ? 'YOU' : 'AI'}]\n${m.text}`).join('\n\n');
    const blob = new Blob([header + body], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `rag_bot_${Date.now()}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewFile = async () => {
    try { await apiFetch(`/api/rag/session/${sessionId}`, { method: 'DELETE', token: user.token }); }
    catch { /* non-fatal */ }
    const newId = `rag_bot_${Date.now()}`;
    setSessionId(newId);
    setFile(null);
    setIndexed(false);
    setMessages([]);
    setInput('');
    clearBotSession(user.email);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleIndex = async (e) => {
    const f = e.target.files?.[0];
    if (!f || !user?.token) return;
    if (fileRef.current) fileRef.current.value = '';
    setFile(f);
    setIndexed(false);
    setMessages([]);
    setIndexing(true);
    try {
      const text = await f.text();
      const data = await apiFetch('/api/rag/index', {
        method: 'POST',
        token: user.token,
        body: JSON.stringify({ sessionId, content: text, fileName: f.name }),
      });
      setIndexed(true);
      setMessages([{
        role: 'assistant',
        text: `✅ Indexed **${f.name}** (${data.indexed} chunks). Ask me anything about this file!`,
      }]);
    } catch (err) {
      setFile(null);
      setMessages([{ role: 'assistant', text: `❌ Indexing failed: ${err.message}` }]);
    } finally { setIndexing(false); }
  };

  const handleAsk = async () => {
    if (!input.trim() || !indexed || thinking) return;
    const q = input.trim();
    setInput('');
    const updated = [...messages, { role: 'user', text: q }];
    setMessages(updated);
    setThinking(true);
    try {
      const data = await apiFetch('/api/rag/chat', {
        method: 'POST',
        token: user.token,
        body: JSON.stringify({ sessionId, question: q }),
      });
      setMessages([...updated, { role: 'assistant', text: data.answer }]);
    } catch (err) {
      setMessages([...updated, { role: 'assistant', text: `❌ ${err.message}` }]);
    } finally { setThinking(false); }
  };

  return (
    <>
      {/* ── FAB ───────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-2xl shadow-purple-500/40 flex items-center justify-center"
            title="RAG Code Assistant"
          >
            <Bot size={24} />
            {messages.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white text-[8px] font-bold text-white flex items-center justify-center">
                {messages.filter(m => m.role === 'assistant').length > 9 ? '9+' : messages.filter(m => m.role === 'assistant').length || ''}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Chat window ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <>
            {/* Window */}
            <motion.div
              key="chat-window"
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="fixed bottom-24 right-6 z-50 w-[360px] sm:w-[400px] flex flex-col rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/20 border border-slate-200 dark:border-slate-700"
              style={{ height: '540px' }}
            >
              {/* Header — matches dashboard RAG Chat header style */}
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white leading-tight">RAG Chat</div>
                    <div className="text-[10px] text-purple-200 leading-tight mt-px">
                      {indexing ? 'Indexing...' : indexed ? file?.name : 'Upload a file to start'}
                    </div>
                  </div>
                  {file && !indexing && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-semibold truncate max-w-[100px]">
                      {file.name}
                    </span>
                  )}
                  {indexing && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/30 text-amber-100 font-semibold flex items-center gap-1">
                      <RefreshCw size={9} className="animate-spin" /> Indexing...
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {/* Same action buttons as dashboard header */}
                  {messages.length > 0 && (
                    <>
                      <button onClick={handleDownloadChat} title="Download transcript"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition">
                        <Download size={13} className="text-white" />
                      </button>
                      <button onClick={handleClearChat} title="Clear chat"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition">
                        <Trash2 size={13} className="text-white" />
                      </button>
                    </>
                  )}
                  {indexed && (
                    <button onClick={handleNewFile} title="New file"
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition">
                      <RefreshCw size={13} className="text-white" />
                    </button>
                  )}
                  {/* Upload — same label pattern as dashboard */}
                  <label className={`p-1.5 rounded-lg cursor-pointer transition ${
                    indexing ? 'opacity-50 pointer-events-none bg-white/10' :
                    indexed  ? 'bg-emerald-500/30 hover:bg-emerald-500/50' :
                               'bg-white/10 hover:bg-white/20'
                  }`} title={indexing ? 'Indexing...' : indexed ? 'Re-index file' : 'Upload file'}>
                    <Upload size={13} className="text-white" />
                    <input ref={fileRef} type="file" className="hidden" onChange={handleIndex} disabled={indexing} />
                  </label>
                  <button onClick={() => setOpen(false)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition ml-1">
                    <X size={13} className="text-white" />
                  </button>
                </div>
              </div>

              {/* Indexing bar — same as dashboard */}
              {indexing && (
                <div className="flex items-center justify-center gap-2 py-3 bg-amber-50/80 dark:bg-amber-950/10 border-b border-amber-100 dark:border-amber-900/30 flex-shrink-0">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                    <RefreshCw size={14} className="text-amber-500" />
                  </motion.div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Indexing {file?.name}...</p>
                    <p className="text-[10px] text-slate-400">Chunking & building vector index</p>
                  </div>
                </div>
              )}

              {/* Messages — same bubble style as dashboard */}
              <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900 p-3 space-y-3">

                {/* Empty state — same as dashboard */}
                {messages.length === 0 && !indexing && (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3 pb-4">
                    <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-950/40 flex items-center justify-center">
                      <MessageSquare size={26} className="text-purple-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {indexed ? `Ask anything about ${file?.name}` : 'Upload a file to get started'}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {indexed ? 'Answers are grounded in the indexed chunks' : 'File will be chunked and indexed for retrieval'}
                      </p>
                    </div>
                    {!indexed && (
                      <label className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer hover:opacity-90 transition shadow-md shadow-purple-500/20">
                        <Upload size={13} /> Upload Code File
                        <input ref={fileRef} type="file" className="hidden" onChange={handleIndex} />
                      </label>
                    )}
                    <p className="text-[10px] text-slate-400 max-w-[220px]">
                      Python, JS, TS, Go, Java, Dockerfile, Terraform, YAML, and more
                    </p>
                  </div>
                )}

                {/* Message bubbles — identical to dashboard */}
                {!indexing && messages.map((m, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[82%] px-3 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-purple-600 text-white rounded-br-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm'
                    }`}>
                      {m.text}
                    </div>
                  </motion.div>
                ))}

                {thinking && <ThinkingDots />}
                <div ref={bottomRef} />
              </div>

              {/* Input bar — same as dashboard */}
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2 flex-shrink-0">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleAsk()}
                  placeholder={indexed ? `Ask about ${file?.name}...` : 'Upload & index a file first'}
                  disabled={!indexed || thinking || indexing}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50 transition"
                />
                <button
                  onClick={handleAsk}
                  disabled={!indexed || !input.trim() || thinking || indexing}
                  className="p-2 rounded-xl bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-40"
                >
                  <Send size={14} />
                </button>
              </div>

              {/* Footer */}
              <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
                <p className="text-[9px] text-center text-slate-300 dark:text-slate-600">
                  Powered by Amazon Bedrock · Nova Lite
                </p>
              </div>
            </motion.div>

            {/* Close FAB */}
            <motion.button
              key="close-fab"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setOpen(false)}
              className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-2xl shadow-purple-500/40 flex items-center justify-center"
            >
              <X size={22} />
            </motion.button>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
