"use client";

import { useState } from "react";

const SAMPLE_ERROR = `Unhandled Runtime Error
TypeError: Cannot read properties of undefined (reading 'map')

Source
src/components/UserList.tsx (23:18) @ UserList

  21 | export function UserList({ users }) {
  22 |   return (
> 23 |     <ul>{users.map(u => (
     |                  ^
  24 |       <li key={u.id}>{u.name}</li>
  25 |     ))}</ul>
  26 |   );

Call Stack
renderWithHooks
  node_modules/react-dom/cjs/react-dom.development.js (14985:0)
mountIndeterminateComponent
  node_modules/react-dom/cjs/react-dom.development.js (17811:0)
beginWork
  node_modules/react-dom/cjs/react-dom.development.js (19049:0)

Additional logs:
[API] GET /api/users returned 500
[Network] Request failed: ECONNREFUSED 127.0.0.1:5432
[ENV] DATABASE_URL=postgresql://localhost:5432/myapp`;

interface AgentResult {
  agentName: string;
  icon: string;
  analysis: string;
  confidence: string;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
}

interface DiagnosisResult {
  results: AgentResult[];
  summary: string;
  totalTokens: { promptTokens: number; completionTokens: number; totalTokens: number };
  duration: number;
}

export default function Home() {
  const [errorLog, setErrorLog] = useState("");
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [selectedAgents, setSelectedAgents] = useState([
    "rootcause", "context", "fix",
  ]);

  const toggleAgent = (agent: string) => {
    setSelectedAgents((prev) =>
      prev.includes(agent) ? prev.filter((a) => a !== agent) : [...prev, agent]
    );
  };

  const handleDiagnose = async () => {
    if (!errorLog.trim()) {
      setError("Paste an error log or stack trace to diagnose");
      return;
    }
    if (selectedAgents.length === 0) {
      setError("Select at least one agent");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ errorLog, context, agents: selectedAgents }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Diagnosis failed");
      }

      const data = await res.json();
      setResult(data);
      setActiveTab(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-orange-600 flex items-center justify-center text-white font-bold text-lg">
              🔥
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">MiMo Log Debugger</h1>
              <p className="text-xs text-zinc-500">AI-Powered Error Diagnosis</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-zinc-500 hidden sm:block">Powered by Xiaomi MiMo v2.5</span>
            <div className="px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
              3 Agents Ready
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {!result ? (
          <div className="space-y-6 animate-fade-in">
            {/* Hero */}
            <div className="text-center py-8 sm:py-12">
              <h2 className="text-3xl sm:text-5xl font-bold mb-4">
                <span className="gradient-text">Diagnose Errors</span> Instantly
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg">
                Paste your error log, stack trace, or crash report. Three specialized AI agents
                will identify the root cause, analyze context, and provide a concrete fix.
              </p>
            </div>

            {/* Agent Toggles */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "rootcause", icon: "🔍", label: "Root Cause" },
                  { key: "context", icon: "🧠", label: "Context" },
                  { key: "fix", icon: "💡", label: "Fix" },
                ].map((agent) => (
                  <button
                    key={agent.key}
                    onClick={() => toggleAgent(agent.key)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedAgents.includes(agent.key)
                        ? "bg-rose-500/10 border border-rose-500/50 text-rose-300"
                        : "bg-[var(--card)] border border-[var(--border)] text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {agent.icon} {agent.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Log Input */}
            <div className="glass-card glow-border overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--background)]/50">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="ml-3 text-xs text-zinc-500">
                    error log &middot; {errorLog.length.toLocaleString()} chars
                  </span>
                </div>
                <button
                  onClick={() => setErrorLog(SAMPLE_ERROR)}
                  className="text-xs text-zinc-500 hover:text-rose-400 transition-colors"
                >
                  Load sample error
                </button>
              </div>
              <textarea
                value={errorLog}
                onChange={(e) => setErrorLog(e.target.value)}
                placeholder="Paste your error log, stack trace, or crash report here..."
                className="w-full h-64 sm:h-80 p-4 bg-transparent text-zinc-300 code-editor resize-none focus:outline-none"
                spellCheck={false}
              />
            </div>

            {/* Context Input */}
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--background)]/50">
                <span className="text-xs text-zinc-500">
                  Additional context (optional) &mdash; runtime, OS, recent changes, etc.
                </span>
              </div>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g. Node.js 20.x, Docker container, just upgraded from v2 to v3..."
                className="w-full h-20 p-4 bg-transparent text-zinc-300 code-editor resize-none focus:outline-none text-sm"
                spellCheck={false}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* Diagnose Button */}
            <div className="flex justify-center">
              <button
                onClick={handleDiagnose}
                disabled={loading}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 text-white font-semibold text-base hover:from-rose-500 hover:to-orange-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-rose-500/25"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Diagnosing with {selectedAgents.length} agents...
                  </span>
                ) : (
                  `Diagnose with ${selectedAgents.length} Agents`
                )}
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8">
              <FeatureCard
                icon="🔍"
                title="Root Cause Analysis"
                description="Traces error origin through stack frames, identifies the exact failure point and propagation chain."
              />
              <FeatureCard
                icon="🧠"
                title="Context Intelligence"
                description="Analyzes environment factors: dependency conflicts, version mismatches, configuration errors."
              />
              <FeatureCard
                icon="💡"
                title="Instant Fix Patches"
                description="Provides concrete code fixes with before/after examples, ready to copy-paste into your project."
              />
            </div>
          </div>
        ) : (
          /* Results Section */
          <div className="space-y-6 animate-fade-in">
            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Tokens Used" value={result.totalTokens.totalTokens.toLocaleString()} icon="🔥" color="orange" />
              <StatCard label="Agents Run" value={result.results.length.toString()} icon="🤖" color="blue" />
              <StatCard label="Duration" value={`${(result.duration / 1000).toFixed(1)}s`} icon="⏱️" color="green" />
              <StatCard
                label="Confidence"
                value={result.results[0]?.confidence?.toUpperCase() || "N/A"}
                icon="🎯"
                color="purple"
              />
            </div>

            {/* Summary */}
            <div className="glass-card p-6 glow-border">
              <h3 className="text-lg font-semibold mb-3 text-zinc-200">📋 Diagnosis Summary</h3>
              <div className="text-zinc-400 leading-relaxed whitespace-pre-wrap text-sm">
                {result.summary}
              </div>
            </div>

            {/* Agent Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {result.results.map((r, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTab(i)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    activeTab === i
                      ? "bg-rose-500/10 border border-rose-500/50 text-rose-300"
                      : "bg-[var(--card)] border border-[var(--border)] text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <span>{r.icon}</span>
                  <span>{r.agentName}</span>
                  <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
                    r.confidence === "high" ? "bg-green-500/20 text-green-400" :
                    r.confidence === "medium" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>
                    {r.confidence}
                  </span>
                </button>
              ))}
            </div>

            {/* Active Agent Result */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-zinc-200">
                  {result.results[activeTab].icon} {result.results[activeTab].agentName}
                </h3>
                <span className="text-xs text-zinc-500">
                  {result.results[activeTab].usage.totalTokens.toLocaleString()} tokens
                </span>
              </div>
              <div className="text-zinc-400 leading-relaxed whitespace-pre-wrap text-sm">
                {result.results[activeTab].analysis}
              </div>
            </div>

            {/* Back Button */}
            <div className="flex justify-center pt-4">
              <button
                onClick={() => setResult(null)}
                className="px-6 py-2.5 rounded-lg border border-[var(--border)] text-zinc-400 hover:text-zinc-200 hover:border-zinc-500 transition-all text-sm"
              >
                ← Diagnose Another
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-xs text-zinc-600">
          <p>MiMo Log Debugger &mdash; AI-Powered Error Diagnosis Platform</p>
          <p className="mt-1">Powered by Xiaomi MiMo v2.5 &middot; 3 specialized agents &middot; Chain-of-thought reasoning</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="glass-card p-5 hover:border-rose-500/30 transition-colors">
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="font-semibold text-zinc-200 mb-2">{title}</h3>
      <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  const colorClasses: Record<string, string> = {
    orange: "from-orange-500/10 to-transparent border-orange-500/20",
    red: "from-red-500/10 to-transparent border-red-500/20",
    blue: "from-blue-500/10 to-transparent border-blue-500/20",
    green: "from-green-500/10 to-transparent border-green-500/20",
    purple: "from-purple-500/10 to-transparent border-purple-500/20",
  };

  return (
    <div className={`glass-card p-4 bg-gradient-to-br ${colorClasses[color] || colorClasses.blue}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xl font-bold text-zinc-200">{value}</div>
      <div className="text-xs text-zinc-500 mt-1">{label}</div>
    </div>
  );
}
