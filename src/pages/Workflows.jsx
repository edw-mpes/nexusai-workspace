import { useState, useEffect } from "react";
import { Workflow } from "@/api/entities";

const NODE_TYPES = [
  { type: "trigger", label: "Trigger", icon: "⚡", color: "from-amber-600 to-amber-500" },
  { type: "ai", label: "AI Action", icon: "🤖", color: "from-violet-600 to-violet-500" },
  { type: "condition", label: "Condition", icon: "🔀", color: "from-blue-600 to-blue-500" },
  { type: "http", label: "HTTP Request", icon: "🌐", color: "from-cyan-600 to-cyan-500" },
  { type: "transform", label: "Transform", icon: "🔄", color: "from-emerald-600 to-emerald-500" },
  { type: "notify", label: "Notify", icon: "🔔", color: "from-pink-600 to-pink-500" },
  { type: "delay", label: "Delay", icon: "⏱️", color: "from-slate-600 to-slate-500" },
  { type: "output", label: "Output", icon: "📤", color: "from-orange-600 to-orange-500" },
];

const STATUS_COLORS = {
  draft: "bg-slate-500/20 text-slate-300",
  active: "bg-emerald-500/20 text-emerald-300",
  paused: "bg-amber-500/20 text-amber-300",
  error: "bg-red-500/20 text-red-300",
};

const TEMPLATE_WORKFLOWS = [
  { name: "AI Content Generator", description: "Trigger → AI writes content → Save to notes", nodes: 3, trigger_type: "manual" },
  { name: "Web Research Pipeline", description: "Keyword input → Web search → AI summarize → Export", nodes: 4, trigger_type: "scheduled" },
  { name: "API Monitor", description: "Schedule → Check API → Alert if error", nodes: 3, trigger_type: "scheduled" },
  { name: "Smart Notifier", description: "Event → AI analyze → Send notification", nodes: 3, trigger_type: "event" },
];

export default function Workflows() {
  const [workflows, setWorkflows] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showBuilder, setShowBuilder] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", trigger_type: "manual" });
  const [builderNodes, setBuilderNodes] = useState([]);
  const [selectedNodeType, setSelectedNodeType] = useState(null);

  useEffect(() => { loadWorkflows(); }, []);

  const loadWorkflows = async () => {
    const data = await Workflow.list();
    setWorkflows(data.reverse());
  };

  const createWorkflow = async () => {
    if (!form.name) return;
    const wf = await Workflow.create({ ...form, status: "draft", nodes: [], edges: [], run_count: 0 });
    setShowCreate(false);
    setForm({ name: "", description: "", trigger_type: "manual" });
    setBuilderNodes([]);
    setShowBuilder(wf);
    loadWorkflows();
  };

  const addNode = (type) => {
    const nodeType = NODE_TYPES.find(n => n.type === type);
    const newNode = {
      id: Date.now().toString(),
      type,
      label: nodeType.label,
      icon: nodeType.icon,
      color: nodeType.color,
      config: {},
    };
    setBuilderNodes(prev => [...prev, newNode]);
    setSelectedNodeType(null);
  };

  const saveWorkflow = async () => {
    if (!showBuilder) return;
    await Workflow.update(showBuilder.id, { nodes: builderNodes });
    loadWorkflows();
    setShowBuilder(null);
  };

  const toggleStatus = async (wf) => {
    const newStatus = wf.status === "active" ? "paused" : "active";
    await Workflow.update(wf.id, { status: newStatus });
    loadWorkflows();
  };

  const deleteWorkflow = async (id) => {
    if (!window.confirm("Delete this workflow?")) return;
    await Workflow.delete(id);
    loadWorkflows();
  };

  const fromTemplate = async (template) => {
    await Workflow.create({
      name: template.name,
      description: template.description,
      trigger_type: template.trigger_type,
      status: "draft",
      nodes: [],
      edges: [],
      run_count: 0,
    });
    loadWorkflows();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>⚡</span> Workflows</h1>
          <p className="text-slate-400 mt-1">Build automation pipelines with AI-powered nodes</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-violet-500/25">
          <span>+</span> New Workflow
        </button>
      </div>

      {/* Templates */}
      {workflows.length === 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-white mb-4">🚀 Start from a Template</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {TEMPLATE_WORKFLOWS.map((t, i) => (
              <div key={i} className="bg-white/5 border border-white/10 hover:border-violet-500/30 rounded-2xl p-4 cursor-pointer transition-all group" onClick={() => fromTemplate(t)}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-medium text-sm">{t.name}</h3>
                  <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">{t.nodes} nodes</span>
                </div>
                <p className="text-slate-500 text-xs">{t.description}</p>
                <p className="text-violet-400 text-xs mt-3 opacity-0 group-hover:opacity-100 transition-opacity">Use template →</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Workflows List */}
      {workflows.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-6xl mb-4">⚡</p>
          <p className="text-white/60 text-lg">No workflows yet</p>
          <p className="text-slate-500 mt-2">Create your first automation workflow</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {workflows.map(wf => (
            <div key={wf.id} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl p-5 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-white font-semibold">{wf.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[wf.status]}`}>{wf.status}</span>
                    <span className="text-xs text-slate-500">{wf.trigger_type}</span>
                  </div>
                </div>
                <button onClick={() => toggleStatus(wf)} className={`w-10 h-5 rounded-full transition-all relative ${wf.status === 'active' ? 'bg-violet-600' : 'bg-white/10'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all ${wf.status === 'active' ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>

              {wf.description && <p className="text-slate-400 text-sm mb-3">{wf.description}</p>}

              {/* Node Preview */}
              <div className="flex items-center gap-1 mb-4 overflow-x-auto">
                {wf.nodes?.length > 0 ? wf.nodes.map((node, i) => (
                  <div key={i} className="flex items-center gap-1 flex-shrink-0">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${node.color || 'from-slate-600 to-slate-500'} flex items-center justify-center text-xs`}>{node.icon}</div>
                    {i < wf.nodes.length - 1 && <span className="text-slate-600 text-xs">→</span>}
                  </div>
                )) : (
                  <span className="text-slate-600 text-xs">No nodes yet</span>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-slate-500 text-xs">Run {wf.run_count || 0} times</span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setBuilderNodes(wf.nodes || []); setShowBuilder(wf); }} className="text-xs bg-violet-600/20 text-violet-300 hover:bg-violet-600/40 px-3 py-1 rounded-lg transition-all">Edit</button>
                  <button onClick={() => deleteWorkflow(wf.id)} className="text-xs text-slate-600 hover:text-red-400 transition-colors">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">Create Workflow</h2>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Workflow name" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description" rows={2} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 resize-none" />
              <select value={form.trigger_type} onChange={e => setForm({...form, trigger_type: e.target.value})} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500">
                <option value="manual">Manual Trigger</option>
                <option value="scheduled">Scheduled</option>
                <option value="webhook">Webhook</option>
                <option value="event">Event</option>
              </select>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowCreate(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl">Cancel</button>
              <button onClick={createWorkflow} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium">Create & Open Builder</button>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Builder */}
      {showBuilder && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex flex-col z-50">
          <div className="flex items-center gap-4 p-4 border-b border-white/10 bg-[#0d1117]">
            <h2 className="text-white font-bold">{showBuilder.name}</h2>
            <span className="text-slate-500 text-sm">Workflow Builder</span>
            <div className="ml-auto flex gap-3">
              <button onClick={() => setShowBuilder(null)} className="text-slate-400 hover:text-white px-4 py-2 bg-white/5 rounded-xl text-sm">Close</button>
              <button onClick={saveWorkflow} className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-sm font-medium">Save Workflow</button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Node Palette */}
            <div className="w-56 border-r border-white/10 p-4 space-y-2 overflow-y-auto bg-black/30">
              <p className="text-slate-400 text-xs uppercase tracking-wider mb-3">Node Types</p>
              {NODE_TYPES.map(nt => (
                <button key={nt.type} onClick={() => addNode(nt.type)} className="w-full flex items-center gap-2 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition-all text-left">
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${nt.color} flex items-center justify-center text-sm`}>{nt.icon}</div>
                  <span className="text-white/80 text-sm">{nt.label}</span>
                </button>
              ))}
            </div>

            {/* Canvas */}
            <div className="flex-1 relative overflow-hidden" style={{ background: "radial-gradient(circle at 50% 50%, rgba(124,58,237,0.03) 0%, transparent 70%)" }}>
              {/* Grid */}
              <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "30px 30px" }} />

              {builderNodes.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-slate-600 text-lg mb-2">Add nodes from the left panel</p>
                    <p className="text-slate-700 text-sm">Click any node type to add it to your workflow</p>
                  </div>
                </div>
              ) : (
                <div className="p-8 flex flex-wrap gap-4 items-start">
                  {builderNodes.map((node, i) => (
                    <div key={node.id} className="flex items-center gap-2">
                      <div className={`relative bg-gradient-to-br ${node.color} rounded-2xl p-3 shadow-xl cursor-pointer hover:scale-105 transition-all`} style={{ minWidth: "100px" }}>
                        <div className="text-center">
                          <div className="text-2xl mb-1">{node.icon}</div>
                          <div className="text-white text-xs font-medium">{node.label}</div>
                        </div>
                        <button onClick={() => setBuilderNodes(prev => prev.filter(n => n.id !== node.id))} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center hover:bg-red-400 transition-colors">✕</button>
                      </div>
                      {i < builderNodes.length - 1 && (
                        <div className="flex items-center">
                          <div className="h-px w-8 bg-white/20" />
                          <div className="text-white/40 text-xs">→</div>
                          <div className="h-px w-8 bg-white/20" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
