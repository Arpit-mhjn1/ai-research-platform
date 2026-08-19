"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { summariesApi, documentsApi } from "@/lib/api";
import { DocumentItem } from "@/lib/types";
import { LayoutTemplate, Download, BarChart2, CheckCircle2 } from "lucide-react";
import { toPng } from "html-to-image";

interface InfographicData {
  title: string;
  subtitle: string;
  stats: { label: string; value: string }[];
  points: { title: string; description: string }[];
}

export default function InfographicPage() {
  const { activeDoc, setActiveDoc } = useAppStore();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  
  const [data, setData] = useState<InfographicData | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const infographicRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      const res = await documentsApi.list();
      setDocuments(res.items);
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
    setData(null);
    try {
      const res = await summariesApi.generateInfographic(activeDoc.id);
      setData(res);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to generate infographic.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!infographicRef.current) return;
    try {
      const dataUrl = await toPng(infographicRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = "infographic.png";
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to download image", err);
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
            Automatically extract key stats and takeaways into a beautiful, shareable vertical infographic.
          </p>
        </div>
        
        <div className="flex gap-4">
          <select
            className="px-4 py-2 rounded-lg w-64 text-sm font-medium border border-black/10 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={activeDoc?.id || ""}
            onChange={(e) => {
              const doc = documents.find((d) => d.id === e.target.value);
              if (doc) setActiveDoc(doc);
              setData(null);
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
            {generating ? "Generating..." : "Generate Infographic"}
          </button>
        </div>
      </div>

      <div className="w-full min-h-[800px] flex rounded-3xl border border-black/10 dark:border-white/10 glass-panel overflow-hidden relative shadow-sm bg-slate-100 dark:bg-slate-900/50">
        
        {data && !generating && (
          <button
            onClick={handleDownload}
            className="absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>
        )}

        {!data && !generating && !error && (
          <div className="text-center text-muted-foreground w-full flex flex-col items-center justify-center">
            <LayoutTemplate className="w-16 h-16 mb-4 text-muted-foreground/40" />
            <p className="text-base font-semibold text-slate-800 dark:text-white">Ready to Design</p>
            <p className="text-xs text-muted-foreground mt-2">Select a document and click Generate to build an infographic.</p>
          </div>
        )}

        {generating && (
          <div className="text-primary w-full flex flex-col items-center justify-center animate-pulse">
            <svg className="animate-spin h-12 w-12 mb-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-sm font-medium">Extracting statistics and insights...</p>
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

        {data && !generating && (
          <div className="w-full h-full flex justify-center overflow-auto p-8 bg-slate-200 dark:bg-slate-950">
            {/* The actual infographic DOM node to be captured */}
            <div 
              ref={infographicRef}
              className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
              style={{ minHeight: "800px" }}
            >
              {/* Header */}
              <div className="bg-primary p-12 text-center text-white">
                <h2 className="text-4xl font-bold mb-4 tracking-tight">{data.title}</h2>
                <p className="text-lg opacity-90 font-medium">{data.subtitle}</p>
              </div>
              
              <div className="p-12 flex-1 flex flex-col gap-12">
                {/* Stats Grid */}
                {data.stats && data.stats.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <BarChart2 className="text-primary w-6 h-6" />
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white uppercase tracking-wider">Key Figures</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      {data.stats.map((stat, idx) => (
                        <div key={idx} className="bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                          <p className="text-4xl font-black text-primary mb-2">{stat.value}</p>
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Takeaways */}
                {data.points && data.points.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <CheckCircle2 className="text-primary w-6 h-6" />
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white uppercase tracking-wider">Main Takeaways</h3>
                    </div>
                    <div className="flex flex-col gap-6">
                      {data.points.map((point, idx) => (
                        <div key={idx} className="flex gap-4 items-start">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-bold text-lg">
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{point.title}</h4>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{point.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="bg-slate-100 dark:bg-slate-950 p-6 text-center border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Generated by Docly AI Research</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
