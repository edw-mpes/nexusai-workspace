// Utility helpers for standalone deployment

const PAGE_ROUTES = {
  Dashboard: "/dashboard",
  Chat: "/chat",
  Agents: "/agents",
  Workflows: "/workflows",
  ApiVault: "/vault",
  Projects: "/projects",
  Notes: "/notes",
  Snippets: "/snippets",
  FreeAPIs: "/free-apis",
  Analytics: "/analytics",
  Settings: "/settings",
};

export const createPageUrl = (pageName) => {
  return PAGE_ROUTES[pageName] || `/${pageName.toLowerCase()}`;
};
