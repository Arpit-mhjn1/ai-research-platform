"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, Sparkles, Loader2, AlertTriangle, CheckCircle2, ShieldAlert, BarChart3 } from "lucide-react";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { aiDetectionsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AIDetectionReportItem } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";

export default function AIDetectionPage() {
  const { activeDoc } = useAppStore();
  const { addToast } = useToast();

  const [report, setReport] = useState<AIDetectionReportItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    async function loadReport() {
      if (!activeDoc) {
        setReport(null);
        return;
      }
      setLoading(true);
      try {
        const data = await aiDetectionsApi.get(activeDoc.id);
        setReport(data);
      } catch (err) {
        setReport(null);
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, [activeDoc]);

  const handleRunDetection = async () => {
    if (!activeDoc) {
      addToast("Please select a research document first.", "error");
      return;
    }
    setAnalyzing(true);
    try {
      const res = await aiDetectionsApi.analyze(activeDoc.id);
      setReport(res);
      addToast("AI linguistic detection completed across all paragraphs.", "success");
    } catch (err) {
      addToast("Failed to run AI detection.", "error");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" /> AI Content Detection & Linguistic Verification Lab
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Analyze scientific predictability (Perplexity) and sentence length variance (Burstiness) to differentiate human writing from LLM synthesis.
          </p>
        </div>
      </div>

      {!activeDoc ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <ShieldCheck className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">No active research document</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Select a paper from the sidebar to calculate exact human vs. AI probability dials and segment flags.
          </p>
        </div>
      ) : loading ? (
        <HeartbeatLoader size="lg" className="py-20" />
      ) : (
        <div className="space-y-6">
          {/* Top Control Header Card */}
          <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
            <div>
              <span className="rounded bg-sky-500/20 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 uppercase tracking-wider border border-sky-500/30">
                Linguistic Verification Target
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-2 leading-snug">{activeDoc.title}</h2>
              <p className="text-xs text-muted-foreground mt-1 font-mono">Model Engine: RoBERTa Base / DeBERTa-v3 Statistical Verifier</p>
            </div>

            {!report && (
              <button
                onClick={handleRunDetection}
                disabled={analyzing}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-90 disabled:opacity-50 shrink-0"
              >
                {analyzing ? (
                  <>
                    <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block mr-1.5" /> Computing Perplexity & Burstiness...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Run AI Content Analysis
                  </>
                )}
              </button>
            )}
          </div>

          {report && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* 3 Metrics Cards (Human vs AI Probability, Perplexity, Burstiness) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Dial Card 1: Probability */}
                <div className="rounded-3xl border border-white/15 glass-card p-6 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <span className="text-xs font-bold uppercase text-muted-foreground">Overall Authorship Assessment</span>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {(report.human_probability * 100).toFixed(1)}%
                      </span>
                      <span className="text-xs font-bold text-emerald-400">Human Probability</span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between text-xs text-muted-foreground">
                      <span>AI Probability:</span>
                      <strong className="text-rose-400">{(report.ai_probability * 100).toFixed(1)}%</strong>
                    </div>
                  </div>

                  {/* Visual Bar */}
                  <div className="mt-6 h-3 w-full rounded-full bg-slate-900 overflow-hidden flex border border-white/10">
                    <div
                      style={{ width: `${report.human_probability * 100}%` }}
                      className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-500"
                    />
                    <div
                      style={{ width: `${report.ai_probability * 100}%` }}
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-500"
                    />
                  </div>
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    {report.ai_probability > 0.6
                      ? "High likelihood of AI-assisted generation or synthetic restructuring."
                      : "Linguistic variance strongly indicative of original human authorship."}
                  </p>
                </div>

                {/* Metric Card 2: Perplexity */}
                <div className="rounded-3xl border border-white/15 glass-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-muted-foreground">Statistical Perplexity</span>
                      <BarChart3 className="h-4 w-4 text-sky-400" />
                    </div>
                    <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3">{report.perplexity.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground mt-1">Vocabulary entropy & predictability score</p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10 text-[11px] text-muted-foreground">
                    <span className="text-sky-400 font-semibold">Benchmark:</span> Human writing typically exhibits Perplexity &gt; 45. AI models cluster below 30.
                  </div>
                </div>

                {/* Metric Card 3: Burstiness */}
                <div className="rounded-3xl border border-white/15 glass-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-muted-foreground">Sentence Burstiness</span>
                      <BarChart3 className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3">{report.burstiness.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground mt-1">Variance in sentence length & cadence</p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10 text-[11px] text-muted-foreground">
                    <span className="text-emerald-400 font-semibold">Benchmark:</span> High variance (&gt;40) signifies natural human rhythm. Uniform lengths suggest LLM output.
                  </div>
                </div>
              </div>

              {/* Segment-Level Analysis Table */}
              <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Segment-Level Sentence Analysis</span>
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    Showing top analyzed sentences ({report.segment_analysis_json?.length || 0})
                  </span>
                </div>

                <div className="space-y-3">
                  {report.segment_analysis_json?.map((seg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl border p-4 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                        seg.flagged
                          ? "border-rose-500/30 bg-rose-950/20"
                          : "border-white/10 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="font-mono text-muted-foreground">#{seg.segment_index}</span>
                          {seg.flagged ? (
                            <span className="flex items-center gap-1 text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 text-[10px]">
                              <ShieldAlert className="h-3 w-3" /> Flagged synthetic sentence
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                              <CheckCircle2 className="h-3 w-3" /> Natural phrasing
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-800 dark:text-white/90 leading-relaxed font-sans italic">"{seg.text}"</p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 text-xs font-mono">
                        <div className="text-right">
                          <p className="text-muted-foreground text-[10px]">AI Score</p>
                          <p className={`font-bold ${seg.ai_score > 0.7 ? "text-rose-500 dark:text-rose-400" : "text-slate-900 dark:text-white"}`}>
                            {(seg.ai_score * 100).toFixed(0)}%
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-muted-foreground text-[10px]">Human Score</p>
                          <p className="font-bold text-emerald-400">{(seg.human_score * 100).toFixed(0)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}