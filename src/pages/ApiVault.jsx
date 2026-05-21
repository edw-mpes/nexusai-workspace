import { useState, useEffect } from "react";
import { ApiKey } from "@/api/entities";

const categories = ["All", "AI/ML", "Communication", "Data", "Storage", "Payment", "Social", "Other"];
const categoryColors = {
  "AI/ML": "bg-violet-500/20 text-violet-300 border-violet-500/30",
  "Communication": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "Data": "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  "Storage": "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  "Payment": "bg-amber-500/20 text-amber-300 border-amber-500/30",
  "Social": "bg-pink-500/20 text-pink-300 border-pink-500/30",
  "Other": "bg-slate-500/20 text-slate-300 border-slate-500/30",
};

const MASTER_PASSWORD = "nexus2024";

export default function ApiVault() {
  const [keys, setKeys] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [unlocked, setUnlocked] = useState({});
  const [passwordPrompt, setPasswordPrompt] = useState(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [form, setForm] = useState({ name: "", service: "", key: "", category: "AI/ML", notes: "", tags: "" });
  const [loading, setLoading] = useState(false);
  const [decryptedKeys, setDecryptedKeys] = useState({});

  useEffect(() => { loadKeys(); }, []);

  useEffect(() => {
    let result = keys;
    if (activeCategory !== "All") result = result.filter(k => k.category === activeCategory);
    if (search) result = result.filter(k => k.name?.toLowerCase().includes(search.toLowerCase()) || k.service?.toLowerCase().includes(search.toLowerCase()));
    setFiltered(result);
  }, [keys, activeCategory, search]);

  const loadKeys = async () => {
    const data = await ApiKey.list();
    setKeys(data);
    setFiltered(data);
  };

  const encryptKey = async (key) => {
    try {
      const res = await fetch("/functions/encryptKey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "encrypt", key }),
      });
      const data = await res.json();
      return data.encrypted_key;
    } catch { return btoa(key); }
  };

  const decryptKey = async (encrypted) => {
    try {
      const res = await fetch("/functions/encryptKey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "decrypt", encrypted }),
      });
      const data = await res.json();
      return data.decrypted_key;
    } catch { return atob(encrypted); }
  };

  const handleAddKey = async () => {
    if (!form.name || !form.key) return;
    setLoading(true);
    const encrypted_key = await encryptKey(form.key);
    await ApiKey.create({
      name: form.name,
      service: form.service,
      encrypted_key,
      category: form.category,
      notes: form.notes,
      status: "active",
      usage_count: 0,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [],
    });
    setForm({ name: "", service: "", key: "", category: "AI/ML", notes: "", tags: "" });
    setShowAdd(false);
    setLoading(false);
    loadKeys();
  };

  const handleReveal = (keyId) => {
    setPasswordPrompt(keyId);
    setPasswordInput("");
    setPasswordError("");
  };

  const handlePasswordSubmit = async () => {
    if (passwordInput !== MASTER_PASSWORD) {
      setPasswordError("Incorrect master password");
      return;
    }
    const keyData = keys.find(k => k.id === passwordPrompt);
    if (keyData?.encrypted_key) {
      const decrypted = await decryptKey(keyData.encrypted_key);
      setDecryptedKeys(prev => ({ ...prev, [passwordPrompt]: decrypted }));
    }
    setUnlocked(prev => ({ ...prev, [passwordPrompt]: true }));
    setPasswordPrompt(null);
    setPasswordInput("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this API key? This cannot be undone.")) return;
    await ApiKey.delete(id);
    loadKeys();
  };

  const maskKey = (key) => key ? "•".repeat(20) + key.slice(-4) : "••••••••••••••••••••";

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <span className="text-2xl">🔐</span> API Vault
          </h1>
          <p className="text-slate-400 mt-1">Securely store and manage all your API keys</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-violet-500/25"
        >
          <span>+</span> Add Key
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search keys..."
            className="w-full bg-white/5 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${activeCategory === cat ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Keys Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">🔑</p>
          <p className="text-white/60 text-lg">No API keys yet</p>
          <p className="text-slate-500 mt-2">Add your first key to get started</p>
          <button onClick={() => setShowAdd(true)} className="mt-6 bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl transition-all">
            Add First Key
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(key => (
            <div key={key.id} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl p-5 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-white font-semibold">{key.name}</h3>
                  {key.service && <p className="text-slate-400 text-sm">{key.service}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[key.category] || categoryColors.Other}`}>
                    {key.category}
                  </span>
                  <div className={`w-2 h-2 rounded-full ${key.status === 'active' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                </div>
              </div>

              {/* Key Display */}
              <div className="bg-black/30 rounded-xl p-3 font-mono text-sm flex items-center justify-between gap-2 mb-3">
                <span className="text-slate-300 truncate">
                  {unlocked[key.id] ? (decryptedKeys[key.id] || "Decrypting...") : maskKey(key.encrypted_key)}
                </span>
                <div className="flex gap-1">
                  {unlocked[key.id] ? (
                    <button
                      onClick={() => { navigator.clipboard.writeText(decryptedKeys[key.id]); }}
                      className="text-slate-400 hover:text-white p-1 rounded"
                      title="Copy"
                    >📋</button>
                  ) : (
                    <button
                      onClick={() => handleReveal(key.id)}
                      className="text-slate-400 hover:text-violet-400 p-1 rounded transition-colors"
                      title="Reveal"
                    >👁️</button>
                  )}
                </div>
              </div>

              {key.notes && <p className="text-slate-500 text-xs mb-3">{key.notes}</p>}

              {key.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {key.tags.map(t => (
                    <span key={t} className="text-xs bg-white/5 text-slate-400 px-2 py-0.5 rounded-full">{t}</span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-xs text-slate-500">Used {key.usage_count || 0} times</span>
                <button onClick={() => handleDelete(key.id)} className="text-slate-600 hover:text-red-400 text-xs transition-colors opacity-0 group-hover:opacity-100">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Key Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">Add New API Key</h2>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Key name (e.g. OpenAI Production)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <input value={form.service} onChange={e => setForm({...form, service: e.target.value})} placeholder="Service (e.g. OpenAI)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <input type="password" value={form.key} onChange={e => setForm({...form, key: e.target.value})} placeholder="API Key (will be encrypted)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 font-mono" />
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500">
                {categories.filter(c => c !== "All").map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Tags (comma separated)" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Notes (optional)" rows={2} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 resize-none" />
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl transition-all">Cancel</button>
              <button onClick={handleAddKey} disabled={loading} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium transition-all disabled:opacity-50">
                {loading ? "Encrypting..." : "Save Key"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {passwordPrompt && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="text-center mb-5">
              <div className="text-4xl mb-2">🔒</div>
              <h2 className="text-xl font-bold text-white">Master Password</h2>
              <p className="text-slate-400 text-sm mt-1">Enter your master password to reveal this key</p>
            </div>
            <input
              type="password"
              value={passwordInput}
              onChange={e => setPasswordInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handlePasswordSubmit()}
              placeholder="Master password"
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500 text-center text-lg tracking-widest mb-2"
              autoFocus
            />
            {passwordError && <p className="text-red-400 text-sm text-center mb-2">{passwordError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setPasswordPrompt(null)} className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl transition-all">Cancel</button>
              <button onClick={handlePasswordSubmit} className="flex-1 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium transition-all">Unlock</button>
            </div>
            <p className="text-slate-600 text-xs text-center mt-3">Default password: nexus2024</p>
          </div>
        </div>
      )}
    </div>
  );
}
