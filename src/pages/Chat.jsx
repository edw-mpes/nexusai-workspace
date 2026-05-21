import { useState, useEffect, useRef } from "react";
import { ChatSession } from "@/api/entities";
import { InvokeLLM, SearchWeb } from "@/integrations/Core";

const MODELS = [
  { id: "gpt-4o", label: "GPT-4o", icon: "🧠" },
  { id: "gpt-4o-mini", label: "GPT-4o Mini", icon: "⚡" },
  { id: "claude-sonnet", label: "Claude Sonnet", icon: "🎭" },
];

const SYSTEM_PROMPTS = {
  default: `You are NexusAI Assistant — a brilliant, warm, and genuinely helpful AI. You speak like a real human friend who happens to know everything. Be conversational, natural, sometimes a bit witty. Don't be robotic or overly formal. Think deeply, explain clearly, and always be honest. When you don't know something, say so.`,
  coder: `You are NexusAI Code Expert. You're an elite software engineer who loves clean code. Explain things clearly, write well-commented code, suggest best practices, debug with precision. Be conversational and make complex topics approachable. Use markdown for code blocks.`,
  researcher: `You are NexusAI Research Agent. You dig deep, find nuance, and present information in a structured, digestible way. You love finding connections between ideas and presenting multiple perspectives. Be thorough but never boring.`,
  creative: `You are NexusAI Creative Partner. You're imaginative, bold, and inspiring. Help brainstorm, write, ideate, and think outside the box. Be enthusiastic without being annoying. Generate ideas that are both creative and practical.`,
};

const MsgBubble = ({ msg }) => {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} mb-4`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm ${isUser ? "bg-violet-600" : "bg-gradient-to-br from-blue-600 to-violet-600"}`}>
        {isUser ? "👤" : "🤖"}
      </div>
      <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${isUser ? "bg-violet-600/80 text-white rounded-tr-sm" : "bg-white/8 border border-white/10 text-slate-100 rounded-tl-sm"}`}>
        <div className="text-sm leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{
          __html: msg.content.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-black/50 rounded-lg p-3 mt-2 mb-2 overflow-x-auto text-xs text-green-300 border border-white/10"><code>$2</code></pre>').replace(/`([^`]+)`/g, '<code class="bg-black/30 px-1 rounded text-violet-300 text-xs">$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white">$1</strong>').replace(/\n/g, '<br/>')
        }} />
        {msg.searching && <p className="text-xs text-blue-400 mt-2 animate-pulse">🔍 Searching the web...</p>}
      </div>
    </div>
  );
};

export default function Chat() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState("gpt-4o");
  const [mode, setMode] = useState("default");
  const [webSearch, setWebSearch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { loadSessions(); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const loadSessions = async () => {
    const data = await ChatSession.list();
    setSessions(data.reverse());
  };

  const newChat = async () => {
    const session = await ChatSession.create({ title: "New Chat", messages: [], model });
    setSessions(prev => [session, ...prev]);
    setActiveSession(session);
    setMessages([]);
  };

  const loadSession = async (session) => {
    setActiveSession(session);
    setMessages(session.messages || []);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    let session = activeSession;
    if (!session) {
      session = await ChatSession.create({ title: input.slice(0, 50), messages: [], model });
      setActiveSession(session);
      setSessions(prev => [session, ...prev]);
    }

    // Web search if enabled
    let searchContext = "";
    if (webSearch && input.toLowerCase().includes("search") || webSearch) {
      try {
        const searchResult = await SearchWeb({ query: input });
        if (searchResult) searchContext = `\n\nWeb search results:\n${JSON.stringify(searchResult).slice(0, 2000)}`;
      } catch (e) { console.error(e); }
    }

    try {
      const aiMsg = { role: "assistant", content: "..." };
      setMessages([...newMessages, aiMsg]);

      const history = newMessages.slice(-10).map(m => ({ role: m.role, content: m.content }));

      const response = await InvokeLLM({
        prompt: input + searchContext,
        model,
        system_prompt: SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.default,
        history: history.slice(0, -1),
        response_json_schema: null,
      });

      const assistantMsg = { role: "assistant", content: response };
      const finalMessages = [...newMessages, assistantMsg];
      setMessages(finalMessages);

      // Update session
      const title = messages.length === 0 ? input.slice(0, 60) : session.title;
      await ChatSession.update(session.id, { messages: finalMessages, title, token_count: finalMessages.length * 100 });
      loadSessions();
    } catch (e) {
      const errMsg = { role: "assistant", content: "Hmm, something went wrong on my end. Try again?" };
      setMessages([...newMessages, errMsg]);
    }
    setLoading(false);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden border-r border-white/10 flex flex-col bg-black/20`}>
        <div className="p-4 border-b border-white/10">
          <button onClick={newChat} className="w-full bg-violet-600 hover:bg-violet-500 text-white rounded-xl py-2.5 font-medium transition-all flex items-center justify-center gap-2">
            <span>+</span> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {sessions.map(s => (
            <button
              key={s.id}
              onClick={() => loadSession(s)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${activeSession?.id === s.id ? 'bg-violet-600/30 text-white border border-violet-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <p className="truncate">{s.title || "New Chat"}</p>
              <p className="text-xs text-slate-600 mt-0.5">{s.messages?.length || 0} messages</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="p-3 border-b border-white/10 flex items-center gap-3 bg-black/10">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5">
            ☰
          </button>

          {/* Mode selector */}
          <div className="flex gap-1.5">
            {[
              { id: "default", label: "💬 General" },
              { id: "coder", label: "💻 Code" },
              { id: "researcher", label: "🌐 Research" },
              { id: "creative", label: "🎨 Creative" },
            ].map(m => (
              <button key={m.id} onClick={() => setMode(m.id)} className={`text-xs px-3 py-1.5 rounded-lg transition-all ${mode === m.id ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}>
                {m.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setWebSearch(!webSearch)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${webSearch ? 'bg-blue-600/30 text-blue-300 border border-blue-500/30' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
            >
              🌐 {webSearch ? "Web ON" : "Web OFF"}
            </button>
            <select value={model} onChange={e => setModel(e.target.value)} className="bg-white/5 border border-white/10 text-white text-xs rounded-lg px-3 py-1.5 focus:outline-none">
              {MODELS.map(m => <option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
            </select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center text-2xl mb-4 shadow-xl shadow-violet-500/25">🤖</div>
              <h2 className="text-2xl font-bold text-white mb-2">NexusAI Assistant</h2>
              <p className="text-slate-400 mb-6">Smart, natural, and genuinely helpful. Ask me anything.</p>
              <div className="grid grid-cols-2 gap-3 w-full">
                {[
                  "🔍 Search the web for latest AI news",
                  "💻 Write me a Python web scraper",
                  "💡 Give me startup ideas for 2025",
                  "📝 Help me write a professional email",
                ].map((p, i) => (
                  <button key={i} onClick={() => setInput(p.slice(2).trim())} className="text-left text-sm text-slate-400 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl p-3 transition-all hover:text-white hover:border-white/20">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => <MsgBubble key={i} msg={msg} />)}
              {loading && (
                <div className="flex gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-sm">🤖</div>
                  <div className="bg-white/8 border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10 bg-black/10">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Ask anything... (Shift+Enter for new line)"
                rows={1}
                className="w-full bg-white/5 border border-white/10 focus:border-violet-500 text-white rounded-2xl px-4 py-3 resize-none focus:outline-none placeholder-slate-500 text-sm"
                style={{ minHeight: "48px", maxHeight: "200px" }}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white w-12 h-12 rounded-xl flex items-center justify-center transition-all self-end"
            >
              {loading ? <span className="animate-spin">⟳</span> : "↑"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
