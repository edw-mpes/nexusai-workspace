import { useState, useEffect } from "react";
import { AIAgent, ApiKey } from "@/api/entities";
import { InvokeLLM } from "@/integrations/Core";

const PERSONALITIES = ["Professional", "Friendly", "Creative", "Technical", "Concise", "Detailed"];
const MODELS = ["gpt-4o", "gpt-4o-mini", "claude-sonnet"];
const TOOLS = ["web_search", "code_execution", "file_analysis", "image_generation", "data_analysis"];

const AgentCard = ({ agent, onChat, onDelete }) => (
  <div className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl p-5 transition-all group">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-2xl shadow-lg">
          {agent.avatar || "🤖"}
        </div>
        <div>
          <h3 className="text-white font-semibold">{agent.name}</h3>
          <p className="text-slate-400 text-xs">{agent.model} · {agent.personality}</p>
        </div>
      </div>
      <div className={`w-2.5 h-2.5 rounded-full mt-1 ${agent.status === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
    </div>

    <p className="text-slate-400 text-sm line-clamp-2 mb-4">{agent.description || "Custom AI agent"}</p>

    {agent.tools?.length > 0 && (
      <div className="flex flex-wrap gap-1 mb-4">
        {agent.tools.map(t => (
          <span key={t} className="text-xs bg-violet-500/10 text-violet-300 border border-violet-500/20 px-2 py-0.5 rounded-full">{t}</span>
        ))}
      </div>
    )}

    <div className="flex items-center justify-between pt-3 border-t border-white/5">
      <span className="text-slate-500 text-xs">{agent.conversation_count || 0} conversations</span>
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onChat(agent)} className="text-xs bg-violet-600/30 hover:bg-violet-600/50 text-violet-300 px-3 py-1.5 rounded-lg transition-all">Chat</button>
        <button onClick={() => onDelete(agent.id)} className="text-xs text-slate-600 hover:text-red-400 transition-colors">Delete</button>
      </div>
    </div>
  </div>
);

const AVATARS = ["🤖", "🧠", "👾", "🦾", "🎯", "⚡", "🔮", "🎭", "🦅", "🐉", "🌟", "💎"];

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [keys, setKeys] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [chatAgent, setChatAgent] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", avatar: "🤖", system_prompt: "", model: "gpt-4o", personality: "Professional", tools: [] });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [agentData, keyData] = await Promise.all([AIAgent.list(), ApiKey.list()]);
    setAgents(agentData);
    setKeys(keyData);
  };

  const createAgent = async () => {
    if (!form.name) return;
    await AIAgent.create({ ...form, status: "active", conversation_count: 0 });
    setForm({ name: "", description: "", avatar: "🤖", system_prompt: "", model: "gpt-4o", personality: "Professional", tools: [] });
    setShowCreate(false);
    loadData();
  };

  const openChat = (agent) => {
    setChatAgent(agent);
    setChatMessages([]);
    AIAgent.update(agent.id, { conversation_count: (agent.conversation_count || 0) + 1 });
  };

  const sendToAgent = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: "user", content: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);
    try {
      const systemPrompt = chatAgent.system_prompt || `You are ${chatAgent.name}. ${chatAgent.description || ""}. Personality: ${chatAgent.personality || "helpful"}. Be natural, human-like, and genuinely useful.`;
      const history = chatMessages.slice(-8).map(m => ({ role: m.role, content: m.content }));
      const response = await InvokeLLM({ prompt: chatInput, system_prompt: systemPrompt, model: chatAgent.model || "gpt-4o", history });
      setChatMessages(prev => [...prev, { role: "assistant", content: response }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: "assistant", content: "Something went wrong. Try again!" }]);
    }
    setChatLoading(false);
  };

  const toggleTool = (tool) => {
    setForm(prev => ({
      ...prev,
      tools: prev.tools.includes(tool) ? prev.tools.filter(t => t !== tool) : [...prev.tools, tool]
    }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>🤖</span> AI Agents</h1>
          <p className="text-slate-400 mt-1">Build and deploy custom AI agents with unique personalities</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-violet-500/25">
          <span>+</span> Create Agent
        </button>
      </div>

      {agents.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">🤖</p>
          <p className="text-white/60 text-lg">No agents yet</p>
          <p className="text-slate-500 mt-2">Build your first custom AI agent</p>
          <button onClick={() => setShowCreate(true)} className="mt-6 bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl">Create Agent</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {agents.map(agent => (
            <AgentCard key={agent.id} agent={agent} onChat={openChat} onDelete={async (id) => { await AIAgent.delete(id); loadData(); }} />
          ))}
        </div>
      )}

      {/* Create Agent Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-5">Create AI Agent</h2>
            <div className="space-y-3">
              <div>
                <label className="text-slate-400 text-xs mb-2 block">Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATARS.map(av => (
                    <button key={av} onClick={() => setForm({...form, avatar: av})} className={`text-2xl w-10 h-10 rounded-xl flex items-center justify-center ${form.avatar === av ? 'bg-violet-600' : 'bg-white/5 hover:bg-white/10'}`}>{av}</button>
                  ))}
                </div>
              </div>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Agent name" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="What does this agent do?" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <textarea value={form.system_prompt} onChange={e => setForm({...form, system_prompt: e.target.value})} placeholder="System prompt (custom instructions for the agent)" rows={3} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.model} onChange={e => setForm({...form, model: e.target.value})} className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500">
                  {MODELS.map(m => <option key={m}>{m}</option>)}
                </select>
                <select value={form.personality} onChange={e => setForm({...form, personality: e.target.value})} className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500">
                  {PERSONALITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-2 block">Tools</label>
                <div className="flex flex-wrap gap-2">
                  {TOOLS.map(tool => (
                    <button key={tool} onClick={() => toggleTool(tool)} className={`text-xs px-3 py-1.5 rounded-lg transition-all ${form.tools.includes(tool) ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}>{tool}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowCreate(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl">Cancel</button>
              <button onClick={createAgent} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium">Create Agent</button>
            </div>
          </div>
        </div>
      )}

      {/* Chat with Agent Modal */}
      {chatAgent && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col" style={{ height: "70vh" }}>
            <div className="flex items-center gap-3 p-4 border-b border-white/10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-xl">{chatAgent.avatar || "🤖"}</div>
              <div>
                <h3 className="text-white font-semibold">{chatAgent.name}</h3>
                <p className="text-slate-400 text-xs">{chatAgent.model} · {chatAgent.personality}</p>
              </div>
              <button onClick={() => setChatAgent(null)} className="ml-auto text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 && (
                <div className="text-center py-10 text-slate-500">
                  <p className="text-2xl mb-2">{chatAgent.avatar}</p>
                  <p>Start chatting with {chatAgent.name}</p>
                </div>
              )}
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "bg-violet-600/80 text-white" : "bg-white/8 border border-white/10 text-slate-200"}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex gap-2">
                  <div className="bg-white/8 border border-white/10 rounded-xl px-3 py-2">
                    <div className="flex gap-1">
                      {[0, 150, 300].map(d => <div key={d} className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-white/10 flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendToAgent()} placeholder="Message..." className="flex-1 bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <button onClick={sendToAgent} disabled={chatLoading} className="bg-violet-600 hover:bg-violet-500 text-white w-10 h-10 rounded-xl flex items-center justify-center">↑</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
