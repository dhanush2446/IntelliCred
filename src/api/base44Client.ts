const mockUser = { id: '1', email: 'test@test.com', full_name: 'Test User', role: 'admin' };

// In-memory stores
const stores: Record<string, any[]> = {
  CreditApplication: [],
  FinancialDocument: [],
  ResearchFinding: [],
  OfficerNote: [],
};

function createEntityStore(name: string) {
  return {
    list: async () => stores[name] || [],
    filter: async (query: any) => {
      return (stores[name] || []).filter(item =>
        Object.entries(query).every(([k, v]) => item[k] === v)
      );
    },
    get: async (id: string) => (stores[name] || []).find(i => i.id === id),
    create: async (data: any) => {
      const record = { ...data, id: crypto.randomUUID(), created_date: new Date().toISOString() };
      stores[name].push(record);
      return record;
    },
    update: async (id: string, data: any) => {
      const idx = stores[name].findIndex(i => i.id === id);
      if (idx !== -1) stores[name][idx] = { ...stores[name][idx], ...data };
      return stores[name][idx];
    },
    delete: async (id: string) => {
      stores[name] = stores[name].filter(i => i.id !== id);
    },
  };
}

export const base44 = {
  auth: {
    me: async () => mockUser,
    isAuthenticated: async () => true,
    logout: () => {},
    updateMe: async (data: any) => ({ ...mockUser, ...data }),
    redirectToLogin: () => {},
  },
  entities: {
    CreditApplication: createEntityStore('CreditApplication'),
    FinancialDocument: createEntityStore('FinancialDocument'),
    ResearchFinding: createEntityStore('ResearchFinding'),
    OfficerNote: createEntityStore('OfficerNote'),
    User: {
      list: async () => [mockUser],
      get: async () => mockUser,
    },
  },
  integrations: {
    Core: {
      InvokeLLM: async ({ prompt }: any) => {
        // Replace with real OpenAI call if needed
        return "AI response placeholder";
      },
      UploadFile: async ({ file }: any) => ({ file_url: URL.createObjectURL(file) }),
    },
  },
};