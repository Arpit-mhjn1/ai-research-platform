"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { summariesApi, documentsApi } from "@/lib/api";
import { DocumentItem } from "@/lib/types";
import { LayoutTemplate, Download, Code } from "lucide-react";

export default function InfographicPage() {
  const { activeDoc, setActiveDoc, infographicCache, setInfographicCache } = useAppStore();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  // Restore from cache when active doc changes
  useEffect(() => {
    if (activeDoc && infographicCache[activeDoc.id]) {
      setHtmlContent(infographicCache[activeDoc.id]);
    } else {
      setHtmlContent(null);
    }
  }, [activeDoc, infographicCache]);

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
    setHtmlContent(null);
    try {
      const res = await summariesApi.generateInfographic(activeDoc.id);
      setHtmlContent(res.html_content);
      setInfographicCache(activeDoc.id, res.html_content);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to generate infographic.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadHtml = () => {
    if (!htmlContent) return;
    try {
      const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Infographic_${activeDoc?.title?.replace(/\s+/g, '_') || 'Doc'}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download HTML", err);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-6.5rem)] max-w-7xl mx-auto gap-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
            <LayoutTemplate className="h-6 w-6 text-primary" /> Infographic Studio
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate complete interactive Single-Page Application (SPA) infographics from your documents using Groq.
          </p>
        </div>
        
        <div className="flex gap-4">
          <select
            className="px-4 py-2 rounded-lg w-64 text-sm font-medium border border-black/10 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={activeDoc?.id || ""}
            onChange={(e) => {
              const doc = documents.find((d) => d.id === e.target.value);
              if (doc) setActiveDoc(doc);
              setHtmlContent(null);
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
            {generating ? "Generating..." : "Generate SPA Infographic"}
          </button>
        </div>
      </div>

      <div className="w-full min-h-[800px] flex rounded-3xl border border-black/10 dark:border-white/10 glass-panel overflow-hidden relative shadow-sm bg-slate-100 dark:bg-slate-900/50">
        
        {!htmlContent && !generating && !error && (
          <div className="text-center text-muted-foreground w-full flex flex-col items-center justify-center">
            <Code className="w-16 h-16 mb-4 text-muted-foreground/40" />
            <p className="text-base font-semibold text-slate-800 dark:text-white">Ready to Design</p>
            <p className="text-xs text-muted-foreground mt-2">Select a document and click Generate to build a dynamic HTML infographic.</p>
          </div>
        )}

        {generating && (
          <div className="text-primary w-full flex flex-col items-center justify-center animate-pulse">
            <svg className="animate-spin h-12 w-12 mb-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-sm font-medium">Coding SPA with Chart.js and Tailwind...</p>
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

        {htmlContent && !generating && (
          <iframe 
            srcDoc={htmlContent}
            className="w-full h-full min-h-[800px] border-0 bg-white"
            title="Infographic Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        )}
      </div>

      {htmlContent && !generating && (
        <div className="flex justify-center w-full mt-4">
          <button
            onClick={handleDownloadHtml}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-xl shadow-lg hover:bg-slate-800 border border-slate-700 transition-colors"
          >
            <Download className="w-5 h-5" />
            Download Source HTML
          </button>
        </div>
      )}
    </div>
  );
}
