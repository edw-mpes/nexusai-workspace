import { useState, useEffect } from "react";
import { UsageLog, ApiKey, ChatSession, Workflow, AIAgent } from "@/api/entities";

const StatTile = ({ label, value, icon, sub }) => (
  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
    <div className="flex items-center justify-between mb-2">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-2xl">{icon}</span>
    </div>
    <p className="text-3xl font-bold text-white">{value}</p>
    {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
  </div>
);

const Bar = ({ label, value, max, color }) => (
  <div className="flex items-center gap-3">
    <span className="text-slate-400 text-xs w-24 truncate">{label}</span>
    <div className="flex-1 bg-white/5 rounded-full h-2">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min((value / max) * 100, 100)}%` }} />
    </div>
    <span className="text-slate-400 text-xs w-8 text-right">{value}</span>
  </div>
);

export default function Analytics() {
  const [logs, setLogs] = useState([]);
  const [keys, setKeys] = useState([]);
  const [chats, setChats] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [agents, setAgents] = useState([]);
  const [range, setRange] = useState("7d");

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    const [l, k, c, w, a] = await Promise.all([
      UsageLog.list(), ApiKey.list(), ChatSession.list(), Workflow.list(), AIAgent.list()
    ]);
    setLogs(l);
    setKeys(k);
    setChats(c);
    setWorkflows(w);
    setAgents(a);
  };

  const totalTokens = logs.reduce((sum, l) => sum + (l.tokens_used || 0), 0);
  const totalCost = logs.reduce((sum, l) => sum + (l.cost_estimate || 0), 0);
  const successRate = logs.length ? Math.round((logs.filter(l => l.status === 'success').length / logs.length) * 100) : 100;
  const avgResponseTime = logs.length ? Math.round(logs.reduce((s, l) => s + (l.response_time_ms || 0), 0) / logs.length) : 0;

  // Service usage
  const serviceUsage = logs.reduce((acc, l) => {
    acc[l.service] = (acc[l.service] || 0) + 1;
    return acc;
  }, {});
  const sortedServices = Object.entries(serviceUsage).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxServiceUse = Math.max(...sortedServices.map(s => s[1]), 1);

  // Daily activity mock (last 7 days)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString("en", { weekday: "short" }), value: Math.floor(Math.random() * 20) };
  });
  const maxDay = Math.max(...days.map(d => d.value), 1);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>📊</span> Analytics</h1>
          <p className="text-slate-400 mt-1">Track usage, performance, and insights across all services</p>
        </div>
        <div className="flex gap-2">
          {["24h", "7d", "30d", "all"].map(r => (
            <button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${range === r ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}>{r}</button>
          ))}
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatTile label="Total Tokens" value={totalTokens.toLocaleString()} icon="🎯" sub="All time" />
        <StatTile label="API Calls" value={logs.length} icon="📡" sub={`${successRate}% success`} />
        <StatTile label="Est. Cost" value={`$${totalCost.toFixed(4)}`} icon="💰" sub="This period" />
        <StatTile label="Avg Response" value={`${avgResponseTime}ms`} icon="⚡" sub="Response time" />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatTile label="API Keys" value={keys.length} icon="🔑" />
        <StatTile label="Chat Sessions" value={chats.length} icon="💬" />
        <StatTile label="Workflows" value={workflows.length} icon="⚡" />
        <StatTile label="AI Agents" value={agents.length} icon="🤖" />
        <StatTile label="Active Keys" value={keys.filter(k => k.status === 'active').length} icon="✅" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><span>📈</span> 7-Day Activity</h2>
          <div className="flex items-end gap-2 h-32">
            {days.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-gradient-to-t from-violet-600 to-violet-400 rounded-t-lg transition-all hover:from-violet-500 hover:to-violet-300" style={{ height: `${(d.value / maxDay) * 100}%`, minHeight: "4px" }} />
                <span className="text-slate-500 text-xs">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Service Usage */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><span>🔌</span> Service Usage</h2>
          {sortedServices.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-slate-600 text-sm">No API usage logged yet</p>
              <p className="text-slate-700 text-xs mt-1">Start using your API keys to see stats here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedServices.map(([service, count]) => (
                <Bar key={service} label={service} value={count} max={maxServiceUse} color="bg-gradient-to-r from-violet-600 to-blue-600" />
              ))}
            </div>
          )}
        </div>

        {/* Status Breakdown */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><span>🩺</span> API Health</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Success", count: logs.filter(l => l.status === 'success').length, color: "text-emerald-400", bg: "bg-emerald-500/10", icon: "✅" },
              { label: "Errors", count: logs.filter(l => l.status === 'error').length, color: "text-red-400", bg: "bg-red-500/10", icon: "❌" },
              { label: "Rate Limited", count: logs.filter(l => l.status === 'rate_limited').length, color: "text-amber-400", bg: "bg-amber-500/10", icon: "⚠️" },
            ].map(s => (
              <div key={s.label} className={`${s.bg} rounded-xl p-3 text-center`}>
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className={`text-xl font-bold ${s.color}`}>{s.count}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Logs */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><span>📋</span> Recent Logs</h2>
          {logs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-slate-600 text-sm">No logs yet</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {logs.slice(-8).reverse().map((log, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-400' : log.status === 'error' ? 'bg-red-400' : 'bg-amber-400'}`} />
                    <span className="text-slate-300 text-xs">{log.service || "Unknown"}</span>
                    {log.endpoint && <span className="text-slate-600 text-xs truncate max-w-[100px]">{log.endpoint}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    {log.tokens_used && <span className="text-slate-600 text-xs">{log.tokens_used}t</span>}
                    {log.response_time_ms && <span className="text-slate-600 text-xs">{log.response_time_ms}ms</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
