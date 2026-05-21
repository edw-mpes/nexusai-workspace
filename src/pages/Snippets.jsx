import { useState, useEffect } from "react";
import { Snippet } from "@/api/entities";
import { InvokeLLM } from "@/integrations/Core";

const LANGUAGES = ["JavaScript", "Python", "TypeScript", "Bash", "SQL", "HTML", "CSS", "JSON", "YAML", "Go", "Rust", "Other"];
const LANG_COLORS = {
  JavaScript: "bg-yellow-500/20 text-yellow-300",
  Python: "bg-blue-500/20 text-blue-300",
  TypeScript: "bg-blue-600/20 text-blue-400",
  Bash: "bg-emerald-500/20 text-emerald-300",
  SQL: "bg-orange-500/20 text-orange-300",
  HTML: "bg-red-500/20 text-red-300",
  CSS: "bg-pink-500/20 text-pink-300",
};

export default function Snippets() {
  const [snippets, setSnippets] = useState([]);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", language: "JavaScript", tags: "" });
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("All");
  const [copied, setCopied] = useState(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [showAiGen, setShowAiGen] = useState(false);

  useEffect(() => { loadSnippets(); }, []);

  const loadSnippets = async () => {
    const data = await Snippet.list();
    setSnippets(data.reverse());
  };

  const saveSnippet = async () => {
    const data = { ...form, tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [], ai_generated: false };
    if (editing) await Snippet.update(editing.id, data);
    else await Snippet.create(data);
    setCreating(false);
    setEditing(null);
    setForm({ title: "", content: "", language: "JavaScript", tags: "" });
    loadSnippets();
  };

  const generateWithAI = async () => {
    if (!aiPrompt) return;
    setAiGenerating(true);
    try {
      const code = await InvokeLLM({
        prompt: `Write ${form.language} code for: ${aiPrompt}. Return ONLY the code, no explanation, no markdown.`,
        system_prompt: "You are an expert programmer. Write clean, efficient, well-commented code."
      });
      setForm(prev => ({ ...prev, content: code, title: aiPrompt.slice(0, 50) }));
      setShowAiGen(false);
    } catch (e) { console.error(e); }
    setAiGenerating(false);
  };

  const copy = (id, content) => {
    navigator.clipboard.writeText(content);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const openEdit = (s) => {
    setForm({ title: s.title || "", content: s.content || "", language: s.language || "JavaScript", tags: s.tags?.join(", ") || "" });
    setEditing(s);
    setCreating(true);
  };

  const filtered = snippets.filter(s => {
    const matchSearch = !search || s.title?.toLowerCase().includes(search.toLowerCase()) || s.content?.toLowerCase().includes(search.toLowerCase());
    const matchLang = langFilter === "All" || s.language === langFilter;
    return matchSearch && matchLang;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>💻</span> Code Snippets</h1>
          <p className="text-slate-400 mt-1">Save, organize, and generate code snippets with AI</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAiGen(true)} className="flex items-center gap-2 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 px-4 py-2.5 rounded-xl font-medium transition-all border border-blue-500/30">
            ✨ AI Generate
          </button>
          <button onClick={() => { setEditing(null); setForm({ title: "", content: "", language: "JavaScript", tags: "" }); setCreating(true); }} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium transition-all">
            <span>+</span> New Snippet
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search snippets..." className="w-full bg-white/5 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", ...LANGUAGES.slice(0, 6)].map(lang => (
            <button key={lang} onClick={() => setLangFilter(lang)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${langFilter === lang ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}>{lang}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">💻</p>
          <p className="text-white/60 text-lg">No snippets yet</p>
          <p className="text-slate-500 mt-2">Save code snippets or generate them with AI</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(s => (
            <div key={s.id} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden transition-all group">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${LANG_COLORS[s.language] || 'bg-slate-500/20 text-slate-300'}`}>{s.language}</span>
                  {s.ai_generated && <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">AI</span>}
                  <h3 className="text-white font-medium text-sm">{s.title}</h3>
                </div>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => copy(s.id, s.content)} className={`text-xs px-2 py-1 rounded-lg transition-all ${copied === s.id ? 'bg-emerald-500/30 text-emerald-300' : 'bg-white/5 hover:bg-white/10 text-slate-400'}`}>
                    {copied === s.id ? "✓ Copied" : "📋 Copy"}
                  </button>
                  <button onClick={() => openEdit(s)} className="text-xs px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 transition-all">Edit</button>
                  <button onClick={() => Snippet.delete(s.id).then(loadSnippets)} className="text-xs px-2 py-1 rounded-lg text-slate-600 hover:text-red-400 transition-colors">✕</button>
                </div>
              </div>
              <pre className="text-xs text-green-300 p-4 overflow-x-auto max-h-48 bg-black/30 font-mono leading-relaxed">
                <code>{s.content}</code>
              </pre>
              {s.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 px-4 pb-3">
                  {s.tags.map(t => <span key={t} className="text-xs bg-white/5 text-slate-500 px-2 py-0.5 rounded-full">{t}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {creating && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-2xl shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white">{editing ? "Edit Snippet" : "New Snippet"}</h2>
              <button onClick={() => setShowAiGen(true)} className="text-xs bg-violet-600/20 text-violet-300 hover:bg-violet-600/40 px-3 py-1.5 rounded-lg border border-violet-500/30">✨ Generate with AI</button>
            </div>
            <div className="space-y-3">
              <div className="flex gap-3">
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Snippet title" className="flex-1 bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
                <select value={form.language} onChange={e => setForm({...form, language: e.target.value})} className="bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-violet-500">
                  {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="// Your code here" rows={10} className="w-full bg-black/40 border border-white/10 text-green-300 rounded-xl px-4 py-3 focus:outline-none focus:border-violet-500 font-mono text-sm resize-none" />
              <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Tags (comma separated)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setCreating(false); setEditing(null); }} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveSnippet} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium">Save Snippet</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Generate Modal */}
      {showAiGen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-2">✨ AI Code Generator</h2>
            <p className="text-slate-400 text-sm mb-4">Describe what you want to build and AI will write the code</p>
            <select value={form.language} onChange={e => setForm({...form, language: e.target.value})} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 mb-3">
              {LANGUAGES.map(l => <option key={l}>{l}</option>)}
            </select>
            <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="e.g. A function that fetches weather data from an API and caches it..." rows={4} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setShowAiGen(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl">Cancel</button>
              <button onClick={generateWithAI} disabled={aiGenerating || !aiPrompt} className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl font-medium">
                {aiGenerating ? "✨ Generating..." : "Generate Code"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
