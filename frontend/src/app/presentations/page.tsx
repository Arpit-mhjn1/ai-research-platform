"use client";

import React, { useState, useEffect } from "react";
import {
  Presentation,
  Sparkles,
  Loader2,
  Download,
  ChevronLeft,
  ChevronRight,
  Palette,
  FileText,
  Play,
  Quote,
  BarChart3,
  Columns,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
} from "lucide-react";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { presentationsApi, documentsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { PresentationDeck, SlideItem } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

export default function PresentationsPage() {
  const { activeDoc } = useAppStore();
  const { addToast } = useToast();

  const [decks, setDecks] = useState<PresentationDeck[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState("modern_dark");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(true);

  useEffect(() => {
    async function loadDecks() {
      let currentActive = activeDoc;
      if (!currentActive) {
        try {
          const docList = await documentsApi.list();
          if (docList.items && docList.items.length > 0) {
            currentActive = docList.items[0];
            useAppStore.setState({ activeDoc: currentActive });
          }
        } catch (e) {
          console.error(e);
        }
      }
      
      if (!currentActive) {
        setDecks([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const list = await presentationsApi.list(currentActive.id);
        setDecks(list || []);
        if (list?.length > 0) setActiveSlideIndex(0);
      } catch (err) {
        console.error("Failed to load presentation decks:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDecks();
  }, [activeDoc]);

  const activeDeck = decks.length > 0 ? decks[0] : null;
  const currentSlide: SlideItem | null =
    activeDeck && activeDeck.slides_json && activeDeck.slides_json.length > 0
      ? activeDeck.slides_json[activeSlideIndex]
      : null;

  const handleGenerateDeck = async () => {
    if (!activeDoc) {
      addToast("Please select a research paper first.", "error");
      return;
    }

    setGenerating(true);
    try {
      const deck = await presentationsApi.generate(
        activeDoc.id,
        `${activeDoc.title} Executive Briefing`,
        selectedTheme
      );
      setDecks([deck, ...decks]);
      setActiveSlideIndex(0);
      addToast("High-fidelity 10-slide presentation deck generated successfully. Ready for live preview or .PPTX download.", "success");
    } catch (err) {
      addToast("Failed to generate presentation deck.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPptx = async (deck: PresentationDeck) => {
    try {
      const res = await presentationsApi.getDownloadUrl(deck.id);
      window.open(res.download_url, "_blank");
      addToast("Downloading binary PowerPoint file (.pptx)...", "info");
    } catch (err) {
      addToast("Could not generate download link.", "error");
    }
  };

  const renderSlideContent = (slide: SlideItem, theme: string) => {
    const isDark = theme === "modern_dark";
    const textStyle = isDark ? "text-slate-200" : "text-slate-700";
    const boxStyle = isDark ? "bg-slate-800/80 border-slate-700/60" : "bg-slate-100 border-slate-300";

    // 1. Comparison Layout
    if (slide.layout === "comparison" && slide.bullets && slide.bullets.length >= 2) {
      const mid = Math.ceil(slide.bullets.length / 2);
      const leftCol = slide.bullets.slice(0, mid);
      const rightCol = slide.bullets.slice(mid);

      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 flex-1">
          <div className={`p-6 rounded-2xl border ${boxStyle} flex flex-col space-y-4 shadow-lg transition hover:border-sky-500/40`}>
            <div className="flex items-center gap-2 border-b pb-3 border-white/10">
              <Columns className="h-5 w-5 text-sky-400 shrink-0" />
              <h4 className={`text-base font-bold ${isDark ? "text-sky-300" : "text-sky-700"}`}>Primary Domain / Tradition A</h4>
            </div>
            <div className="space-y-3 flex-1">
              {leftCol.map((b, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                  <p className={`text-sm sm:text-base leading-relaxed font-medium ${textStyle}`}>{b}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-6 rounded-2xl border ${boxStyle} flex flex-col space-y-4 shadow-lg transition hover:border-blue-500/40`}>
            <div className="flex items-center gap-2 border-b pb-3 border-white/10">
              <Columns className="h-5 w-5 text-blue-400 shrink-0" />
              <h4 className={`text-base font-bold ${isDark ? "text-blue-300" : "text-blue-700"}`}>Comparative Dimension / Tradition B</h4>
            </div>
            <div className="space-y-3 flex-1">
              {rightCol.map((b, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
                  <p className={`text-sm sm:text-base leading-relaxed font-medium ${textStyle}`}>{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 2. Quote Layout
    if (slide.layout === "quote" && slide.bullets && slide.bullets.length > 0) {
      return (
        <div className="flex flex-col items-center justify-center my-6 flex-1 px-4 sm:px-10">
          <div className={`p-8 sm:p-10 rounded-3xl border ${boxStyle} relative max-w-4xl shadow-xl w-full`}>
            <Quote className="h-10 w-10 text-sky-400 opacity-60 mb-4" />
            <p className={`text-xl sm:text-2xl font-serif italic leading-relaxed font-semibold ${isDark ? "text-white" : "text-slate-900"} mb-6`}>
              "{slide.bullets[0]}"
            </p>
            {slide.bullets.slice(1).map((b, idx) => (
              <p key={idx} className={`text-sm sm:text-base font-semibold ${isDark ? "text-sky-300" : "text-sky-700"} flex items-center gap-2`}>
                <span className="h-1 w-4 bg-sky-400 inline-block rounded" /> {b}
              </p>
            ))}
          </div>
        </div>
      );
    }

    // 3. Chart / Table Layout
    if ((slide.layout === "chart" || slide.chart_data) && slide.chart_data?.categories) {
      const cats = slide.chart_data.categories;
      const series = slide.chart_data.series?.[0]?.data || [];

      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-4 flex-1">
          <div className="lg:col-span-6 space-y-4">
            {slide.bullets?.map((bullet, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1.5 h-2 w-2 rounded-full bg-sky-400 shrink-0 shadow-sm shadow-sky-400" />
                <p className={`text-base leading-relaxed font-medium ${textStyle}`}>{bullet}</p>
              </div>
            ))}
          </div>

          <div className={`lg:col-span-6 p-6 rounded-2xl border ${boxStyle} flex flex-col justify-between shadow-lg`}>
            <div className="flex items-center justify-between border-b pb-3 border-white/10 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4" /> Visual Metrics / Distribution
              </span>
              <span className="text-xs font-mono text-muted-foreground">Comparative Stats</span>
            </div>

            <div className="space-y-4">
              {cats.map((cat: string, idx: number) => {
                const val = series[idx] || 0;
                const maxVal = Math.max(...(series.map((s: any) => Number(s) || 1) as number[]), 1);
                const pct = Math.min(100, Math.round((Number(val) / maxVal) * 100));
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className={isDark ? "text-slate-200" : "text-slate-800"}>{cat}</span>
                      <span className="text-sky-400 font-mono">{val} sites</span>
                    </div>
                    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#5d429f] to-purple-400 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // 4. Default Title & Bullets Layout
    return (
      <div className="flex-1 my-6 space-y-4">
        {slide.bullets?.map((bullet, i) => (
          <div key={i} className="flex items-start gap-3.5 group">
            <div className="mt-2 h-2.5 w-2.5 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 shrink-0 shadow-md shadow-sky-400/40 group-hover:scale-125 transition" />
            <p className={`text-base sm:text-lg leading-relaxed font-medium ${textStyle}`}>
              {bullet}
            </p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Presentation className="h-6 w-6 text-primary" /> AI Presentation Deck Studio
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Convert any research paper into multi-layout structured slides (Comparison, Quote, Chart, & Executive Briefings) and export to binary PowerPoint (.pptx).
          </p>
        </div>

        {activeDoc && (
          <div className="flex flex-wrap items-center justify-end gap-3 shrink-0">
            {/* Theme Selector */}
            <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 p-1">
              <button
                onClick={() => setSelectedTheme("modern_dark")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedTheme === "modern_dark" ? "bg-primary text-white shadow" : "text-muted-foreground hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Modern Dark
              </button>
              <button
                onClick={() => setSelectedTheme("corporate_light")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedTheme === "corporate_light" ? "bg-transparent border border-primary text-primary dark:text-white shadow-sm" : "text-muted-foreground hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Corporate Light
              </button>
            </div>

            <button
              onClick={handleGenerateDeck}
              disabled={generating}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#300039] via-[#5d429f] to-purple-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#5d429f]/30 transition hover:opacity-90 disabled:opacity-50 shrink-0"
            >
              {generating ? (
                <>
                  <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block mr-1.5" /> Synthesizing Deep Slides...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Synthesize Slide Deck
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {activeDeck && activeDeck.slides_json && activeDeck.slides_json.length <= 4 && (
        <div className="rounded-2xl bg-sky-500/10 border border-sky-500/30 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RefreshCw className="h-5 w-5 text-sky-400 shrink-0 animate-spin-slow" />
            <p className="text-xs text-sky-200">
              <strong>Tip:</strong> You are viewing an older 4-slide draft. Click <strong>"Synthesize Slide Deck"</strong> above to generate our upgraded 10-slide comprehensive deck with chapter-by-chapter analysis, side-by-side comparison boxes, quote blocks, and speaker notes!
            </p>
          </div>
          <button
            onClick={handleGenerateDeck}
            disabled={generating}
            className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shrink-0 transition shadow-md"
          >
            Upgrade to 10 Slides
          </button>
        </div>
      )}

      {!activeDoc ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <Presentation className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">No research document selected</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Select a paper from the sidebar to automatically compile agenda, methodology, findings, and conclusion slides.
          </p>
        </div>
      ) : loading ? (
        <HeartbeatLoader size="lg" className="py-20" />
      ) : !activeDeck ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-sky-500/20 border border-primary/30">
            <Presentation className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Slide Decks Generated Yet</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
              Click the "Synthesize Slide Deck" button above. Docly AI will analyze "{activeDoc.title}" and build high-impact slides.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Slide Thumbnails List */}
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Slides ({activeDeck.slides_json.length})
              </span>
              <button
                onClick={() => handleDownloadPptx(activeDeck)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30 transition shadow-sm"
              >
                <Download className="h-3 w-3" /> Export .PPTX
              </button>
            </div>

            <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {activeDeck.slides_json.map((slide, idx) => {
                const isSelected = activeSlideIndex === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`group rounded-xl border p-3.5 transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border-primary bg-primary/15 shadow-lg shadow-primary/10"
                        : "border-white/10 glass-card hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className={isSelected ? "text-primary font-mono" : "text-slate-700 dark:text-white/80 font-mono"}>
                        Slide {idx + 1}
                      </span>
                      <span className="text-[10px] text-sky-400 uppercase tracking-wider bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-full font-semibold">
                        {slide.layout}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-white truncate">{slide.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{slide.bullets?.length || 0} Key Takeaways</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Live Interactive Slide Deck Canvas Preview */}
          <div className="lg:col-span-3 flex flex-col justify-between rounded-3xl border border-white/15 glass-panel p-8 min-h-[560px] shadow-2xl relative overflow-hidden">
            {/* Slide Theme Background */}
            <div
              className={`absolute inset-0 z-0 transition-all duration-500 ${
                activeDeck.theme === "modern_dark"
                  ? "bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a]"
                  : "bg-gradient-to-br from-[#ffffff] via-[#f8fafc] to-[#e2e8f0] text-slate-900"
              }`}
            />

            {currentSlide ? (
              <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
                {/* Header */}
                <div>
                  <div className="flex items-center justify-between border-b pb-4 border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-md">
                        {currentSlide.layout.toUpperCase()} LAYOUT
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">
                        {activeDeck.theme === "modern_dark" ? "Dark Theme" : "Light Theme"}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-800 dark:text-white bg-black/5 dark:bg-white/10 px-3 py-1 rounded-full border border-black/10 dark:border-white/15">
                      Slide {activeSlideIndex + 1} of {activeDeck.slides_json.length}
                    </span>
                  </div>
                  <h2
                    className={`text-2xl sm:text-3xl font-extrabold tracking-tight mt-6 ${
                      activeDeck.theme === "modern_dark" ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {currentSlide.title}
                  </h2>
                </div>

                {/* Main Rendered Slide Content */}
                {renderSlideContent(currentSlide, activeDeck.theme)}

                {/* Speaker Notes Drawer */}
                {currentSlide.notes && (
                  <div className={`mt-2 rounded-xl p-3.5 border transition-all ${
                    activeDeck.theme === "modern_dark" ? "bg-slate-900/90 border-slate-700/60 text-slate-300" : "bg-white border-slate-300 text-slate-700 shadow-sm"
                  }`}>
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="flex items-center gap-1.5 text-sky-400 uppercase tracking-wider font-mono">
                        <FileText className="h-3.5 w-3.5" /> Speaker Notes & Presenter Transcript
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed italic opacity-90">
                      "{currentSlide.notes}"
                    </p>
                  </div>
                )}

                {/* Footer Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    disabled={activeSlideIndex <= 0}
                    onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                    className="flex items-center gap-1.5 rounded-xl border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-white transition hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous Slide
                  </button>

                  <span className="text-xs text-muted-foreground truncate max-w-[220px] font-medium">{activeDeck.title}</span>

                  <button
                    disabled={activeSlideIndex >= activeDeck.slides_json.length - 1}
                    onClick={() => setActiveSlideIndex((i) => Math.min(activeDeck.slides_json.length - 1, i + 1))}
                    className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-30 shadow-lg shadow-primary/20"
                  >
                    Next Slide <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}