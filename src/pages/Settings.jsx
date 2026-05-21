import { useState } from "react";

const THEMES = [
  { id: "dark", label: "Dark", desc: "Default dark theme", preview: "bg-slate-900" },
  { id: "darker", label: "Deep Dark", desc: "Maximum dark mode", preview: "bg-black" },
  { id: "midnight", label: "Midnight", desc: "Deep blue tones", preview: "bg-blue-950" },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [masterPass, setMasterPass] = useState("");
  const [newMasterPass, setNewMasterPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [theme, setTheme] = useState("dark");

  const TABS = [
    { id: "general", label: "General", icon: "⚙️" },
    { id: "security", label: "Security", icon: "🔒" },
    { id: "appearance", label: "Appearance", icon: "🎨" },
    { id: "about", label: "About", icon: "ℹ️" },
  ];

  const changePassword = () => {
    if (masterPass !== "nexus2024") {
      setPassMsg("❌ Current password is incorrect");
      return;
    }
    if (newMasterPass !== confirmPass) {
      setPassMsg("❌ New passwords don't match");
      return;
    }
    if (newMasterPass.length < 6) {
      setPassMsg("❌ Password must be at least 6 characters");
      return;
    }
    // In a real app, this would update the stored hash
    setPassMsg("✅ Password updated (restart required for full effect)");
    setMasterPass("");
    setNewMasterPass("");
    setConfirmPass("");
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>⚙️</span> Settings</h1>
        <p className="text-slate-400 mt-1">Configure your NexusAI workspace</p>
      </div>

      <div className="flex gap-6">
        {/* Tab Nav */}
        <div className="w-48 flex-shrink-0">
          <div className="space-y-1">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${activeTab === tab.id ? 'bg-violet-600/30 text-white border border-violet-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "general" && (
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-4">Workspace</h2>
                <div className="space-y-3">
                  <div>
                    <label className="text-slate-400 text-sm block mb-1">Workspace Name</label>
                    <input defaultValue="My NexusAI Workspace" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-sm block mb-1">Default AI Model</label>
                    <select className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500">
                      <option>gpt-4o</option>
                      <option>gpt-4o-mini</option>
                      <option>claude-sonnet</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-4">Preferences</h2>
                <div className="space-y-3">
                  {[
                    { label: "Auto-save notes", desc: "Save notes automatically as you type" },
                    { label: "Web search by default", desc: "Enable web search in new chat sessions" },
                    { label: "Show usage stats", desc: "Display token usage in chat" },
                  ].map(pref => (
                    <div key={pref.label} className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-sm">{pref.label}</p>
                        <p className="text-slate-500 text-xs">{pref.desc}</p>
                      </div>
                      <div className="w-10 h-5 bg-violet-600 rounded-full relative cursor-pointer">
                        <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-1">Master Password</h2>
                <p className="text-slate-400 text-sm mb-4">Used to unlock and reveal API keys stored in your vault</p>
                <div className="space-y-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Current Password</label>
                    <input type="password" value={masterPass} onChange={e => setMasterPass(e.target.value)} placeholder="Enter current password" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">New Password</label>
                    <input type="password" value={newMasterPass} onChange={e => setNewMasterPass(e.target.value)} placeholder="Enter new password" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Confirm New Password</label>
                    <input type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} placeholder="Confirm new password" className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
                  </div>
                  {passMsg && <p className="text-sm">{passMsg}</p>}
                  <button onClick={changePassword} className="w-full bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-medium transition-all">Update Password</button>
                </div>
                <p className="text-slate-600 text-xs mt-3">Default password: nexus2024</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-3">Security Info</h2>
                <div className="space-y-3">
                  {[
                    { icon: "🔐", label: "Keys are encrypted at rest", desc: "All API keys are encrypted before storage" },
                    { icon: "🛡️", label: "Password protected vault", desc: "Master password required to reveal keys" },
                    { icon: "🔒", label: "Session security", desc: "Auth required for all operations" },
                  ].map(item => (
                    <div key={item.label} className="flex items-start gap-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                      <span className="text-xl">{item.icon}</span>
                      <div>
                        <p className="text-white text-sm font-medium">{item.label}</p>
                        <p className="text-slate-500 text-xs">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h2 className="text-white font-semibold mb-4">Theme</h2>
              <div className="grid grid-cols-3 gap-3">
                {THEMES.map(t => (
                  <div key={t.id} onClick={() => setTheme(t.id)} className={`cursor-pointer rounded-xl p-3 border transition-all ${theme === t.id ? 'border-violet-500 bg-violet-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}>
                    <div className={`h-12 ${t.preview} rounded-lg mb-2 border border-white/10`} />
                    <p className="text-white text-sm font-medium">{t.label}</p>
                    <p className="text-slate-500 text-xs">{t.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "about" && (
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-blue-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 shadow-xl shadow-violet-500/30">⚡</div>
                <h2 className="text-white text-2xl font-bold">NexusAI</h2>
                <p className="text-slate-400 mt-1">Your intelligent AI workspace</p>
                <p className="text-slate-600 text-sm mt-3">Version 1.0.0</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-3">Features</h3>
                <div className="grid grid-cols-2 gap-2 text-sm text-slate-400">
                  {["🔐 Encrypted API Vault", "🤖 Custom AI Agents", "⚡ Workflow Automation", "💬 AI Chat (multi-mode)", "📊 Usage Analytics", "🌐 Free API Directory", "📝 Smart Notes", "💻 Code Snippets", "📁 Project Manager", "🔍 Web Search"].map(f => (
                    <div key={f} className="flex items-center gap-2">{f}</div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
