// Lightweight AI integration layer for standalone deployment

export const InvokeLLM = async ({ prompt, system_prompt, response_json_schema }) => {
  // For standalone build: returns a helpful message since no API key is configured
  // Users can add their own OpenAI key in Settings to enable this
  const apiKey = localStorage.getItem("nexusai_openai_key");
  if (!apiKey) {
    return "⚠️ To enable AI features, go to Settings and add your OpenAI API key.";
  }

  try {
    const messages = [];
    if (system_prompt) messages.push({ role: "system", content: system_prompt });
    messages.push({ role: "user", content: prompt });

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        max_tokens: 1500,
      }),
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const content = data.choices[0].message.content;

    if (response_json_schema) {
      try { return JSON.parse(content); } catch { return content; }
    }
    return content;
  } catch (err) {
    return `Error: ${err.message}`;
  }
};

export const SearchWeb = async ({ query }) => {
  // Requires Serper API key stored in settings
  const apiKey = localStorage.getItem("nexusai_serper_key");
  if (!apiKey) {
    return [{ title: "Web search disabled", snippet: "Add your Serper API key in Settings → API Keys to enable web search.", link: "" }];
  }

  try {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-KEY": apiKey },
      body: JSON.stringify({ q: query, num: 5 }),
    });
    const data = await res.json();
    return data.organic || [];
  } catch (err) {
    return [{ title: "Search error", snippet: err.message, link: "" }];
  }
};

export const UploadFile = async (file) => {
  // For standalone: convert to base64 data URL
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ file_url: reader.result });
    reader.readAsDataURL(file);
  });
};

export const ExtractDataFromUploadedFile = async ({ file_url }) => {
  return { text: "File content extraction not available in standalone mode." };
};
