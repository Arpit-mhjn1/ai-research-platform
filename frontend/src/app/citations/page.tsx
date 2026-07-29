"use client";

import React, { useState, useEffect } from "react";
import { Quote, Sparkles, Loader2, Copy, Check, ExternalLink, BookOpen, Download } from "lucide-react";
import { citationsApi, documentsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { CitationItem } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";

const citationFormats = [
  { id: "apa", label: "APA 7th Edition" },
  { id: "mla", label: "MLA 9th Edition" },
  { id: "ieee", label: "IEEE Style" },
  { id: "bibtex", label: "BibTeX Export" },
  { id: "ris", label: "RIS Format (EndNote/Zotero)" },
];

export default function CitationsPage() {
  const { activeDoc } = useAppStore();
  const { addToast } = useToast();

  const [modeTab, setModeTab] = useState<"derive" | "export">("derive");
  const [citation, setCitation] = useState<CitationItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("apa");
  const [copied, setCopied] = useState(false);

  // Derived Sources State
  const [derivedAnalysis, setDerivedAnalysis] = useState<any | null>(null);
  const [deriving, setDeriving] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!activeDoc) {
        setCitation(null);
        setDerivedAnalysis(null);
        return;
      }
      setLoading(true);
      try {
        const list = await citationsApi.list(activeDoc.id);
        if (list && list.length > 0) {
          setCitation(list[0]);
        } else {
          setCitation(null);
        }
        // Auto-fetch derived sources if not yet loaded
        try {
          const derived = await citationsApi.deriveSources(activeDoc.id);
          if (derived && derived.derived_sources) {
            setDerivedAnalysis(derived);
          }
        } catch (e) {
          console.warn("Auto derive sources check:", e);
        }
      } catch (err) {
        console.error("Failed to load citations:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [activeDoc]);

  const handleDeriveSources = async () => {
    if (!activeDoc) {
      addToast("Please select a research paper first.", "error");
      return;
    }
    setDeriving(true);
    try {
      const derived = await citationsApi.deriveSources(activeDoc.id);
      setDerivedAnalysis(derived);
      addToast(`Derived ${derived.total_sources_found} external literature & reference sources!`, "success");
    } catch (err) {
      addToast("Failed to derive document sources.", "error");
    } finally {
      setDeriving(false);
    }
  };

  const handleExtract = async () => {
    if (!activeDoc) {
      addToast("Please select a research paper first.", "error");
      return;
    }
    setExtracting(true);
    try {
      const cit = await citationsApi.extract(activeDoc.id);
      setCitation(cit);
      addToast("Exact DOI and bibliographic metadata extracted from CrossRef.", "success");
    } catch (err) {
      addToast("Failed to extract citations.", "error");
    } finally {
      setExtracting(false);
    }
  };

  const getCitationContent = (fmt: string) => {
    if (!citation) return "";
    return (citation as any)[fmt] || citation.apa || "";
  };

  const handleCopy = () => {
    const text = getCitationContent(activeTab);
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast(`Copied ${activeTab.toUpperCase()} citation to clipboard.`, "info");
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Quote className="h-6 w-6 text-primary" /> Document Source Derivation & Citation Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Derive what external books, ancient treatises, and legal acts informed the document, or export self-citation formats.
          </p>
        </div>

        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 shrink-0">
          <button
            onClick={() => setModeTab("derive")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              modeTab === "derive"
                ? "bg-primary text-white shadow-lg shadow-primary/25"
                : "text-muted-foreground hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" /> Derived Sources & References
          </button>
          <button
            onClick={() => setModeTab("export")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              modeTab === "export"
                ? "bg-primary text-white shadow-lg shadow-primary/25"
                : "text-muted-foreground hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Quote className="h-3.5 w-3.5" /> Self-Citation (APA / MLA / BibTeX)
          </button>
        </div>
      </div>

      {!activeDoc ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <BookOpen className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">No active research paper</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Select a document from your sidebar to derive its underlying references and export verified citations.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Card: Document Metadata Summary */}
          <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2">
              <span className="rounded bg-primary/20 px-2.5 py-0.5 text-[10px] font-bold text-primary uppercase tracking-wider border border-primary/30">
                Active Source Document
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">{activeDoc.title}</h2>
              {citation && (
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1 font-mono">
                  <span>Authors: <strong className="text-slate-900 dark:text-white">{citation.authors.join(", ")}</strong></span>
                  <span>Year: <strong className="text-slate-900 dark:text-white">{citation.publication_year || 2026}</strong></span>
                  {citation.doi && (
                    <a
                      href={`https://doi.org/${citation.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-sky-400 hover:underline"
                    >
                      DOI: {citation.doi} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {modeTab === "derive" ? (
                <button
                  onClick={handleDeriveSources}
                  disabled={deriving}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:opacity-90 disabled:opacity-50"
                >
                  {deriving ? (
                    <>
                      <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block" /> Analyzing Document Sources...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Re-Derive Document Sources
                    </>
                  )}
                </button>
              ) : !citation ? (
                <button
                  onClick={handleExtract}
                  disabled={extracting}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-90 disabled:opacity-50"
                >
                  {extracting ? (
                    <>
                      <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block" /> Querying CrossRef API...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Extract Bibliographic Metadata
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {/* Tab 1: Derived Sources Analysis */}
          {modeTab === "derive" && (
            <div className="space-y-6">
              {deriving || loading ? (
                <HeartbeatLoader size="lg" text="Performing deep textual and reference analysis across document chapters..." />
              ) : derivedAnalysis ? (
                <>
                  <div className="rounded-3xl border border-emerald-500/30 bg-emerald-950/20 p-6 sm:p-8 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Analytical Derivation Synthesis
                      </h3>
                      <span className="rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        {derivedAnalysis.total_sources_found} Sources Identified
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-light">
                      {derivedAnalysis.synthesis_summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {derivedAnalysis.derived_sources.map((src: any, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/10 glass-panel p-5 flex flex-col justify-between gap-4 hover:border-white/25 transition shadow-lg"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 uppercase tracking-wide">
                              {src.category}
                            </span>
                            <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                              {src.citation_marker}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{src.source_title}</h4>
                          {src.authors_or_institution && (
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 font-mono">
                              {src.authors_or_institution}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground leading-relaxed pt-1">
                            {src.context_excerpt}
                          </p>
                        </div>

                        {src.url_or_doi && (
                          <div className="pt-2 border-t border-white/5 flex justify-end">
                            <a
                              href={src.url_or_doi}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition"
                            >
                              Open External Source <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
                  <Sparkles className="h-10 w-10 text-emerald-400/60" />
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">No derived source analysis yet</p>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    Click the button above to derive what books, ancient treatises, and archaeological surveys informed this document.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Self-Citation Export Formats */}
          {modeTab === "export" && (
            loading ? (
              <HeartbeatLoader size="lg" text="Generating Citation Formats..." className="py-20" />
            ) : citation ? (
              <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                  {citationFormats.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setActiveTab(f.id)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        activeTab === f.id
                          ? "bg-primary text-white shadow-md shadow-primary/20"
                          : "bg-black/5 dark:bg-white/5 text-muted-foreground hover:bg-black/10 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative rounded-2xl bg-slate-950/90 border border-white/10 p-6 font-mono text-xs text-sky-200 leading-relaxed overflow-x-auto">
                  <button
                    onClick={handleCopy}
                    className="absolute top-4 right-4 flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy Formatted Citation"}
                  </button>
                  <pre className="whitespace-pre-wrap pr-28 pt-2">{getCitationContent(activeTab)}</pre>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                  <span>Compatible with LaTeX, EndNote, Zotero, and Mendeley.</span>
                  <button
                    onClick={handleExtract}
                    className="text-sky-400 hover:underline"
                  >
                    Re-query CrossRef API
                  </button>
                </div>
              </div>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
