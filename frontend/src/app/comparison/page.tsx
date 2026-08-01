"use client";

import React, { useState, useEffect } from "react";
import {
  GitCompare,
  Sparkles,
  Loader2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRightLeft,
  Columns,
  BookOpen,
} from "lucide-react";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { documentsApi, comparisonsApi } from "@/lib/api";
import { DocumentItem } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";

export default function ComparisonPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [docAId, setDocAId] = useState<string>("");
  const [docBId, setDocBId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [comparing, setComparing] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);

  const { addToast } = useToast();

  useEffect(() => {
    async function loadDocs() {
      try {
        const res = await documentsApi.list(0, 50);
        const readyDocs = (res.items || []).filter((d) => d.status === "completed");
        setDocuments(readyDocs);
        if (readyDocs.length >= 2) {
          setDocAId(readyDocs[0].id);
          setDocBId(readyDocs[1].id);
        } else if (readyDocs.length === 1) {
          setDocAId(readyDocs[0].id);
        }
      } catch (err) {
        console.error("Failed to load documents for comparison:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDocs();
  }, []);

  const handleCompare = async () => {
    if (!docAId || !docBId) {
      addToast("Please select both Document A and Document B to compare.", "error");
      return;
    }
    if (docAId === docBId) {
      addToast("Please choose two different documents.", "error");
      return;
    }

    setComparing(true);
    try {
      const comp = await comparisonsApi.compare(docAId, docBId);
      setResult(comp);
      addToast("Comparative synthesis generated across both research papers.", "success");
    } catch (err) {
      addToast("Comparison failed to run.", "error");
    } finally {
      setComparing(false);
    }
  };

  const renderMarkdownTable = (mdTableStr: string) => {
    if (!mdTableStr) return null;
    const lines = mdTableStr.split("\n").filter((l) => l.trim().startsWith("|"));
    if (lines.length < 3) return <pre className="whitespace-pre-wrap text-xs font-mono">{mdTableStr}</pre>;

    const headers = lines[0]
      .split("|")
      .map((h) => h.trim())
      .filter(Boolean);
    const rows = lines.slice(2).map((rowLine) =>
      rowLine
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean)
    );

    return (
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/80 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="p-3.5">
                  {h.replace(/\*\*/g, "")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="p-3.5 text-slate-700 dark:text-white/90">
                    {cell.replace(/\`/g, "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <GitCompare className="h-6 w-6 text-primary" /> Side-by-Side Multi-Document Comparative Lab
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compare two research papers side-by-side to uncover architectural differences, common themes, and empirical contradictions.
          </p>
        </div>
      </div>

      {loading ? (
        <HeartbeatLoader size="lg" className="py-20" />
      ) : documents.length < 2 ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <BookOpen className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">At least 2 indexed documents required</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Please upload at least two research papers on the dashboard to enable side-by-side cross-document synthesis.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Document Selector Controls */}
          <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 shadow-xl grid grid-cols-1 md:grid-cols-5 items-center gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold uppercase text-sky-400">Document A (Baseline)</label>
              <select
                value={docAId}
                onChange={(e) => setDocAId(e.target.value)}
                className="w-full rounded-xl glass-input p-3 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {d.title} ({d.page_count}p)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-center">
              <button 
                onClick={() => {
                  const temp = docAId;
                  setDocAId(docBId);
                  setDocBId(temp);
                }}
                title="Swap Documents"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 hover:scale-105 transition-all cursor-pointer"
              >
                <ArrowRightLeft className="h-5 w-5" />
              </button>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold uppercase text-blue-400">Document B (Comparison Target)</label>
              <select
                value={docBId}
                onChange={(e) => setDocBId(e.target.value)}
                className="w-full rounded-xl glass-input p-3 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {d.title} ({d.page_count}p)
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5 pt-3 border-t border-white/10 flex justify-end">
              <button
                onClick={handleCompare}
                disabled={comparing}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-90 disabled:opacity-50"
              >
                {comparing ? (
                  <>
                    <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block mr-1.5" /> Synthesizing Cross-Document Matrix...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Run Side-by-Side Comparison
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Display */}
          {result && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Executive Synthesis Conclusion Box */}
              <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 shadow-2xl space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold text-base border-b border-white/10 pb-3">
                  <Sparkles className="h-5 w-5" /> Executive Comparative Synthesis
                </div>
                <div className="prose dark:prose-invert prose-sm max-w-none font-sans leading-relaxed text-slate-700 dark:text-white/90 whitespace-pre-wrap">
                  {result.conclusion}
                </div>
              </div>

              {/* Comparison Matrix Table */}
              <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 shadow-2xl space-y-4">
                <div className="flex items-center gap-2 text-sky-400 font-bold text-base">
                  <Columns className="h-5 w-5" /> Structured Comparison Matrix
                </div>
                {renderMarkdownTable(result.comparison_table)}
              </div>

              {/* 3-Column Grid for Differences, Shared Themes, and Contradictions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Differences */}
                <div className="rounded-3xl border border-white/10 glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-sky-300 flex items-center gap-2 border-b border-white/10 pb-3">
                    <FileText className="h-4 w-4" /> Key Divergences & Differences
                  </h3>
                  <ul className="space-y-3 text-xs text-slate-700 dark:text-white/90 leading-relaxed">
                    {result.differences?.map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                        <span dangerouslySetInnerHTML={{ __html: item.replace(/\*\*/g, "<strong>").replace(/\*\*/g, "</strong>") }} />
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Common Topics */}
                <div className="rounded-3xl border border-white/10 glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2 border-b border-white/10 pb-3">
                    <CheckCircle2 className="h-4 w-4" /> Shared Methodologies & Themes
                  </h3>
                  <ul className="space-y-3 text-xs text-slate-700 dark:text-white/90 leading-relaxed">
                    {result.common_topics?.map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Contradictions & New Findings */}
                <div className="rounded-3xl border border-white/10 glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2 border-b border-white/10 pb-3">
                    <AlertTriangle className="h-4 w-4" /> Contradictions & New Findings
                  </h3>
                  <div className="space-y-4 text-xs text-slate-700 dark:text-white/90 leading-relaxed">
                    <div>
                      <p className="font-bold text-amber-400 text-[11px] uppercase mb-1">New Findings in Target</p>
                      <ul className="space-y-2">
                        {result.new_findings?.map((item: string, i: number) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                            <span dangerouslySetInnerHTML={{ __html: item.replace(/\*\*/g, "<strong>").replace(/\*\*/g, "</strong>") }} />
                          </li>
                        ))}
                      </ul>
                    </div>
                    {result.contradictions && result.contradictions.length > 0 && (
                      <div className="pt-2 border-t border-white/10">
                        <p className="font-bold text-rose-400 text-[11px] uppercase mb-1">Empirical Contradictions</p>
                        <ul className="space-y-2">
                          {result.contradictions.map((item: string, i: number) => (
                            <li key={i} className="flex items-start gap-2 text-rose-200">
                              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                              <span dangerouslySetInnerHTML={{ __html: item.replace(/\*\*/g, "<strong>").replace(/\*\*/g, "</strong>") }} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}