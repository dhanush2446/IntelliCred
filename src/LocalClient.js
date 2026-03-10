/**
 * LOCAL CLIENT — Drop-in replacement for base44 SDK
 * Uses localStorage for data. No backend needed.
 * Optional: add FREE Gemini key → https://aistudio.google.com/app/apikey
 */

const GEMINI_API_KEY = ""; // ← paste your free key here

function generateId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function getStore(entityName) {
  const raw = localStorage.getItem(`entity_${entityName}`);
  return raw ? JSON.parse(raw) : [];
}

function setStore(entityName, records) {
  localStorage.setItem(`entity_${entityName}`, JSON.stringify(records));
}

function createEntitySDK(entityName) {
  return {
    list(sortKey = "-created_date", limit = 100) {
      let records = getStore(entityName);
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = desc ? sortKey.slice(1) : sortKey;
        records.sort((a, b) => desc ? (b[key] > a[key] ? 1 : -1) : (a[key] > b[key] ? 1 : -1));
      }
      return Promise.resolve(records.slice(0, limit));
    },
    filter(query = {}, sortKey = "-created_date", limit = 100) {
      let records = getStore(entityName).filter(r =>
        Object.entries(query).every(([k, v]) => r[k] === v)
      );
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = desc ? sortKey.slice(1) : sortKey;
        records.sort((a, b) => desc ? (b[key] > a[key] ? 1 : -1) : (a[key] > b[key] ? 1 : -1));
      }
      return Promise.resolve(records.slice(0, limit));
    },
    create(data) {
      const records = getStore(entityName);
      const record = { id: generateId(), created_date: new Date().toISOString(), updated_date: new Date().toISOString(), created_by: "local@user.com", ...data };
      records.push(record);
      setStore(entityName, records);
      return Promise.resolve(record);
    },
    bulkCreate(dataArray) {
      const sdk = createEntitySDK(entityName);
      return Promise.all(dataArray.map(d => sdk.create(d)));
    },
    update(id, data) {
      const records = getStore(entityName);
      const idx = records.findIndex(r => r.id === id);
      if (idx === -1) return Promise.reject("Record not found");
      records[idx] = { ...records[idx], ...data, updated_date: new Date().toISOString() };
      setStore(entityName, records);
      return Promise.resolve(records[idx]);
    },
    delete(id) {
      setStore(entityName, getStore(entityName).filter(r => r.id !== id));
      return Promise.resolve({ success: true });
    },
    schema: () => Promise.resolve({}),
    subscribe: () => () => {},
  };
}

async function invokeLLM({ prompt, response_json_schema }) {
  if (GEMINI_API_KEY) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: response_json_schema
            ? `${prompt}\n\nRespond ONLY with valid JSON matching: ${JSON.stringify(response_json_schema)}`
            : prompt }] }],
          generationConfig: response_json_schema ? { responseMimeType: "application/json" } : {},
        }),
      }
    );
    const data = await res.json();
    let text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    // Clean potential markdown code blocks if JSON is expected
    if (response_json_schema) {
      try {
        const cleanText = text.replace(/```json|```/g, "").trim();
        return JSON.parse(cleanText);
      } catch {
        return text;
      }
    }
    return text;
  }
  // Mock fallback (no key)
  if (response_json_schema && prompt.includes("Credit Appraisal")) {
    return { cam_report: "## Mock CAM\nAdd Gemini API key for real AI.", risk_score: 45, recommended_amount: 400, recommended_rate: 12.0, recommendation: "Approve with Conditions", recommendation_reasoning: "Mock — add API key for real analysis.", five_cs_scores: { character: 70, capacity: 60, capital: 65, collateral: 50, conditions: 68 } };
  }
  if (response_json_schema) return { findings: [{ research_type: "News", title: "Mock finding", summary: "Add Gemini API key for real research.", details: "", sentiment: "Neutral", impact_level: "Low", source_url: "" }] };
  return "Add Gemini API key in localClient.js for real AI responses.";
}

export const base44 = {
  entities: new Proxy({}, { get: (_, name) => createEntitySDK(name) }),
  auth: {
    me: () => Promise.resolve({ id: "1", email: "officer@intellicredit.com", full_name: "Credit Officer", role: "admin" }),
    updateMe: (d) => Promise.resolve(d),
    isAuthenticated: () => Promise.resolve(true),
    logout: () => {},
    redirectToLogin: () => {},
  },
  integrations: {
    Core: {
      InvokeLLM: invokeLLM,
      UploadFile: ({ file }) => Promise.resolve({ file_url: URL.createObjectURL(file) }),
      ExtractDataFromUploadedFile: () => Promise.resolve({ status: "success", output: { document_summary: "Mock extraction. Add Gemini API key for real parsing.", key_findings: ["Add API key for real extraction"], risk_flags: [], compliance_notes: [] } }),
      GenerateImage: () => Promise.resolve({ url: "https://picsum.photos/400/300" }),
      SendEmail: () => Promise.resolve({ success: true }),
    },
  },
  analytics: { track: () => {} },
  agents: { 
    createConversation: () => Promise.resolve({ id: generateId(), messages: [] }), 
    listConversations: () => Promise.resolve([]) 
  },
};