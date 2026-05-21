import { useState, useEffect } from "react";
import { Project, Workflow, ChatSession } from "@/api/entities";

const COLORS = ["#7c3aed", "#2563eb", "#0891b2", "#059669", "#d97706", "#dc2626", "#db2777"];
const ICONS = ["📁", "🚀", "🎯", "⚡", "🔬", "🎨", "💡", "🛠️", "📊", "🌐", "🤖", "🎵"];
const STATUS_COLORS = {
  active: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  paused: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  completed: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  archived: "bg-slate-500/20 text-slate-400 border-slate-500/30",
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", status: "active", color: COLORS[0], icon: ICONS[0], tags: "" });
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    const data = await Project.list();
    setProjects(data.reverse());
  };

  const createProject = async () => {
    if (!form.name) return;
    setLoading(true);
    await Project.create({
      ...form,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [],
    });
    setForm({ name: "", description: "", status: "active", color: COLORS[0], icon: ICONS[0], tags: "" });
    setShowAdd(false);
    setLoading(false);
    loadProjects();
  };

  const updateStatus = async (id, status) => {
    await Project.update(id, { status });
    loadProjects();
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    await Project.delete(id);
    loadProjects();
  };

  const filtered = filter === "all" ? projects : projects.filter(p => p.status === filter);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <span>📁</span> Projects
          </h1>
          <p className="text-slate-400 mt-1">Organize your work into focused workspaces</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-violet-500/25">
          <span>+</span> New Project
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {["all", "active", "paused", "completed", "archived"].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-lg text-sm capitalize transition-all ${filter === s ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">📁</p>
          <p className="text-white/60 text-lg">No projects yet</p>
          <p className="text-slate-500 mt-2">Create your first project to organize your work</p>
          <button onClick={() => setShowAdd(true)} className="mt-6 bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl transition-all">Create First Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(project => (
            <div key={project.id} className="group bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden transition-all hover:shadow-xl">
              {/* Color Bar */}
              <div className="h-1.5 w-full" style={{ background: project.color || COLORS[0] }} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: (project.color || COLORS[0]) + "30" }}>
                      {project.icon || "📁"}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">{project.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[project.status]}`}>{project.status}</span>
                    </div>
                  </div>
                </div>

                {project.description && <p className="text-slate-400 text-sm mb-3 line-clamp-2">{project.description}</p>}

                {project.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {project.tags.map(t => (
                      <span key={t} className="text-xs bg-white/5 text-slate-400 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <div className="flex gap-1">
                    {["active", "paused", "completed"].map(s => (
                      <button key={s} onClick={() => updateStatus(project.id, s)} className={`text-xs px-2 py-1 rounded-lg transition-all ${project.status === s ? 'bg-violet-600/30 text-violet-300' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => deleteProject(project.id)} className="text-slate-600 hover:text-red-400 text-xs transition-colors opacity-0 group-hover:opacity-100">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">Create New Project</h2>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Project name" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description (optional)" rows={2} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 resize-none" />

              <div>
                <label className="text-slate-400 text-xs mb-2 block">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon => (
                    <button key={icon} onClick={() => setForm({...form, icon})} className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${form.icon === icon ? 'bg-violet-600' : 'bg-white/5 hover:bg-white/10'}`}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-xs mb-2 block">Color</label>
                <div className="flex gap-2">
                  {COLORS.map(color => (
                    <button key={color} onClick={() => setForm({...form, color})} className={`w-8 h-8 rounded-full transition-all ${form.color === color ? 'ring-2 ring-white scale-110' : ''}`} style={{ background: color }} />
                  ))}
                </div>
              </div>

              <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Tags (comma separated)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl transition-all">Cancel</button>
              <button onClick={createProject} disabled={loading} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium transition-all">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
