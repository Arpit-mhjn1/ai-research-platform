"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, FileText, ArrowRight, Loader2 } from "lucide-react";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { Modal } from "./Modal";
import { searchApi, documentsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";

interface SearchResultItem {
  chunk_id: string;
  document_id: string;
  document_title: string;
  page_number: number;
  similarity_score: number;
  snippet: string;
}

export function GlobalSearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const router = useRouter();
  const { setActiveDoc, setTargetCitationPage } = useAppStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 3) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchApi.semanticSearch(query, 10);
        setResults(res.results || []);
      } catch (err) {
        console.error("Semantic search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectResult = async (item: SearchResultItem) => {
    try {
      const doc = await documentsApi.get(item.document_id);
      setActiveDoc(doc);
      setTargetCitationPage(item.page_number);
      setIsOpen(false);
      router.push(`/chat?doc=${item.document_id}&page=${item.page_number}`);
    } catch (err) {
      console.error("Could not navigate to selected document:", err);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center justify-center md:justify-between w-10 md:w-64 rounded-xl border border-white/15 bg-white/5 md:px-3 py-1.5 text-xs text-muted-foreground transition hover:bg-white/10 hover:border-white/25 focus:outline-none"
      >
        <span className="flex items-center gap-2">
          <Search className="h-4 w-4 md:h-3.5 md:w-3.5 text-primary" />
          <span className="hidden md:inline">Search documents...</span>
        </span>
        <kbd className="hidden md:inline rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-800 dark:text-white/70">Ctrl+K</kbd>
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Global Semantic Document Search" maxWidth="2xl">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask natural questions across all papers (e.g., 'What methodology achieved top accuracy?')"
              className="w-full rounded-xl glass-input pl-11 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              autoFocus
            />
            {loading && <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block mr-1.5" />}
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
            {!loading && query && results.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No semantic matches found for "{query}". Try adjusting keywords or uploading relevant papers.
              </div>
            )}

            {results.map((hit) => (
              <div
                key={hit.chunk_id}
                onClick={() => handleSelectResult(hit)}
                className="group flex flex-col gap-1.5 rounded-xl border border-white/10 bg-white/5 p-3.5 transition hover:border-primary/50 hover:bg-primary/10 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-sky-400">
                    <FileText className="h-3.5 w-3.5" />
                    {hit.document_title}
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.2 text-[10px] text-sky-300">
                      Page {hit.page_number}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400 font-mono">
                    <Sparkles className="h-3 w-3" />
                    {(hit.similarity_score * 100).toFixed(1)}% Match
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-sans italic">
                  "{hit.snippet}"
                </p>
                <div className="flex items-center justify-end text-[11px] font-medium text-primary opacity-0 group-hover:opacity-100 transition">
                  Jump to Page {hit.page_number} inside PDF Viewer <ArrowRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
}