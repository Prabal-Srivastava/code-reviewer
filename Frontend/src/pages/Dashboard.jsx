import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, AlertTriangle, CheckCircle, Shield, Code, Zap, RefreshCw,
  Layers, Settings, Terminal, AlertOctagon, PackageCheck, Star,
  TrendingUp, BookOpen, XCircle, Info, Menu, X as CloseIcon, FileText,
  Clock, Trash2, ChevronRight, MessageSquare, ArrowRightLeft, Send, Download
} from "lucide-react";
import { useApp } from "../context/AppContext";
import ProfileSection from "../components/ProfileSection";
import { apiFetch } from "../utils/apiFetch";

// ── Risk Score Gauge ──────────────────────────────────────────────────────────
function RiskGauge({ riskScore }) {
  if (!riskScore) return null;
  const { score, level, label, factors = [] } = riskScore;

  const colorMap = {
    SAFE:     { bar: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/20", border: "border-emerald-200 dark:border-emerald-800/40" },
    LOW:      { bar: "bg-blue-500",    text: "text-blue-600 dark:text-blue-400",       bg: "bg-blue-50 dark:bg-blue-950/20",       border: "border-blue-200 dark:border-blue-800/40" },
    MEDIUM:   { bar: "bg-amber-500",   text: "text-amber-600 dark:text-amber-400",     bg: "bg-amber-50 dark:bg-amber-950/20",     border: "border-amber-200 dark:border-amber-800/40" },
    HIGH:     { bar: "bg-orange-500",  text: "text-orange-600 dark:text-orange-400",   bg: "bg-orange-50 dark:bg-orange-950/20",   border: "border-orange-200 dark:border-orange-800/40" },
    CRITICAL: { bar: "bg-rose-600",    text: "text-rose-600 dark:text-rose-400",       bg: "bg-rose-50 dark:bg-rose-950/20",       border: "border-rose-200 dark:border-rose-800/40" },
  };
  const c = colorMap[level] || colorMap.MEDIUM;
  const pct = Math.max(0, Math.min(100, 100 - score)); // invert: low score = high risk fill

  return (
    <div className={`p-5 rounded-2xl border ${c.bg} ${c.border} space-y-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertOctagon size={16} className={c.text} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Risk Score</span>
        </div>
        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/70 dark:bg-slate-900/60 ${c.text}`}>{label}</span>
      </div>
      <div className="flex items-end gap-3">
        <span className={`text-4xl font-extrabold ${c.text}`}>{score}</span>
        <span className="text-sm text-slate-400 mb-1">/ 100</span>
      </div>
      <div className="w-full h-2.5 bg-white/60 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${c.bar}`}
        />
      </div>
      {factors.length > 0 && (
        <ul className="space-y-1 pt-1">
          {factors.map((f, i) => (
            <li key={i} className={`flex items-start gap-1.5 text-xs ${c.text} opacity-80`}>
              <AlertTriangle size={11} className="flex-shrink-0 mt-0.5" /> {f}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Production Readiness Panel ────────────────────────────────────────────────
function ProductionReadiness({ productionReadiness }) {
  if (!productionReadiness) return null;
  const { score, status, checklist = [] } = productionReadiness;

  const statusMap = {
    PRODUCTION_READY: { label: "Production Ready",  color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/20", border: "border-emerald-200 dark:border-emerald-800/40", bar: "bg-emerald-500" },
    ALMOST_READY:     { label: "Almost Ready",       color: "text-blue-600 dark:text-blue-400",       bg: "bg-blue-50 dark:bg-blue-950/20",       border: "border-blue-200 dark:border-blue-800/40",     bar: "bg-blue-500" },
    NEEDS_WORK:       { label: "Needs Work",          color: "text-amber-600 dark:text-amber-400",     bg: "bg-amber-50 dark:bg-amber-950/20",     border: "border-amber-200 dark:border-amber-800/40",   bar: "bg-amber-500" },
    NOT_READY:        { label: "Not Production Ready",color: "text-rose-600 dark:text-rose-400",       bg: "bg-rose-50 dark:bg-rose-950/20",       border: "border-rose-200 dark:border-rose-800/40",     bar: "bg-rose-500" },
  };
  const s = statusMap[status] || statusMap.NEEDS_WORK;
  const passed = checklist.filter(c => c.passed).length;

  return (
    <div className={`p-5 rounded-2xl border ${s.bg} ${s.border} space-y-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PackageCheck size={16} className={s.color} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Production Readiness</span>
        </div>
        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/70 dark:bg-slate-900/60 ${s.color}`}>{s.label}</span>
      </div>
      <div className="flex items-end gap-3">
        <span className={`text-4xl font-extrabold ${s.color}`}>{score}</span>
        <span className="text-sm text-slate-400 mb-1">/ 100 &nbsp;·&nbsp; {passed}/{checklist.length} checks passed</span>
      </div>
      <div className="w-full h-2.5 bg-white/60 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${s.bar}`}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
        {checklist.map((c, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            {c.passed
              ? <CheckCircle size={12} className="text-emerald-500 flex-shrink-0" />
              : <XCircle size={12} className="text-rose-400 flex-shrink-0" />}
            <span className={c.passed ? "text-slate-700 dark:text-slate-300" : "text-slate-500 dark:text-slate-500"}>{c.item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Code Quality Panel ────────────────────────────────────────────────────────
function CodeQualityPanel({ codeQuality }) {
  if (!codeQuality) return null;
  const { score, grade, indicators = [] } = codeQuality;

  const gradeColor = {
    "A+": "text-emerald-600 dark:text-emerald-400",
    "A":  "text-emerald-600 dark:text-emerald-400",
    "B":  "text-blue-600 dark:text-blue-400",
    "C":  "text-amber-600 dark:text-amber-400",
    "D":  "text-orange-600 dark:text-orange-400",
    "F":  "text-rose-600 dark:text-rose-400",
  };
  const gc = gradeColor[grade] || "text-slate-600";

  return (
    <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star size={16} className="text-purple-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Code Quality</span>
        </div>
        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/30 ${gc}`}>Grade {grade}</span>
      </div>
      <div className="flex items-end gap-3">
        <span className={`text-4xl font-extrabold ${gc}`}>{score}</span>
        <span className="text-sm text-slate-400 mb-1">/ 100</span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full bg-purple-500"
        />
      </div>
      <div className="space-y-2 pt-1">
        {indicators.map((ind, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            {ind.passed
              ? <CheckCircle size={12} className="text-emerald-500 flex-shrink-0 mt-0.5" />
              : <XCircle size={12} className="text-rose-400 flex-shrink-0 mt-0.5" />}
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{ind.label}</span>
              {ind.note && <span className="text-slate-400 dark:text-slate-500"> — {ind.note}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Best Practices Panel ──────────────────────────────────────────────────────
function BestPracticesPanel({ bestPractices }) {
  if (!bestPractices || bestPractices.length === 0) return null;

  const statusStyle = {
    PASSED:    { icon: <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />, badge: "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400" },
    VIOLATION: { icon: <XCircle size={13} className="text-rose-500 flex-shrink-0" />,       badge: "bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400" },
    WARNING:   { icon: <AlertTriangle size={13} className="text-amber-500 flex-shrink-0" />, badge: "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400" },
  };
  const impactColor = { HIGH: "text-rose-500", MEDIUM: "text-amber-500", LOW: "text-blue-500" };

  const violations = bestPractices.filter(b => b.status === "VIOLATION").length;
  const warnings   = bestPractices.filter(b => b.status === "WARNING").length;
  const passed     = bestPractices.filter(b => b.status === "PASSED").length;

  return (
    <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-indigo-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Best Practices</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400">{passed} passed</span>
          {warnings > 0 && <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400">{warnings} warnings</span>}
          {violations > 0 && <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400">{violations} violations</span>}
        </div>
      </div>
      <div className="space-y-2.5">
        {bestPractices.map((bp, i) => {
          const st = statusStyle[bp.status] || statusStyle.WARNING;
          return (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800">
              <div className="mt-0.5">{st.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{bp.practice}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${st.badge}`}>{bp.status}</span>
                  <span className={`text-[10px] font-bold uppercase ${impactColor[bp.impact] || "text-slate-400"}`}>{bp.impact} impact</span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">{bp.category}</span>
                </div>
                {bp.recommendation && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-1">
                    <Info size={10} className="flex-shrink-0 mt-0.5" /> {bp.recommendation}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Download helpers ─────────────────────────────────────────────────────────
function triggerDownload(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildReviewReportText(report, fileName, fileType) {
  const line = "─".repeat(60);
  const ts = new Date().toLocaleString();
  let out = [];
  out.push(`AI CODE REVIEW REPORT`);
  out.push(`Generated : ${ts}`);
  out.push(`File      : ${fileName}`);
  out.push(`Type      : ${fileType}`);
  out.push(line);

  out.push(`\nOVERALL SCORE : ${report.overallScore ?? "N/A"} / 100`);

  if (report.metrics) {
    out.push(`\nMETRICS`);
    Object.entries(report.metrics).forEach(([k, v]) => out.push(`  ${k.padEnd(14)}: ${v} / 100`));
  }

  if (report.riskScore) {
    const r = report.riskScore;
    out.push(`\nRISK SCORE`);
    out.push(`  Score  : ${r.score} / 100  (${r.level} — ${r.label})`);
    (r.factors || []).forEach(f => out.push(`  • ${f}`));
  }

  if (report.productionReadiness) {
    const p = report.productionReadiness;
    const passed = (p.checklist || []).filter(c => c.passed).length;
    out.push(`\nPRODUCTION READINESS : ${p.status}  ${p.score}/100  (${passed}/${(p.checklist||[]).length} checks)`);
    (p.checklist || []).forEach(c => out.push(`  [${c.passed ? "✓" : "✗"}] ${c.item}`));
  }

  if (report.codeQuality) {
    const q = report.codeQuality;
    out.push(`\nCODE QUALITY : Grade ${q.grade}  ${q.score}/100`);
    (q.indicators || []).forEach(ind => out.push(`  [${ind.passed ? "✓" : "✗"}] ${ind.label}${ind.note ? " — " + ind.note : ""}`))
  }

  if (report.bestPractices?.length) {
    out.push(`\nBEST PRACTICES`);
    report.bestPractices.forEach(bp => {
      out.push(`  [${bp.status}] ${bp.practice}  (${bp.impact} impact | ${bp.category})`);
      if (bp.recommendation) out.push(`    → ${bp.recommendation}`);
    });
  }

  if (report.summary) {
    out.push(`\nEXECUTIVE SUMMARY`);
    out.push(`  ${report.summary}`);
  }

  if (report.issues?.length) {
    out.push(`\nDETECTED ISSUES (${report.issues.length})`);
    report.issues.forEach((iss, i) => {
      out.push(`\n  Issue #${i + 1} — Line ${iss.line} [${iss.severity}] ${iss.errorType}`);
      out.push(`  Category    : ${iss.category}`);
      out.push(`  Explanation : ${iss.explanation}`);
      out.push(`  Original    : ${iss.originalCode}`);
      out.push(`  Corrected   : ${iss.correctedCode}`);
    });
  } else {
    out.push(`\nNo issues detected.`);
  }

  out.push(`\n${line}\nEnd of Report`);
  return out.join("\n");
}

// ── RAG Chat Panel ───────────────────────────────────────────────────────────
// Session key stored in localStorage so chat survives page refresh / navigation
const RAG_SESSION_KEY = "rag_session";

function loadRagSession(email) {
  try {
    const raw = localStorage.getItem(`${RAG_SESSION_KEY}_${email}`);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveRagSession(email, data) {
  try {
    localStorage.setItem(`${RAG_SESSION_KEY}_${email}`, JSON.stringify(data));
  } catch { /* quota exceeded — fail silently */ }
}

function clearRagSession(email) {
  localStorage.removeItem(`${RAG_SESSION_KEY}_${email}`);
}

function RagChatPanel({ user, showToast }) {
  // Restore last session from localStorage on mount so chat survives refresh
  const [sessionId, setSessionId] = useState(() => {
    const saved = loadRagSession(user?.email);
    return saved?.sessionId ?? `rag_${Date.now()}`;
  });
  const [file, setFile] = useState(() => {
    const saved = loadRagSession(user?.email);
    return saved?.fileName ? { name: saved.fileName } : null;
  });
  const [indexed, setIndexed] = useState(() => {
    const saved = loadRagSession(user?.email);
    return saved?.indexed ?? false;
  });
  const [messages, setMessages] = useState(() => {
    const saved = loadRagSession(user?.email);
    return saved?.messages ?? [];
  });
  const [indexing, setIndexing] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);

  // Persist session to localStorage whenever relevant state changes
  useEffect(() => {
    saveRagSession(user?.email, {
      sessionId,
      fileName: file?.name ?? null,
      indexed,
      messages,
    });
  }, [sessionId, file, indexed, messages, user?.email]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleClearChat = () => {
    setMessages([]);
    showToast("Chat cleared", "info");
  };

  const handleDownloadChat = () => {
    if (!messages.length) return;
    const ts = new Date().toLocaleString();
    const header = `RAG CHAT TRANSCRIPT\nFile      : ${file?.name ?? "unknown"}\nGenerated : ${ts}\n${"─".repeat(60)}\n`;
    const body = messages.map(m =>
      `[${m.role === "user" ? "YOU" : "ASSISTANT"}]\n${m.text}`
    ).join("\n\n");
    triggerDownload(`rag_chat_${Date.now()}.txt`, header + body);
    showToast("Chat transcript downloaded", "success");
  };

  const handleNewFile = async () => {
    // Clean up old session chunks from MongoDB before generating a new sessionId
    try {
      await apiFetch(`/api/rag/session/${sessionId}`, {
        method: "DELETE",
        token: user.token,
      });
    } catch { /* non-fatal — server may already have no chunks */ }

    const newSessionId = `rag_${Date.now()}`;
    setSessionId(newSessionId);
    setFile(null);
    setIndexed(false);
    setMessages([]);
    setInput("");
    clearRagSession(user?.email);
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast("Ready for new file", "info");
  };

  const handleIndex = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setIndexed(false);
    setMessages([]);
    setIndexing(true);
    try {
      const text = await f.text();
      const data = await apiFetch("/api/rag/index", {
        method: "POST",
        token: user.token,
        body: JSON.stringify({ sessionId, content: text, fileName: f.name }),
      });
      setIndexed(true);
      showToast(`Indexed ${data.indexed} chunks from ${f.name}`, "success");
    } catch (err) {
      setFile(null);
      showToast(err.message, "error");
    } finally { setIndexing(false); }
  };

  const handleAsk = async () => {
    if (!input.trim() || !indexed) return;
    const q = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: q }]);
    setThinking(true);
    try {
      const data = await apiFetch("/api/rag/chat", {
        method: "POST",
        token: user.token,
        body: JSON.stringify({ sessionId, question: q }),
      });
      setMessages(prev => [...prev, { role: "assistant", text: data.answer }]);
    } catch (err) { showToast(err.message, "error"); }
    finally { setThinking(false); }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col h-[70vh]">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-purple-500" />
          <span className="font-bold text-slate-900 dark:text-white">RAG Chat</span>
          {file && !indexing && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-semibold">
              {file.name}
            </span>
          )}
          {indexing && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1">
              <RefreshCw size={10} className="animate-spin" /> Indexing...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <>
              <button
                onClick={handleDownloadChat}
                title="Download chat transcript"
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:opacity-80 transition"
              >
                <Download size={12} /> Download
              </button>
              <button
                onClick={handleClearChat}
                title="Clear chat history"
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:opacity-80 transition"
              >
                <Trash2 size={12} /> Clear Chat
              </button>
            </>
          )}
          {indexed && (
            <button
              onClick={handleNewFile}
              title="Load a different file"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:opacity-80 transition"
            >
              <RefreshCw size={12} /> New File
            </button>
          )}
          <label className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer border transition ${
            indexing
              ? "opacity-50 pointer-events-none bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-400"
              : indexed
              ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-400 hover:opacity-80"
              : "bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/30 dark:border-purple-800 dark:text-purple-400 hover:opacity-80"
          }`}>
            <Upload size={12} />
            {indexing ? "Indexing..." : indexed ? "Re-index" : "Upload File"}
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleIndex} disabled={indexing} />
          </label>
        </div>
      </div>

      {/* Indexing loading bar */}
      {indexing && (
        <div className="flex items-center justify-center gap-3 py-5 border-b border-slate-100 dark:border-slate-800 bg-amber-50/60 dark:bg-amber-950/10">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
            <RefreshCw size={18} className="text-amber-500" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Chunking &amp; indexing {file?.name}...</p>
            <p className="text-xs text-slate-400">Splitting into overlapping chunks and building vector index</p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !indexing && (
          <div className="text-center text-slate-400 py-16">
            <MessageSquare size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">{indexed ? `Ask anything about ${file?.name}` : "Upload a file to get started"}</p>
            <p className="text-xs mt-1 opacity-70">{indexed ? "Answers are grounded in the indexed chunks" : "File will be chunked and indexed for retrieval"}</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap ${
              m.role === "user"
                ? "bg-purple-600 text-white rounded-br-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm"
            }`}>{m.text}</div>
          </div>
        ))}
        {thinking && (
          <div className="flex justify-start">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-2">
              <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.2 }}
                className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" />
              </motion.div>
              <span className="text-xs text-slate-400">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleAsk()}
          placeholder={indexed ? `Ask about ${file?.name}...` : "Upload & index a file first"}
          disabled={!indexed || thinking || indexing}
          className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
        />
        <button
          onClick={handleAsk}
          disabled={!indexed || !input.trim() || thinking || indexing}
          className="p-2.5 rounded-xl bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}


// ── Code Converter Panel ──────────────────────────────────────────────────────
const LANGUAGES = ["Python", "JavaScript", "TypeScript", "Java", "Go", "C++", "C#", "Rust", "PHP", "Ruby"];

function CodeConverterPanel({ user, showToast }) {
  const [sourceCode, setSourceCode] = useState("");
  const [convertedCode, setConvertedCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [sourceLang, setSourceLang] = useState("Python");
  const [targetLang, setTargetLang] = useState("JavaScript");
  const [converting, setConverting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setUploadedFile(f);
    try {
      const text = await f.text();
      setSourceCode(text);
      showToast(`Loaded ${f.name}`, "success");
    } catch {
      showToast("Could not read file", "error");
    }
  };

  const handleConvert = async () => {
    if (!sourceCode.trim()) return;
    if (sourceLang === targetLang) {
      showToast("Source and target language are the same", "error");
      return;
    }
    setConverting(true);
    setConvertedCode("");
    setExplanation("");
    try {
      const data = await apiFetch('/api/convert', {
        method: 'POST',
        token: user.token,
        body: JSON.stringify({ code: sourceCode, sourceLang, targetLang }),
      });
      setConvertedCode(data.convertedCode);
      setExplanation(data.explanation);
      showToast("Code converted successfully!", "success");
    } catch (err) { showToast(err.message, "error"); }
    finally { setConverting(false); }
  };

  const handleReset = () => {
    setSourceCode("");
    setConvertedCode("");
    setExplanation("");
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-4">
      {/* Header — gradient banner matching screenshot */}
      <div className="p-5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg shadow-purple-500/20">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white/20 flex-shrink-0">
            <ArrowRightLeft size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">Smart Code Converter</h3>
            <p className="text-sm text-purple-100 mt-0.5 leading-relaxed">
              Instantly transform your code between different programming languages using Amazon Bedrock. The AI preserves your logic, comments, and structure while adapting to the target syntax.
            </p>
          </div>
        </div>
      </div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">From</span>
          <select value={sourceLang} onChange={e => setSourceLang(e.target.value)}
            className="text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400">
            {LANGUAGES.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
        <ArrowRightLeft size={16} className="text-purple-500" />
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">To</span>
          <select value={targetLang} onChange={e => setTargetLang(e.target.value)}
            className="text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400">
            {LANGUAGES.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          {/* Upload file button */}
          <label className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:opacity-80 transition">
            <Upload size={12} />
            {uploadedFile ? uploadedFile.name : "Upload File"}
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} accept=".py,.js,.ts,.jsx,.tsx,.java,.go,.cpp,.cs,.rb,.php,.rs" />
          </label>
          {(sourceCode || convertedCode) && (
            <button onClick={handleReset}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:opacity-80 transition">
              <Trash2 size={12} /> Reset
            </button>
          )}
          <button onClick={handleConvert} disabled={converting || !sourceCode.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 transition disabled:opacity-40">
            {converting ? <RefreshCw size={14} className="animate-spin" /> : <ArrowRightLeft size={14} />}
            {converting ? "Converting..." : "Convert"}
          </button>
        </div>
      </div>

      {/* Converting overlay */}
      {converting && (
        <div className="flex items-center justify-center gap-3 p-6 bg-purple-50/60 dark:bg-purple-950/10 rounded-2xl border border-purple-100 dark:border-purple-900/30">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
            <RefreshCw size={20} className="text-purple-500" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Converting {sourceLang} → {targetLang} using Amazon Nova...</p>
            <p className="text-xs text-slate-400">Powered by Amazon Bedrock · Nova Lite</p>
          </div>
        </div>
      )}

      {/* Code editors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Code size={14} className="text-purple-500" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{sourceLang} Source</span>
            </div>
            {sourceCode && (
              <span className="text-xs text-slate-400">{sourceCode.split('\n').length} lines</span>
            )}
          </div>
          <textarea
            value={sourceCode}
            onChange={e => setSourceCode(e.target.value)}
            placeholder={`Paste your ${sourceLang} code here or upload a file above...`}
            className="w-full h-80 p-4 font-mono text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Code size={14} className="text-emerald-500" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{targetLang} Output</span>
            </div>
            {convertedCode && (
              <button
                onClick={() => { navigator.clipboard.writeText(convertedCode); showToast("Copied!", "success"); }}
                className="text-xs font-bold px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:opacity-80 transition">
                Copy
              </button>
            )}
          </div>
          <textarea
            readOnly
            value={convertedCode}
            placeholder="Converted code will appear here..."
            className="w-full h-80 p-4 font-mono text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-emerald-300 placeholder-slate-600 focus:outline-none resize-none"
          />
          {convertedCode && (
            <button
              onClick={() => {
                triggerDownload(
                  `converted_${targetLang.toLowerCase()}_${Date.now()}.txt`,
                  convertedCode
                );
                showToast("Converted code downloaded", "success");
              }}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:opacity-80 transition w-fit"
            >
              <Download size={12} /> Download {targetLang} File
            </button>
          )}
        </div>
      </div>

      {explanation && (
        <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/40 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Info size={14} className="text-blue-500" />
            <span className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Conversion Notes</span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{explanation}</p>
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard({ setView }) {
  const { user, showToast, getUserSession, updateUserSession } = useApp();

  const session = getUserSession();
  const [scopeTab, setScopeTab] = useState(
    ["analyzer", "rag_chat", "converter", "settings_profile"].includes(session.scopeTab)
      ? session.scopeTab
      : "analyzer"
  );
  const [activeTab, setActiveTab] = useState(session.activeTab || "code");
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState(session.reports || {});
  const [sidebarOpen, setSidebarOpen] = useState(true); // Default open on desktop
  const [sidebarWidth, setSidebarWidth] = useState(320); // px — default 320 (w-80)
  const [reviewHistory, setReviewHistory] = useState(session.reviewHistory || []);
  const [currentReviewId, setCurrentReviewId] = useState(session.currentReviewId || null);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // ── Sidebar drag-to-resize ─────────────────────────────────────────────────
  const isResizing = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const handleResizeMouseDown = (e) => {
    isResizing.current = true;
    startX.current = e.clientX;
    startWidth.current = sidebarWidth;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isResizing.current) return;
      const delta = e.clientX - startX.current;
      const next = Math.min(480, Math.max(220, startWidth.current + delta));
      setSidebarWidth(next);
    };
    const onMouseUp = () => {
      if (!isResizing.current) return;
      isResizing.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  const report = reports[activeTab] || null;

  // ── Sync MongoDB review history on first load ──────────────────────────────
  useEffect(() => {
    if (!user?.token || historyLoaded) return;
    apiFetch("/api/reviews", { token: user.token })
      .then(data => {
        if (!Array.isArray(data.reviews)) return;
        // Merge MongoDB records with any local ones (local ids are Date.now strings)
        // MongoDB records use ISO createdAt; normalise to same shape as local entries
        const remote = data.reviews.map(r => ({
          id:         r.reviewId,
          fileName:   r.fileName,
          fileType:   r.fileType,
          score:      r.overallScore ?? 0,
          issueCount: r.issueCount ?? 0,
          timestamp:  r.createdAt
            ? new Date(r.createdAt).toLocaleString("en-US", {
                month: "short", day: "numeric",
                hour: "2-digit", minute: "2-digit",
              })
            : "—",
          report: r.report ?? null,
        }));
        // Remote is source of truth — replace local history; reports map preserved
        setReviewHistory(remote);
        setHistoryLoaded(true);
      })
      .catch(() => setHistoryLoaded(true)); // fallback: keep whatever is in localStorage
  }, [user?.token, historyLoaded]);

  useEffect(() => {
    updateUserSession({ scopeTab, activeTab, reports, reviewHistory, currentReviewId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeTab, activeTab, reports, reviewHistory, currentReviewId]);

  const fileTypeLabels = {
    code: "Source Code",
    docker: "Dockerfile",
    terraform: "Terraform",
    jenkins: "Jenkinsfile",
    ansible: "Ansible",
    yaml: "YAML Config",
  };

  const fileExtMap = {
    code:      "application source code file (.py, .js, .ts, .go, .java)",
    docker:    "Dockerfile script",
    terraform: "Terraform (.tf) deployment stack",
    jenkins:   "Jenkinsfile pipeline declaration",
    ansible:   "Ansible Playbook automation file",
    yaml:      ".reviewer.yaml systems ruleset definition",
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!user || !user.token) { showToast("Session expired. Please login again.", "error"); return; }

    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    setReports(prev => ({ ...prev, [activeTab]: null }));

    try {
      const data = await apiFetch('/api/review', {
        method: 'POST',
        token: user.token,
        body: formData,
      });

      // Use a stable reviewId derived from backend timestamp so it matches MongoDB
      const reviewId = `${Date.now()}`;
      const newReview = {
        id: reviewId,
        fileName: file.name,
        fileType: activeTab,
        score: data.overallScore || 0,
        issueCount: data.issues?.length || 0,
        timestamp: new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        report: data,
      };

      setReports(prev => ({ ...prev, [activeTab]: data }));
      setReviewHistory(prev => [newReview, ...prev]);
      setCurrentReviewId(reviewId);
      showToast("Audit report generated successfully!", "success");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
      // Reset file input so the same file can be re-uploaded
      e.target.value = "";
    }
  };

  const handleSelectReview = (review) => {
    setActiveTab(review.fileType);
    setReports(prev => ({ ...prev, [review.fileType]: review.report }));
    setCurrentReviewId(review.id);
    setSidebarOpen(false);
    showToast(`Loaded review: ${review.fileName}`, "info");
  };

  const handleDeleteReview = (reviewId) => {
    setReviewHistory(prev => prev.filter(r => r.id !== reviewId));
    if (currentReviewId === reviewId) {
      setCurrentReviewId(null);
      setReports(prev => ({ ...prev, [activeTab]: null }));
    }
    // Best-effort backend delete — don't block the UI on it
    apiFetch(`/api/reviews/${reviewId}`, { method: "DELETE", token: user.token }).catch(() => {});
    showToast("Review deleted", "info");
  };

  const clearCurrentReport = () => {
    setReports(prev => ({ ...prev, [activeTab]: null }));
    setCurrentReviewId(null);
  };

  const getSeverityStyles = (severity) => {
    switch ((severity || "").toUpperCase()) {
      case "CRITICAL": return "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/60 dark:text-rose-400";
      case "WARNING":  return "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/60 dark:text-amber-400";
      default:         return "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900/60 dark:text-blue-400";
    }
  };

  const getFileIcon = (fileType) => {
    const iconMap = {
      code: <Code size={16} />,
      docker: <Terminal size={16} />,
      terraform: <Layers size={16} />,
      jenkins: <Settings size={16} />,
      ansible: <Terminal size={16} />,
      yaml: <FileText size={16} />,
    };
    return iconMap[fileType] || <FileText size={16} />;
  };

  const getStatusColor = (score) => {
    if (score >= 80) return "text-emerald-500";
    if (score >= 60) return "text-blue-500";
    if (score >= 40) return "text-amber-500";
    return "text-rose-500";
  };

  return (
    <div className="flex gap-6 w-full animate-fade-in">

      {/* Fixed Left Sidebar Navigation Panel */}
      <div
        style={sidebarOpen ? { width: sidebarWidth + 'px', minWidth: '220px', maxWidth: '480px' } : {}}
        className={`${sidebarOpen ? 'flex' : 'hidden'} fixed lg:sticky top-0 left-0 h-screen lg:h-[calc(100vh-8rem)] w-80 bg-white dark:bg-slate-900 border-r lg:border border-slate-200 dark:border-slate-800 shadow-2xl lg:shadow-sm lg:rounded-2xl z-50 lg:z-0 flex-col overflow-hidden`}>

        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Terminal size={18} className="text-purple-500" />
            <h3 className="font-bold text-slate-900 dark:text-white">Dashboard</h3>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <CloseIcon size={18} className="text-slate-400" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">

        {/* File Type Navigation Tabs */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">Code Reviewer</p>
          <div className="space-y-1">
            {Object.entries(fileTypeLabels).map(([type, label]) => (
              <button
                key={type}
                onClick={() => {
                  setActiveTab(type);
                  setScopeTab("analyzer");
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                  scopeTab === "analyzer" && activeTab === type
                    ? "bg-purple-600 text-white shadow-md"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 border border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className={scopeTab === "analyzer" && activeTab === type ? "text-white" : "text-purple-500"}>
                  {getFileIcon(type)}
                </div>
                <span className="text-sm font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Tools Section */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">AI Tools</p>
          <div className="space-y-1">
            <button
              onClick={() => setScopeTab("rag_chat")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                scopeTab === "rag_chat"
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <MessageSquare size={16} className={scopeTab === "rag_chat" ? "text-white" : "text-purple-500"} />
              <div className="flex-1 text-left">
                <span className="text-sm font-semibold block">RAG Chat</span>
                <span className={`text-[10px] ${scopeTab === "rag_chat" ? "text-purple-200" : "text-slate-400"}`}>Ask questions about your code</span>
              </div>
            </button>
            <button
              onClick={() => setScopeTab("converter")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                scopeTab === "converter"
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <ArrowRightLeft size={16} className={scopeTab === "converter" ? "text-white" : "text-purple-500"} />
              <div className="flex-1 text-left">
                <span className="text-sm font-semibold block">Code Converter</span>
                <span className={`text-[10px] ${scopeTab === "converter" ? "text-purple-200" : "text-slate-400"}`}>Translate between languages</span>
              </div>
            </button>
          </div>
        </div>

        {/* Review History Section */}
        <div>
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 sticky top-0 z-10">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-purple-500" />
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Review History</p>
            </div>
          </div>

          <div className="p-3 space-y-2">
            {reviewHistory.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <FileText size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">No reviews yet</p>
                <p className="text-xs mt-1">Upload a file to get started</p>
              </div>
            ) : (
              reviewHistory.map((review) => (
                <motion.div
                  key={review.id}
                  whileHover={{ x: 4 }}
                  onClick={() => handleSelectReview(review)}
                  className={`group relative p-3 rounded-xl border cursor-pointer transition-all ${
                    currentReviewId === review.id
                      ? "bg-purple-50 dark:bg-purple-950/30 border-purple-300 dark:border-purple-700 shadow-sm"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-purple-200 dark:hover:border-purple-800"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      currentReviewId === review.id
                        ? "bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400"
                        : "bg-white dark:bg-slate-900 text-slate-500"
                    }`}>
                      {getFileIcon(review.fileType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={review.fileName}>
                          {review.fileName}
                        </h4>
                        <ChevronRight size={12} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 mb-1">
                        {fileTypeLabels[review.fileType]}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{review.timestamp}</span>
                        <span>•</span>
                        <span className={`font-bold ${getStatusColor(review.score)}`}>
                          {review.score}%
                        </span>
                      </div>
                      {review.issueCount > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <AlertTriangle size={10} className="text-amber-500" />
                          <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                            {review.issueCount} issue{review.issueCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteReview(review.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 opacity-0 group-hover:opacity-100 hover:bg-rose-50 hover:border-rose-200 dark:hover:bg-rose-950/30 dark:hover:border-rose-800 transition-all"
                  >
                    <Trash2 size={12} className="text-slate-400 hover:text-rose-500" />
                  </button>
                </motion.div>
              ))
            )}
          </div>
        </div>

        </div>{/* end scrollable body */}

                {/* Footer Stats */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                {reviewHistory.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Reviews</div>
            </div>
            <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {reviewHistory.filter(r => r.score >= 80).length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">High Quality</div>
            </div>
          </div>
        </div>

        {/* ── Drag-to-resize handle ── */}
        <div
          onMouseDown={handleResizeMouseDown}
          className="hidden lg:flex absolute top-0 right-0 w-1.5 h-full cursor-col-resize items-center justify-center group z-20"
          title="Drag to resize panel"
        >
          <div className="w-0.5 h-12 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-purple-400 dark:group-hover:bg-purple-500 transition-colors" />
        </div>
      </div>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 space-y-6 max-w-6xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            {/* Sidebar Toggle Button - Works on all screens */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition border border-purple-200 dark:border-purple-800"
              title={sidebarOpen ? "Close Sidebar" : "Open Sidebar"}
            >
              {sidebarOpen ? <CloseIcon size={18} /> : <Menu size={18} />}
            </button>

            <div className="space-y-0.5">
              <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                Code Review Dashboard
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active Operator: <span className="font-semibold text-purple-600 dark:text-purple-400">{user?.email}</span>
                {report && <span className="ml-2">• Reviewing: <span className="font-semibold text-blue-600 dark:text-blue-400">{fileTypeLabels[activeTab]}</span></span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setScopeTab("analyzer")}
              className={`text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer border ${
                scopeTab === "analyzer"
                  ? "bg-purple-600 text-white border-purple-600 shadow-md"
                  : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:opacity-80"
              }`}
            >
              <Terminal size={14} /> Review Console
            </button>
            <button
              onClick={() => setScopeTab("rag_chat")}
              className={`text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer border ${
                scopeTab === "rag_chat"
                  ? "bg-purple-600 text-white border-purple-600 shadow-md"
                  : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:opacity-80"
              }`}
            >
              <MessageSquare size={14} /> RAG Chat
            </button>
            <button
              onClick={() => setScopeTab("converter")}
              className={`text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer border ${
                scopeTab === "converter"
                  ? "bg-purple-600 text-white border-purple-600 shadow-md"
                  : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:opacity-80"
              }`}
            >
              <ArrowRightLeft size={14} /> Code Converter
            </button>
            <button
              onClick={() => setScopeTab("settings_profile")}
              className={`text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer border ${
                scopeTab === "settings_profile"
                  ? "bg-purple-600 text-white border-purple-600 shadow-md"
                  : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:opacity-80"
              }`}
            >
              <Settings size={14} /> Profile Settings
            </button>
          </div>
        </div>

      {scopeTab === "settings_profile" ? (
        <ProfileSection />
      ) : scopeTab === "rag_chat" ? (
        <RagChatPanel user={user} showToast={showToast} />
      ) : scopeTab === "converter" ? (
        <CodeConverterPanel user={user} showToast={showToast} />
      ) : (
        <div className="space-y-6">
          {/* Upload zone */}
          {report === null && !loading && (
            <motion.div
              whileHover={{ scale: 1.005 }}
              className="border-2 border-dashed border-purple-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-12 text-center flex flex-col items-center justify-center relative cursor-pointer group transition-colors hover:border-purple-400"
            >
              <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
              <div className="p-4 bg-purple-50 dark:bg-slate-950 text-purple-600 dark:text-purple-400 rounded-full mb-4 group-hover:scale-110 transition-transform">
                <Upload size={28} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Upload your {fileExtMap[activeTab]}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                Drag and drop or browse files to run real-time static analysis using Amazon Nova.
              </p>
            </motion.div>
          )}

          {/* Loading */}
          {loading && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-100 dark:border-slate-800 p-16 text-center space-y-4 shadow-sm">
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="inline-block p-3 bg-purple-50 dark:bg-slate-950 text-purple-600 dark:text-purple-400 rounded-full">
                <RefreshCw size={24} />
              </motion.div>
              <div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Analyzing Code...</h4>
                <p className="text-sm text-slate-400 max-w-xs mx-auto mt-1">Running security, quality, and production readiness checks...</p>
              </div>
            </div>
          )}

          {/* Report */}
          {report !== null && (
            <div className="space-y-6">

              {/* Row 1: Overall score + 3 metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-purple-100 dark:border-slate-800 flex items-center gap-4">
                  <div className="p-3 bg-purple-50 dark:bg-slate-950 text-purple-600 rounded-xl font-extrabold text-xl">{report.overallScore}%</div>
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Health</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Composite Score</div>
                  </div>
                </div>
                {Object.entries(report.metrics || {}).map(([metricKey, metricValue]) => (
                  <div key={metricKey} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-950 text-blue-500 rounded-lg">
                      {metricKey === "security" ? <Shield size={18} /> : metricKey === "standards" ? <Code size={18} /> : <Zap size={18} />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{metricKey}</div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{metricValue} / 100</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Row 2: Risk Score + Production Readiness */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <RiskGauge riskScore={report.riskScore} />
                <ProductionReadiness productionReadiness={report.productionReadiness} />
              </div>

              {/* Row 3: Code Quality + Best Practices */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CodeQualityPanel codeQuality={report.codeQuality} />
                <BestPracticesPanel bestPractices={report.bestPractices} />
              </div>

              {/* Executive Summary */}
              <div className="p-5 bg-purple-50/40 dark:bg-slate-900 border border-purple-100 dark:border-slate-800 rounded-2xl">
                <h4 className="text-xs font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Layers size={14} /> Executive Summary
                </h4>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{report.summary}</p>
              </div>

              {/* Issues */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp size={18} className="text-purple-500" /> Detected Issues
                    {report.issues?.length > 0 && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400">
                        {report.issues.length}
                      </span>
                    )}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const rev = reviewHistory.find(r => r.id === currentReviewId);
                        const fname = rev?.fileName ?? "report";
                        const ftype = rev
                          ? (fileTypeLabels[rev.fileType] ?? rev.fileType)
                          : fileTypeLabels[activeTab];
                        triggerDownload(
                          `review_${fname}_${Date.now()}.txt`,
                          buildReviewReportText(report, fname, ftype)
                        );
                        showToast("Report downloaded", "success");
                      }}
                      className="text-xs font-bold flex items-center gap-1.5 bg-blue-50 border border-blue-200 dark:bg-blue-950/30 dark:border-blue-800 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:opacity-80 transition cursor-pointer"
                    >
                      <Download size={13} /> Download Report
                    </button>
                    <button
                      onClick={clearCurrentReport}
                      className="text-xs font-bold bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-purple-600 dark:text-purple-400 px-3 py-1.5 rounded-lg hover:opacity-80 transition cursor-pointer"
                    >
                      Reset Dashboard
                    </button>
                  </div>
                </div>

                {!report.issues || report.issues.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <CheckCircle size={32} className="text-emerald-500 mx-auto mb-2" />
                    <h5 className="font-bold text-slate-900 dark:text-white">No Issues Found</h5>
                    <p className="text-xs text-slate-400 mt-0.5">This file passed all checks cleanly.</p>
                  </div>
                ) : (
                  report.issues.map((issue, idx) => (
                    <div key={idx} className={`p-5 rounded-2xl border ${getSeverityStyles(issue.severity)} space-y-3`}>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1.5"><AlertTriangle size={14} /> Line {issue.line} — {issue.errorType}</span>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-white/60 dark:bg-slate-950/60 text-xs font-bold">{issue.category}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-white/60 dark:bg-slate-950/60">{issue.severity}</span>
                        </div>
                      </div>
                      <p className="text-sm font-medium opacity-90 leading-relaxed">{issue.explanation}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono pt-2">
                        <div className="p-4 bg-slate-950 border border-rose-900/40 rounded-xl text-rose-400 shadow-md">
                          <div className="text-[10px] uppercase font-bold text-rose-500 tracking-widest mb-2 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Original
                          </div>
                          <pre className="whitespace-pre-wrap break-all bg-slate-900/60 p-3 rounded-lg border border-slate-900 text-rose-300"><code>{issue.originalCode}</code></pre>
                        </div>
                        <div className="p-4 bg-slate-950 border border-emerald-900/40 rounded-xl text-emerald-400 shadow-md">
                          <div className="text-[10px] uppercase font-bold text-emerald-500 tracking-widest mb-2 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Corrected
                          </div>
                          <pre className="whitespace-pre-wrap break-all bg-slate-900/60 p-3 rounded-lg border border-slate-900 text-emerald-300"><code>{issue.correctedCode}</code></pre>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
