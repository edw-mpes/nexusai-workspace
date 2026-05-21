import { BrowserRouter as Router, Routes, Route, NavLink, useLocation, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { User } from "@/api/entities";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import ApiVault from "./pages/ApiVault";
import Projects from "./pages/Projects";
import Agents from "./pages/Agents";
import Workflows from "./pages/Workflows";
import Notes from "./pages/Notes";
import Snippets from "./pages/Snippets";
import Analytics from "./pages/Analytics";
import FreeAPIs from "./pages/FreeAPIs";
import Settings from "./pages/Settings";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: "🏠" },
  { path: "/chat", label: "AI Chat", icon: "💬" },
  { path: "/agents", label: "Agents", icon: "🤖" },
  { path: "/workflows", label: "Workflows", icon: "⚡" },
  { path: "/vault", label: "API Vault", icon: "🔐" },
  { path: "/projects", label: "Projects", icon: "📁" },
  { path: "/notes", label: "Notes", icon: "📝" },
  { path: "/snippets", label: "Snippets", icon: "💻" },
  { path: "/free-apis", label: "Free APIs", icon: "🌐" },
  { path: "/analytics", label: "Analytics", icon: "📊" },
];

function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-56'} transition-all duration-300 flex-shrink-0 flex flex-col bg-[#080c18] border-r border-white/5 h-screen sticky top-0`}>
      {/* Logo */}
      <div className={`flex items-center ${collapsed ? 'justify-center px-3' : 'px-4'} py-4 border-b border-white/5`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/30">
          <span className="text-white text-sm font-bold">N</span>
        </div>
        {!collapsed && (
          <span className="ml-2 text-white font-bold text-lg">Nexus<span className="text-violet-400">AI</span></span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`${collapsed ? 'mt-0' : 'ml-auto'} text-slate-600 hover:text-slate-300 transition-colors text-xs p-1 rounded`}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all group relative ${
                isActive
                  ? 'bg-violet-600/25 text-white border border-violet-500/20'
                  : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
              }`
            }
          >
            <span className="text-base flex-shrink-0">{item.icon}</span>
            {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 border border-white/10">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-white/5 space-y-0.5">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all ${
              isActive ? 'bg-violet-600/25 text-white' : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
            }`
          }
        >
          <span className="text-base">⚙️</span>
          {!collapsed && <span className="text-sm font-medium">Settings</span>}
        </NavLink>
        <button
          onClick={() => User.logout().then(() => window.location.href = "/login")}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <span className="text-base">🚪</span>
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
}

function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const isChat = location.pathname === "/chat";

  return (
    <div className="flex h-screen bg-[#060814] text-white overflow-hidden">
      {/* Background ambient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px]" />
      </div>

      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <main className={`flex-1 overflow-y-auto relative ${isChat ? 'overflow-hidden' : ''}`}>
        {children}
      </main>
    </div>
  );
}

function AuthGuard({ children }) {
  const [user, setUser] = useState(undefined);
  const location = useLocation();

  useEffect(() => {
    User.me().then(setUser).catch(() => setUser(null));
  }, []);

  if (user === undefined) {
    return (
      <div className="h-screen bg-[#060814] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center animate-pulse">
            <span className="text-white text-lg font-bold">N</span>
          </div>
          <div className="flex gap-1">
            {[0, 150, 300].map(d => (
              <div key={d} className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user && location.pathname !== "/login") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <AuthGuard>
            <AppLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/agents" element={<Agents />} />
                <Route path="/workflows" element={<Workflows />} />
                <Route path="/vault" element={<ApiVault />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="/snippets" element={<Snippets />} />
                <Route path="/free-apis" element={<FreeAPIs />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </AppLayout>
          </AuthGuard>
        } />
      </Routes>
    </Router>
  );
}
