import { create } from "zustand";
import { User, DocumentItem, ChatSession } from "./types";

interface AppState {
  user: User | null;
  token: string | null;
  activeDoc: DocumentItem | null;
  activeChat: ChatSession | null;
  targetCitationPage: number | null;
  theme: "dark" | "light";
  isMobileSidebarOpen: boolean;
  isSidebarCollapsed: boolean;
  
  // Cached Studio Outputs
  mindMapCache: Record<string, string>;
  infographicCache: Record<string, string>;

  // Actions
  setAuth: (user: User | null, token: string | null) => void;
  logout: () => void;
  setActiveDoc: (doc: DocumentItem | null) => void;
  setActiveChat: (chat: ChatSession | null) => void;
  setTargetCitationPage: (page: number | null) => void;
  toggleTheme: () => void;
  setMobileSidebarOpen: (isOpen: boolean) => void;
  setSidebarCollapsed: (isCollapsed: boolean) => void;
  
  // Cache Actions
  setMindMapCache: (docId: string, syntax: string) => void;
  setInfographicCache: (docId: string, html: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("access_token") : null,
  activeDoc: null,
  activeChat: null,
  targetCitationPage: null,
  theme: typeof window !== "undefined" ? (localStorage.getItem("docly_theme") as "light" | "dark") || "light" : "light",
  isMobileSidebarOpen: false,
  isSidebarCollapsed: false,
  mindMapCache: {},
  infographicCache: {},

  setAuth: (user, token) => {
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("access_token", token);
      } else {
        localStorage.removeItem("access_token");
      }
    }
    set({ user, token });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
    }
    set({ user: null, token: null, activeDoc: null, activeChat: null, mindMapCache: {}, infographicCache: {} });
  },

  setActiveDoc: (doc) => set({ activeDoc: doc, targetCitationPage: 1 }),

  setActiveChat: (chat) => set({ activeChat: chat }),

  setTargetCitationPage: (page) => set({ targetCitationPage: page }),

  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        if (newTheme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
        localStorage.setItem("docly_theme", newTheme);
      }
      return { theme: newTheme };
    }),

  setMobileSidebarOpen: (isOpen) => set({ isMobileSidebarOpen: isOpen }),
  setSidebarCollapsed: (isCollapsed) => set({ isSidebarCollapsed: isCollapsed }),
  
  setMindMapCache: (docId, syntax) => set((state) => ({ mindMapCache: { ...state.mindMapCache, [docId]: syntax } })),
  setInfographicCache: (docId, html) => set((state) => ({ infographicCache: { ...state.infographicCache, [docId]: html } })),
}));
