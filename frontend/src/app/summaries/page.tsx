"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  Loader2,
  Copy,
  Check,
  Download,
  BookOpen,
  ListOrdered,
  AlertTriangle,
  Lightbulb,
  Key,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { summariesApi, documentsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { SummaryItem, SummaryType, DocumentItem } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { formatDate, copyToClipboard } from "@/lib/utils";

const summaryTypes: { id: SummaryType; label: string; icon: any; desc: string }[] = [
  { id: "executive", label: "Executive Summary", icon: Sparkles, desc: "High-level overview suitable for stakeholders and executives." },
  { id: "detailed", label: "Detailed Synthesis", icon: BookOpen, desc: "In-depth multi-page synthesis covering all methodology aspects." },
  { id: "bullet", label: "Bullet Points", icon: ListOrdered, desc: "Concise key takeaways organized by section." },
  { id: "chapter_wise", label: "Chapter / Section Wise", icon: FileText, desc: "Structured breakdown following the exact paper sections." },
  { id: "key_findings", label: "Key Empirical Findings", icon: Lightbulb, desc: "Highlighted metrics, quantitative benchmarks, and results." },
  { id: "limitations", label: "Limitations & Constraints", icon: AlertTriangle, desc: "Author-reported bottlenecks, scope constraints, and error sources." },
  { id: "future_work", label: "Future Directions", icon: Sparkles, desc: "Proposed research opportunities and next steps." },
  { id: "keywords", label: "Keywords & Index", icon: Key, desc: "Core taxonomy, technical terms, and domain classification." },
];

export default function SummariesPage() {
  const { activeDoc } = useAppStore();
  const { addToast } = useToast();

  const [selectedType, setSelectedType] = useState<SummaryType>("executive");
  const [customInstructions, setCustomInstructions] = useState("");
  const [summaries, setSummaries] = useState<SummaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadSummaries() {
      if (!activeDoc) {
        setSummaries([]);
        return;
      }
      setLoading(true);
      try {
        const res = await summariesApi.list(activeDoc.id);
        setSummaries(res || []);
      } catch (err) {
        console.error("Failed to fetch summaries:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSummaries();
  }, [activeDoc]);

  const currentSummary = summaries.find((s) => s.summary_type === selectedType);

  const handleGenerate = async () => {
    if (!activeDoc) {
      addToast("Please select an active document first.", "error");
      return;
    }

    setGenerating(true);
    try {
      const newSum = await summariesApi.generate(activeDoc.id, selectedType, customInstructions);
      setSummaries((prev) => {
        const filtered = prev.filter((s) => s.summary_type !== selectedType);
        return [newSum, ...filtered];
      });
      addToast(`${selectedType.toUpperCase()} summary generated successfully.`, "success");
    } catch (err) {
      addToast("Failed to generate summary.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!currentSummary) return;
    const success = await copyToClipboard(currentSummary.content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      addToast("Copied summary markdown to clipboard.", "info");
    } else {
      addToast("Failed to copy to clipboard.", "error");
    }
  };

  const handleDownloadMarkdown = () => {
    if (!currentSummary || !activeDoc) return;
    const blob = new Blob([currentSummary.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeDoc.title}_${selectedType}_summary.md`;
    link.click();
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" /> Multi-Modal Document Summarizer
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate customized academic syntheses, extract key empirical metrics, or distill limitations in seconds.
          </p>
        </div>
      </div>

      {!activeDoc ? (
        <div className="rounded-3xl border border-black/10 dark:border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <FileText className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-slate-800 dark:text-white">No research document selected</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Choose a document from the sidebar or upload a new paper inside the dashboard to unlock 8 summary modes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* LEFT: Mode Selection Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl border border-black/10 dark:border-white/10 glass-card p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Summary Mode</p>
              
              <div className="space-y-1.5">
                {summaryTypes.map((t) => {
                  const Icon = t.icon;
                  const isSelected = selectedType === t.id;
                  const exists = summaries.some((s) => s.summary_type === t.id);
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedType(t.id)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                        isSelected
                          ? "bg-primary text-white shadow-lg shadow-primary/20"
                          : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-left">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{t.label}</span>
                      </div>
                      {exists && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isSelected ? "bg-white/20 text-white" : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          Ready
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Custom instructions box */}
              <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-white/80">Custom Focus Prompt (Optional)</label>
                <textarea
                  rows={2}
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="e.g., 'Emphasize mathematical proofs' or 'Focus on hardware specs'"
                  className="w-full rounded-xl glass-input p-2.5 text-xs text-slate-800 dark:text-white placeholder:text-muted-foreground focus:outline-none resize-none bg-transparent"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-primary/20 transition hover:opacity-90 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat" /> Synthesizing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Generate {summaryTypes.find((t) => t.id === selectedType)?.label}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT: Summary Display Card */}
          <div className="lg:col-span-3">
            <div className="rounded-3xl border border-black/10 dark:border-white/15 glass-panel p-6 sm:p-8 min-h-[500px] flex flex-col justify-between shadow-2xl">
              <div>
                <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      {summaryTypes.find((t) => t.id === selectedType)?.label}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {summaryTypes.find((t) => t.id === selectedType)?.desc}
                    </p>
                  </div>

                  {currentSummary && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 rounded-xl border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-white transition hover:bg-black/10 dark:hover:bg-white/10"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                      <button
                        onClick={handleDownloadMarkdown}
                        className="flex items-center gap-1.5 rounded-xl border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-white transition hover:bg-black/10 dark:hover:bg-white/10"
                      >
                        <Download className="h-3.5 w-3.5" /> Markdown
                      </button>
                    </div>
                  )}
                </div>

                {loading ? (
                  <HeartbeatLoader size="lg" text="Loading summary records..." className="py-24" />
                ) : !currentSummary ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center max-w-sm mx-auto space-y-3">
                    <Sparkles className="h-10 w-10 text-muted-foreground/40" />
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">No {selectedType} summary generated yet</p>
                    <p className="text-xs text-slate-500 dark:text-muted-foreground leading-relaxed">
                      Click the "Generate" button on the left to extract structured insights and citations for this document.
                    </p>
                  </div>
                ) : (
                  <div className="prose dark:prose-invert prose-sm max-w-none font-sans leading-relaxed text-slate-800 dark:text-white/90 whitespace-pre-wrap">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {currentSummary.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {currentSummary && (
                <div className="mt-8 pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Generated for: <strong className="text-slate-800 dark:text-white">{activeDoc.title}</strong></span>
                  <span>Synthesized at: {formatDate(currentSummary.created_at)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
