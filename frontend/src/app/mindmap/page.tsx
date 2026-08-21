"use client";

import React, { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { summariesApi, documentsApi } from "@/lib/api";
import { DocumentItem } from "@/lib/types";
import MermaidViewer from "@/components/MermaidViewer";
import { Network } from "lucide-react";

export default function MindMapPage() {
  const { activeDoc, setActiveDoc, mindMapCache, setMindMapCache } = useAppStore();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  
  const [mermaidSyntax, setMermaidSyntax] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  // Restore from cache when active doc changes
  useEffect(() => {
    if (activeDoc && mindMapCache[activeDoc.id]) {
      setMermaidSyntax(mindMapCache[activeDoc.id]);
    } else {
      setMermaidSyntax(null);
    }
  }, [activeDoc, mindMapCache]);

  const fetchDocs = async () => {
    try {
      const res = await documentsApi.list();
      setDocuments(res.items);
      if (!activeDoc && res.items.length > 0) {
        setActiveDoc(res.items[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleGenerate = async () => {
    if (!activeDoc) return;
    setGenerating(true);
    setError(null);
    setMermaidSyntax(null);
    try {
      const res = await summariesApi.generateMindmap(activeDoc.id);
      setMermaidSyntax(res.mermaid_syntax);
      setMindMapCache(activeDoc.id, res.mermaid_syntax);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to generate mind map.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-6.5rem)] max-w-7xl mx-auto gap-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
            <Network className="h-6 w-6 text-primary" /> Automated Mind Map
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visually explore the hierarchical structure and key concepts of your document.
          </p>
        </div>
        
        <div className="flex gap-4">
          <select
            className="px-4 py-2 rounded-lg w-64 text-sm font-medium border border-black/10 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={activeDoc?.id || ""}
            onChange={(e) => {
              const doc = documents.find((d) => d.id === e.target.value);
              if (doc) setActiveDoc(doc);
              setMermaidSyntax(null);
            }}
            disabled={loadingDocs || generating}
          >
            {documents.length === 0 && <option value="">No documents available</option>}
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
          <button
            onClick={handleGenerate}
            disabled={!activeDoc || generating}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2 text-sm font-semibold text-white shadow hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {generating ? "Generating..." : "Generate Mind Map"}
          </button>
        </div>
      </div>

      <div className="w-full min-h-[700px] flex rounded-3xl border border-black/10 dark:border-white/10 glass-panel overflow-hidden relative shadow-sm bg-white dark:bg-slate-950/50">
        {!mermaidSyntax && !generating && !error && (
          <div className="text-center text-muted-foreground w-full flex flex-col items-center justify-center">
            <svg className="w-16 h-16 mb-4 text-muted-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <p className="text-base font-semibold text-slate-800 dark:text-white">Ready to Map</p>
            <p className="text-xs text-muted-foreground mt-2">Select a document and click Generate to build a mind map.</p>
          </div>
        )}

        {generating && (
          <div className="text-primary w-full flex flex-col items-center justify-center animate-pulse">
            <svg className="animate-spin h-12 w-12 mb-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-sm font-medium">Analyzing document concepts...</p>
          </div>
        )}

        {error && (
          <div className="w-full flex items-center justify-center">
            <div className="text-destructive max-w-lg text-center p-6 bg-destructive/10 rounded-xl border border-destructive/20">
              <p className="font-semibold text-lg mb-2">Failed to generate</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {mermaidSyntax && !generating && (
          <MermaidViewer chart={mermaidSyntax} />
        )}
      </div>
      
      {mermaidSyntax && (
        <div className="text-xs font-mono p-4 rounded-xl overflow-auto max-h-48 border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
          <p className="mb-2 font-sans font-semibold text-slate-700 dark:text-slate-300">Raw Mermaid Syntax:</p>
          <pre>{mermaidSyntax}</pre>
        </div>
      )}
    </div>
  );
}
