import { useState, useEffect } from "react";
import { Note } from "@/api/entities";
import { InvokeLLM } from "@/integrations/Core";

const NOTE_COLORS = [
  { bg: "bg-violet-500/10 border-violet-500/20", dot: "bg-violet-400", hex: "#7c3aed" },
  { bg: "bg-blue-500/10 border-blue-500/20", dot: "bg-blue-400", hex: "#2563eb" },
  { bg: "bg-emerald-500/10 border-emerald-500/20", dot: "bg-emerald-400", hex: "#059669" },
  { bg: "bg-amber-500/10 border-amber-500/20", dot: "bg-amber-400", hex: "#d97706" },
  { bg: "bg-pink-500/10 border-pink-500/20", dot: "bg-pink-400", hex: "#db2777" },
  { bg: "bg-cyan-500/10 border-cyan-500/20", dot: "bg-cyan-400", hex: "#0891b2" },
];

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", color: "#7c3aed", tags: "" });
  const [search, setSearch] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => { loadNotes(); }, []);

  const loadNotes = async () => {
    const data = await Note.list();
    setNotes(data.reverse());
  };

  const saveNote = async () => {
    const noteData = { ...form, tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [], pinned: false };
    if (editing) {
      await Note.update(editing.id, noteData);
    } else {
      await Note.create(noteData);
    }
    setEditing(null);
    setCreating(false);
    setForm({ title: "", content: "", color: "#7c3aed", tags: "" });
    loadNotes();
  };

  const deleteNote = async (id) => {
    await Note.delete(id);
    loadNotes();
  };

  const togglePin = async (note) => {
    await Note.update(note.id, { pinned: !note.pinned });
    loadNotes();
  };

  const aiSummarize = async (note) => {
    setAiLoading(note.id);
    try {
      const summary = await InvokeLLM({ prompt: `Summarize this note in 1-2 sentences: "${note.content}"`, system_prompt: "Be concise and capture the key points." });
      await Note.update(note.id, { ai_summary: summary });
      loadNotes();
    } catch (e) { console.error(e); }
    setAiLoading(null);
  };

  const openEdit = (note) => {
    setForm({ title: note.title || "", content: note.content || "", color: note.color || "#7c3aed", tags: note.tags?.join(", ") || "" });
    setEditing(note);
    setCreating(true);
  };

  const filtered = notes.filter(n =>
    !search || n.title?.toLowerCase().includes(search.toLowerCase()) || n.content?.toLowerCase().includes(search.toLowerCase())
  );
  const pinned = filtered.filter(n => n.pinned);
  const regular = filtered.filter(n => !n.pinned);

  const colorIndex = (hex) => NOTE_COLORS.findIndex(c => c.hex === hex) || 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>📝</span> Notes</h1>
          <p className="text-slate-400 mt-1">Capture ideas, thoughts, and insights — AI-powered</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ title: "", content: "", color: "#7c3aed", tags: "" }); setCreating(true); }} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all">
          <span>+</span> New Note
        </button>
      </div>

      <div className="relative mb-6">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes..." className="w-full bg-white/5 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
      </div>

      {pinned.length > 0 && (
        <div className="mb-6">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-3 flex items-center gap-1"><span>📌</span> Pinned</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {pinned.map(note => (
              <NoteCard key={note.id} note={note} onEdit={openEdit} onDelete={deleteNote} onPin={togglePin} onAI={aiSummarize} aiLoading={aiLoading} colorIndex={colorIndex} colors={NOTE_COLORS} />
            ))}
          </div>
        </div>
      )}

      {regular.length === 0 && pinned.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">📝</p>
          <p className="text-white/60 text-lg">No notes yet</p>
          <p className="text-slate-500 mt-2">Create your first note to capture ideas</p>
          <button onClick={() => setCreating(true)} className="mt-6 bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl">Write First Note</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {regular.map(note => (
            <NoteCard key={note.id} note={note} onEdit={openEdit} onDelete={deleteNote} onPin={togglePin} onAI={aiSummarize} aiLoading={aiLoading} colorIndex={colorIndex} colors={NOTE_COLORS} />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {creating && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">{editing ? "Edit Note" : "New Note"}</h2>
            <div className="space-y-3">
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Title" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 text-lg font-medium" />
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="Write your thoughts..." rows={6} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-violet-500 placeholder-slate-500 resize-none" />
              <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Tags (comma separated)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-xs">Color:</span>
                {NOTE_COLORS.map(c => (
                  <button key={c.hex} onClick={() => setForm({...form, color: c.hex})} className={`w-6 h-6 rounded-full ${c.dot} transition-all ${form.color === c.hex ? 'ring-2 ring-white scale-125' : ''}`} />
                ))}
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setCreating(false); setEditing(null); }} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveNote} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium">Save Note</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NoteCard({ note, onEdit, onDelete, onPin, onAI, aiLoading, colorIndex, colors }) {
  const ci = colorIndex(note.color) >= 0 ? colorIndex(note.color) : 0;
  const c = colors[ci] || colors[0];
  return (
    <div className={`border rounded-2xl p-4 transition-all group cursor-pointer hover:scale-[1.02] ${c.bg}`} onClick={() => onEdit(note)}>
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-white font-medium text-sm line-clamp-1">{note.title || "Untitled"}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
          <button onClick={() => onPin(note)} className={`text-xs p-1 rounded hover:bg-white/10 ${note.pinned ? 'text-amber-400' : 'text-slate-500'}`}>📌</button>
          <button onClick={() => onDelete(note.id)} className="text-xs p-1 rounded hover:bg-white/10 text-slate-500 hover:text-red-400">✕</button>
        </div>
      </div>
      <p className="text-slate-400 text-xs line-clamp-4 mb-3">{note.content}</p>
      {note.ai_summary && (
        <div className="bg-black/20 rounded-lg p-2 mb-2">
          <p className="text-xs text-violet-300">🤖 {note.ai_summary}</p>
        </div>
      )}
      {note.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {note.tags.map(t => <span key={t} className="text-xs bg-white/10 text-slate-400 px-1.5 py-0.5 rounded-full">{t}</span>)}
        </div>
      )}
      <button onClick={(e) => { e.stopPropagation(); onAI(note); }} disabled={aiLoading === note.id} className="text-xs text-violet-400 hover:text-violet-300 transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-1">
        {aiLoading === note.id ? "✨ Summarizing..." : "✨ AI Summary"}
      </button>
    </div>
  );
}
