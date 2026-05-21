import { useState } from "react";
import { SearchWeb, InvokeLLM } from "@/integrations/Core";

const FREE_API_PLATFORMS = [
  {
    name: "OpenAI",
    description: "GPT-4o, DALL-E, Whisper and more",
    category: "AI/ML",
    free_tier: "$5 credit on signup",
    url: "https://platform.openai.com",
    icon: "🧠",
    difficulty: "Easy",
    color: "from-emerald-600 to-teal-600",
  },
  {
    name: "Groq",
    description: "Ultra-fast LLaMA 3, Mixtral inference",
    category: "AI/ML",
    free_tier: "Free tier with rate limits",
    url: "https://console.groq.com",
    icon: "⚡",
    difficulty: "Easy",
    color: "from-orange-600 to-red-600",
  },
  {
    name: "Mistral AI",
    description: "Mistral-7B and Mixtral models",
    category: "AI/ML",
    free_tier: "Free tier available",
    url: "https://console.mistral.ai",
    icon: "🌪️",
    difficulty: "Easy",
    color: "from-blue-600 to-violet-600",
  },
  {
    name: "Cohere",
    description: "Text generation, embeddings, search",
    category: "AI/ML",
    free_tier: "Free trial + production limits",
    url: "https://dashboard.cohere.com",
    icon: "🎯",
    difficulty: "Easy",
    color: "from-purple-600 to-pink-600",
  },
  {
    name: "Hugging Face",
    description: "1000s of open source models",
    category: "AI/ML",
    free_tier: "Inference API free tier",
    url: "https://huggingface.co/settings/tokens",
    icon: "🤗",
    difficulty: "Medium",
    color: "from-yellow-600 to-orange-600",
  },
  {
    name: "Anthropic Claude",
    description: "Claude 3 Haiku, Sonnet, Opus",
    category: "AI/ML",
    free_tier: "$5 free credit",
    url: "https://console.anthropic.com",
    icon: "🎭",
    difficulty: "Easy",
    color: "from-amber-600 to-yellow-600",
  },
  {
    name: "Google Gemini",
    description: "Gemini Pro and Gemini Flash",
    category: "AI/ML",
    free_tier: "Generous free tier",
    url: "https://aistudio.google.com/app/apikey",
    icon: "💎",
    difficulty: "Easy",
    color: "from-blue-600 to-cyan-600",
  },
  {
    name: "Together AI",
    description: "70B+ open source models",
    category: "AI/ML",
    free_tier: "$5 free credit",
    url: "https://api.together.xyz",
    icon: "🤝",
    difficulty: "Easy",
    color: "from-violet-600 to-blue-600",
  },
  {
    name: "Stability AI",
    description: "Stable Diffusion image generation",
    category: "AI/ML",
    free_tier: "25 free credits on signup",
    url: "https://platform.stability.ai",
    icon: "🎨",
    difficulty: "Easy",
    color: "from-pink-600 to-rose-600",
  },
  {
    name: "NewsAPI",
    description: "Real-time news from 80,000+ sources",
    category: "Data",
    free_tier: "100 requests/day free",
    url: "https://newsapi.org",
    icon: "📰",
    difficulty: "Easy",
    color: "from-slate-600 to-slate-500",
  },
  {
    name: "OpenWeatherMap",
    description: "Weather data for any location",
    category: "Data",
    free_tier: "60 calls/min free",
    url: "https://openweathermap.org/api",
    icon: "🌤️",
    difficulty: "Easy",
    color: "from-sky-600 to-blue-600",
  },
  {
    name: "ExchangeRate API",
    description: "Real-time currency exchange rates",
    category: "Finance",
    free_tier: "1,500 requests/month free",
    url: "https://www.exchangerate-api.com",
    icon: "💱",
    difficulty: "Easy",
    color: "from-emerald-600 to-green-600",
  },
  {
    name: "Alpha Vantage",
    description: "Stock market data & financial APIs",
    category: "Finance",
    free_tier: "25 requests/day free",
    url: "https://www.alphavantage.co/support/#api-key",
    icon: "📈",
    difficulty: "Easy",
    color: "from-green-600 to-emerald-600",
  },
  {
    name: "Serper",
    description: "Google Search API",
    category: "Search",
    free_tier: "2,500 free searches",
    url: "https://serper.dev",
    icon: "🔍",
    difficulty: "Easy",
    color: "from-red-600 to-rose-600",
  },
  {
    name: "ElevenLabs",
    description: "AI voice synthesis, text to speech",
    category: "Audio",
    free_tier: "10,000 chars/month free",
    url: "https://elevenlabs.io",
    icon: "🎙️",
    difficulty: "Easy",
    color: "from-violet-600 to-purple-600",
  },
  {
    name: "Replicate",
    description: "Run open source AI models",
    category: "AI/ML",
    free_tier: "Free tier available",
    url: "https://replicate.com",
    icon: "🔄",
    difficulty: "Medium",
    color: "from-cyan-600 to-blue-600",
  },
  {
    name: "Pexels",
    description: "Free stock photos & videos API",
    category: "Media",
    free_tier: "Completely free",
    url: "https://www.pexels.com/api",
    icon: "📸",
    difficulty: "Easy",
    color: "from-teal-600 to-cyan-600",
  },
  {
    name: "Mapbox",
    description: "Maps, geocoding, navigation",
    category: "Maps",
    free_tier: "50,000 loads/month free",
    url: "https://www.mapbox.com",
    icon: "🗺️",
    difficulty: "Medium",
    color: "from-blue-600 to-indigo-600",
  },
];

const CATEGORIES = ["All", "AI/ML", "Data", "Finance", "Search", "Audio", "Media", "Maps"];

export default function FreeAPIs() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [aiSearchQuery, setAiSearchQuery] = useState("");
  const [aiSearching, setAiSearching] = useState(false);
  const [aiResults, setAiResults] = useState(null);
  const [difficulty, setDifficulty] = useState("All");

  const filtered = FREE_API_PLATFORMS.filter(api => {
    const matchCat = category === "All" || api.category === category;
    const matchSearch = !search || api.name.toLowerCase().includes(search.toLowerCase()) || api.description.toLowerCase().includes(search.toLowerCase());
    const matchDiff = difficulty === "All" || api.difficulty === difficulty;
    return matchCat && matchSearch && matchDiff;
  });

  const searchForMoreAPIs = async () => {
    if (!aiSearchQuery) return;
    setAiSearching(true);
    setAiResults(null);
    try {
      const searchResult = await SearchWeb({ query: `free API key ${aiSearchQuery} developer 2025 free tier` });
      const summary = await InvokeLLM({
        prompt: `Based on these search results, list 5 free APIs for "${aiSearchQuery}". For each include: name, description, free tier details, and signup URL. Search results: ${JSON.stringify(searchResult).slice(0, 3000)}`,
        system_prompt: "You are a helpful developer resource curator. Format your response as a clear, readable list with name, description, free tier, and URL for each API."
      });
      setAiResults(summary);
    } catch (e) { setAiResults("Sorry, couldn't fetch results. Try again!"); }
    setAiSearching(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3"><span>🌐</span> Free API Directory</h1>
        <p className="text-slate-400 mt-1">Discover free API platforms — no automation required, just pick and sign up</p>
      </div>

      {/* AI Search */}
      <div className="bg-gradient-to-r from-violet-900/30 to-blue-900/30 border border-violet-500/20 rounded-2xl p-5 mb-6">
        <h2 className="text-white font-semibold mb-1 flex items-center gap-2">🤖 Search for any API type</h2>
        <p className="text-slate-400 text-sm mb-3">Can't find what you need? Let AI search the web for free APIs in any category</p>
        <div className="flex gap-3">
          <input
            value={aiSearchQuery}
            onChange={e => setAiSearchQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && searchForMoreAPIs()}
            placeholder="e.g. translation API, email verification, SMS..."
            className="flex-1 bg-black/30 border border-white/10 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500"
          />
          <button onClick={searchForMoreAPIs} disabled={aiSearching || !aiSearchQuery} className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-medium transition-all">
            {aiSearching ? "🔍 Searching..." : "Search"}
          </button>
        </div>
        {aiResults && (
          <div className="mt-4 bg-black/30 rounded-xl p-4 text-slate-300 text-sm whitespace-pre-wrap border border-white/5">
            {aiResults}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search APIs..." className="w-full bg-white/5 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-violet-500 placeholder-slate-500" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${category === c ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}>{c}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((api, i) => (
          <div key={i} className="group bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden transition-all hover:shadow-xl hover:scale-[1.01]">
            <div className={`h-1 bg-gradient-to-r ${api.color}`} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${api.color} flex items-center justify-center text-xl shadow-lg`}>{api.icon}</div>
                  <div>
                    <h3 className="text-white font-semibold">{api.name}</h3>
                    <span className="text-xs bg-white/10 text-slate-400 px-2 py-0.5 rounded-full">{api.category}</span>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${api.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{api.difficulty}</span>
              </div>
              <p className="text-slate-400 text-sm mb-3">{api.description}</p>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-emerald-400 text-xs">✓</span>
                <span className="text-emerald-300 text-xs font-medium">{api.free_tier}</span>
              </div>
              <a href={api.url} target="_blank" rel="noopener noreferrer" className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium bg-gradient-to-r ${api.color} text-white hover:opacity-90 transition-opacity`}>
                Get Free API Key →
              </a>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-slate-400">No APIs found for that filter. Try the AI search above!</p>
        </div>
      )}
    </div>
  );
}
