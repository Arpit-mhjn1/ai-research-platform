import axios from "axios";
import {
  User,
  DocumentItem,
  ChatSession,
  ChatMessageItem,
  SummaryItem,
  CitationItem,
  PresentationDeck,
  AIDetectionReportItem,
  TranslationRecord,
  AnnotationItem,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    if (!process.env.NEXT_PUBLIC_API_URL) {
      config.baseURL = `${window.location.protocol}//${window.location.hostname}:8000/api/v1`;
    }
    const token = localStorage.getItem("access_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authApi = {
  login: async (formData: FormData) => {
    const { data } = await api.post("/auth/login", formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    return data;
  },
  signup: async (payload: { email: string; password: string; full_name?: string }) => {
    const { data } = await api.post("/auth/signup", payload);
    return data;
  },
  getMe: async (): Promise<User> => {
    const { data } = await api.get("/auth/me");
    return data;
  },
};

// Documents Service
export const documentsApi = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  list: async (skip = 0, limit = 20): Promise<{ total: number; items: DocumentItem[] }> => {
    const { data } = await api.get(`/documents/list?skip=${skip}&limit=${limit}`);
    return data;
  },
  get: async (id: string): Promise<DocumentItem> => {
    const { data } = await api.get(`/documents/${id}`);
    return data;
  },
  getDownloadUrl: async (id: string): Promise<{ download_url: string; file_name: string }> => {
    const { data } = await api.get(`/documents/${id}/download`);
    if (data.download_url && data.download_url.startsWith("/")) {
      const baseUrl = (api.defaults.baseURL as string) || "http://localhost:8000/api/v1";
      const origin = baseUrl.replace(/\/api\/v1\/?$/, "");
      data.download_url = `${origin}${data.download_url}`;
    }
    return data;
  },
  delete: async (id: string) => {
    await api.delete(`/documents/${id}`);
  },
};

// Chats Service
export const chatsApi = {
  create: async (title?: string, documentIds: string[] = []): Promise<ChatSession> => {
    const { data } = await api.post("/chats/", { title, document_ids: documentIds });
    return data;
  },
  list: async (): Promise<ChatSession[]> => {
    const { data } = await api.get("/chats/");
    return data;
  },
  getMessages: async (chatId: string): Promise<ChatMessageItem[]> => {
    const { data } = await api.get(`/chats/${chatId}/messages`);
    return data;
  },
  query: async (chatId: string, content: string): Promise<ChatMessageItem> => {
    const { data } = await api.post(`/chats/${chatId}/query`, { content });
    return data;
  },
};

// Summaries Service
export const summariesApi = {
  generate: async (documentId: string, summaryType = "executive", customInstructions?: string): Promise<SummaryItem> => {
    const { data } = await api.post("/summaries/generate", {
      document_id: documentId,
      summary_type: summaryType,
      custom_instructions: customInstructions,
    });
    return data;
  },
  list: async (documentId: string): Promise<SummaryItem[]> => {
    const { data } = await api.get(`/summaries/${documentId}`);
    return data;
  },
  generateMindmap: async (documentId: string) => {
    const res = await api.post(`/summaries/mindmap/${documentId}`);
    return res.data;
  },
  generateInfographic: async (documentId: string) => {
    const res = await api.post(`/summaries/infographic/${documentId}`);
    return res.data;
  },
};

// Citations Service
export const citationsApi = {
  extract: async (documentId: string): Promise<CitationItem> => {
    const { data } = await api.post(`/citations/extract/${documentId}`);
    return data;
  },
  list: async (documentId: string): Promise<CitationItem[]> => {
    const { data } = await api.get(`/citations/${documentId}`);
    return data;
  },
  deriveSources: async (documentId: string): Promise<any> => {
    const { data } = await api.get(`/citations/derive/${documentId}`);
    return data;
  },
  exportBulk: async (documentIds: string[], format = "apa"): Promise<{ format: string; content: string }> => {
    const { data } = await api.post("/citations/export", { document_ids: documentIds, format });
    return data;
  },
};

// Presentations Service
export const presentationsApi = {
  generate: async (documentId: string, title?: string, theme = "modern_dark"): Promise<PresentationDeck> => {
    const { data } = await api.post("/presentations/generate", {
      document_id: documentId,
      title,
      theme,
    });
    return data;
  },
  list: async (documentId: string): Promise<PresentationDeck[]> => {
    const { data } = await api.get(`/presentations/${documentId}`);
    return data;
  },
  getDownloadUrl: async (presentationId: string): Promise<{ download_url: string; title: string }> => {
    const { data } = await api.get(`/presentations/download/${presentationId}`);
    if (data.download_url && data.download_url.startsWith("/")) {
      const baseUrl = (api.defaults.baseURL as string) || "http://localhost:8000/api/v1";
      const origin = baseUrl.replace(/\/api\/v1\/?$/, "");
      data.download_url = `${origin}${data.download_url}`;
    }
    return data;
  },
};

// AI Detections Service
export const aiDetectionsApi = {
  analyze: async (documentId: string): Promise<AIDetectionReportItem> => {
    const { data } = await api.post("/ai-detections/analyze", { document_id: documentId });
    return data;
  },
  get: async (documentId: string): Promise<AIDetectionReportItem> => {
    const { data } = await api.get(`/ai-detections/${documentId}`);
    return data;
  },
};

// Translations Service
export const translationsApi = {
  translate: async (documentId: string, targetLanguage: string): Promise<TranslationRecord> => {
    const { data } = await api.post("/translations/translate", {
      document_id: documentId,
      target_language: targetLanguage,
      preserve_equations: true,
      preserve_tables: true,
    });
    return data;
  },
  list: async (documentId: string): Promise<TranslationRecord[]> => {
    const { data } = await api.get(`/translations/${documentId}`);
    return data;
  },
};

// Comparisons Service
export const comparisonsApi = {
  compare: async (docAId: string, docBId: string) => {
    const { data } = await api.get(`/comparisons/compare?doc_a_id=${docAId}&doc_b_id=${docBId}`);
    return data;
  },
};

// Annotations Service
export const annotationsApi = {
  create: async (documentId: string, pageNumber: number, comment?: string, color = "#FFEB3B") => {
    const { data } = await api.post("/annotations/", {
      document_id: documentId,
      page_number: pageNumber,
      comment,
      color,
      position_json: {},
    });
    return data;
  },
  list: async (documentId: string): Promise<AnnotationItem[]> => {
    const { data } = await api.get(`/annotations/${documentId}`);
    return data;
  },
  delete: async (id: string) => {
    await api.delete(`/annotations/${id}`);
  },
};

// Search Service
export const searchApi = {
  semanticSearch: async (query: string, topK = 10) => {
    const { data } = await api.get(`/search/semantic-search?query=${encodeURIComponent(query)}&top_k=${topK}`);
    return data;
  },
};

// Admin Service
export const adminApi = {
  getMetrics: async () => {
    const { data } = await api.get("/admin/metrics");
    return data;
  },
  getUsers: async () => {
    const { data } = await api.get("/admin/users");
    return data;
  },
};
