import { useState, useEffect } from "react";
import { ApiKey, Project, ChatSession, Workflow, AIAgent, UsageLog } from "@/api/entities";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const StatCard = ({ label, value, icon, color, trend }) => (
  <div className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${color} border border-white/5`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-white/60 text-xs font-medium uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-bold text-white mt-1">{value}</p>
        {trend && <p className="text-white/50 text-xs mt-1">{trend}</p>}
      </div>
      <div className="text-2xl opacity-80">{icon}</div>
    </div>
    <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
  </div>
);

const QuickAction = ({ icon, label, to, color }) => (
  <Link to={to} className={`flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition-all group cursor-pointer`}>
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</div>
    <span className="text-white/70 text-xs font-medium group-hover:text-white transition-colors text-center">{label}</span>
  </Link>
);

export default function Dashboard() {
  const [stats, setStats] = useState({ keys: 0, projects: 0, chats: 0, workflows: 0, agents: 0 });
  const [recentLogs, setRecentLogs] = useState([]);
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [keys, projects, chats, workflows, agents, logs] = await Promise.all([
        ApiKey.list(),
        Project.list(),
        ChatSession.list(),
        Workflow.list(),
        AIAgent.list(),
        UsageLog.list(),
      ]);
      setStats({
        keys: keys.length,
        projects: projects.length,
        chats: chats.length,
        workflows: workflows.length,
        agents: agents.length,
      });
      setRecentLogs(logs.slice(-5).reverse());
    } catch (e) { console.error(e); }
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{greeting} 👋</h1>
          <p className="text-slate-400 mt-1">Here's what's happening in your workspace</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 rounded-2xl px-4 py-2 border border-white/10">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-sm text-slate-300">All systems online</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="API Keys" value={stats.keys} icon="🔑" color="from-violet-900/60 to-violet-800/40" trend="Secured" />
        <StatCard label="Projects" value={stats.projects} icon="📁" color="from-blue-900/60 to-blue-800/40" trend="Active" />
        <StatCard label="AI Chats" value={stats.chats} icon="💬" color="from-cyan-900/60 to-cyan-800/40" trend="Sessions" />
        <StatCard label="Workflows" value={stats.workflows} icon="⚡" color="from-amber-900/60 to-amber-800/40" trend="Automated" />
        <StatCard label="AI Agents" value={stats.agents} icon="🤖" color="from-pink-900/60 to-pink-800/40" trend="Running" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8 gap-3">
          <QuickAction icon="💬" label="New Chat" to={createPageUrl("Chat")} color="bg-violet-500/20" />
          <QuickAction icon="🔑" label="Add Key" to={createPageUrl("ApiVault")} color="bg-blue-500/20" />
          <QuickAction icon="⚡" label="New Flow" to={createPageUrl("Workflows")} color="bg-amber-500/20" />
          <QuickAction icon="🤖" label="New Agent" to={createPageUrl("Agents")} color="bg-pink-500/20" />
          <QuickAction icon="📁" label="New Project" to={createPageUrl("Projects")} color="bg-cyan-500/20" />
          <QuickAction icon="📝" label="New Note" to={createPageUrl("Notes")} color="bg-emerald-500/20" />
          <QuickAction icon="💻" label="Snippets" to={createPageUrl("Snippets")} color="bg-orange-500/20" />
          <QuickAction icon="📊" label="Analytics" to={createPageUrl("Analytics")} color="bg-indigo-500/20" />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span>📈</span> Recent API Usage
          </h2>
          {recentLogs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🚀</p>
              <p className="text-slate-500 text-sm">No activity yet. Add your first API key to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentLogs.map((log, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-400' : log.status === 'error' ? 'bg-red-400' : 'bg-amber-400'}`} />
                    <span className="text-white/80 text-sm">{log.service}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {log.tokens_used && <span className="text-slate-500 text-xs">{log.tokens_used} tokens</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${log.status === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{log.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feature Highlights */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span>✨</span> What's in NexusAI
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: "🔐", label: "Encrypted API Vault", desc: "Password-protected keys" },
              { icon: "🤖", label: "AI Agents", desc: "Build custom bots" },
              { icon: "⚡", label: "Workflows", desc: "Automate anything" },
              { icon: "🌐", label: "Web Research", desc: "Live AI browsing" },
              { icon: "💻", label: "Code Assistant", desc: "Write & debug code" },
              { icon: "📊", label: "Analytics", desc: "Track all usage" },
              { icon: "📝", label: "Smart Notes", desc: "AI-powered notes" },
              { icon: "🎨", label: "Projects", desc: "Organize work" },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-2 p-2 rounded-xl hover:bg-white/5 transition-colors">
                <span className="text-xl">{f.icon}</span>
                <div>
                  <p className="text-white/90 text-xs font-medium">{f.label}</p>
                  <p className="text-slate-500 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
