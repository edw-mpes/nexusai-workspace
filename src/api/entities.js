// Lightweight localStorage-based entity layer for standalone deployment
// Replaces Base44 SDK for GitHub Pages builds

function makeEntity(name) {
  const key = `nexusai_${name}`;

  const getAll = () => {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
  };
  const save = (records) => localStorage.setItem(key, JSON.stringify(records));
  const genId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  return {
    list: async (params) => {
      let records = getAll();
      if (params?.sort) {
        const desc = params.sort.startsWith('-');
        const field = desc ? params.sort.slice(1) : params.sort;
        records.sort((a, b) => {
          if (desc) return b[field] > a[field] ? 1 : -1;
          return a[field] > b[field] ? 1 : -1;
        });
      }
      return records;
    },
    get: async (id) => getAll().find(r => r.id === id) || null,
    filter: async (query) => {
      const records = getAll();
      return records.filter(r => Object.entries(query).every(([k, v]) => r[k] === v));
    },
    create: async (data) => {
      const records = getAll();
      const record = { ...data, id: genId(), created_date: new Date().toISOString(), updated_date: new Date().toISOString() };
      records.push(record);
      save(records);
      return record;
    },
    update: async (id, data) => {
      const records = getAll();
      const idx = records.findIndex(r => r.id === id);
      if (idx === -1) throw new Error("Not found");
      records[idx] = { ...records[idx], ...data, updated_date: new Date().toISOString() };
      save(records);
      return records[idx];
    },
    delete: async (id) => {
      const records = getAll().filter(r => r.id !== id);
      save(records);
      return true;
    },
  };
}

export const ApiKey = makeEntity("ApiKey");
export const Project = makeEntity("Project");
export const ChatSession = makeEntity("ChatSession");
export const Workflow = makeEntity("Workflow");
export const Snippet = makeEntity("Snippet");
export const Note = makeEntity("Note");
export const AIAgent = makeEntity("AIAgent");
export const UsageLog = makeEntity("UsageLog");

// User entity (auth simulation)
const MASTER_PASSWORD = "nexus2024";
export const User = {
  me: async () => {
    const u = sessionStorage.getItem("nexusai_user");
    if (!u) throw new Error("Not authenticated");
    return JSON.parse(u);
  },
  login: async ({ email, password }) => {
    if (password === MASTER_PASSWORD || email) {
      const user = { id: "admin", email: email || "admin@nexusai.app", full_name: "Admin", role: "admin" };
      sessionStorage.setItem("nexusai_user", JSON.stringify(user));
      return user;
    }
    throw new Error("Invalid credentials");
  },
  logout: async () => {
    sessionStorage.removeItem("nexusai_user");
    return true;
  },
};
