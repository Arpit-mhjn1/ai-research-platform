"use client";

import React, { useState, useEffect } from "react";
import { Languages, Sparkles, Loader2, Copy, Check, Download, BookOpen, ShieldCheck } from "lucide-react";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { translationsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { TranslationRecord } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { formatDate, copyToClipboard } from "@/lib/utils";

const languagesList = [
  { code: "es", name: "Spanish (Español)" },
  { code: "fr", name: "French (Français)" },
  { code: "de", name: "German (Deutsch)" },
  { code: "zh", name: "Mandarin Chinese (中文)" },
  { code: "ja", name: "Japanese (日本語)" },
  { code: "hi", name: "Hindi (हिन्दी)" },
  { code: "ar", name: "Arabic (العربية)" },
  { code: "pt", name: "Portuguese (Português)" },
  { code: "ru", name: "Russian (Русский)" },
  { code: "it", name: "Italian (Italiano)" },
];

export default function TranslationPage() {
  const { activeDoc } = useAppStore();
  const { addToast } = useToast();

  const [selectedLang, setSelectedLang] = useState<string>("es");
  const [translations, setTranslations] = useState<TranslationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      if (!activeDoc) {
        setTranslations([]);
        return;
      }
      setLoading(true);
      try {
        const list = await translationsApi.list(activeDoc.id);
        setTranslations(list || []);
      } catch (err) {
        console.error("Failed to load translation records:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [activeDoc]);

  const currentTranslation = translations.find((t) => t.target_language === selectedLang);

  const handleTranslate = async () => {
    if (!activeDoc) {
      addToast("Please select a research paper first.", "error");
      return;
    }

    setTranslating(true);
    try {
      const res = await translationsApi.translate(activeDoc.id, selectedLang);
      setTranslations((prev) => {
        const filtered = prev.filter((t) => t.target_language !== selectedLang);
        return [res, ...filtered];
      });
      addToast(`Document translated into ${languagesList.find((l) => l.code === selectedLang)?.name}.`, "success");
    } catch (err) {
      addToast("Failed to complete translation.", "error");
    } finally {
      setTranslating(false);
    }
  };

  const handleCopy = async () => {
    if (!currentTranslation) return;
    const success = await copyToClipboard(currentTranslation.translated_content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      addToast("Copied translated content to clipboard.", "info");
    } else {
      addToast("Failed to copy to clipboard.", "error");
    }
  };

  const handleDownload = () => {
    if (!currentTranslation || !activeDoc) return;
    const blob = new Blob([currentTranslation.translated_content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeDoc.title}_translated_${selectedLang}.txt`;
    link.click();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Languages className="h-6 w-6 text-primary" /> Multi-Lingual Scientific Translator
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Translate academic papers across 10 languages while preserving exact LaTeX equations ($...$) and Markdown tables.
          </p>
        </div>
      </div>

      {!activeDoc ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <BookOpen className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">No research document selected</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Select a paper from the sidebar to generate high-fidelity translations in Spanish, French, Mandarin, and more.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Language Selection */}
          <div className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl border border-white/10 glass-card p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Target Language</p>
              
              <div className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1">
                {languagesList.map((lang) => {
                  const isSelected = selectedLang === lang.code;
                  const exists = translations.some((t) => t.target_language === lang.code);
                  return (
                    <button
                      key={lang.code}
                      onClick={() => setSelectedLang(lang.code)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                        isSelected
                          ? "bg-primary text-white shadow-lg shadow-primary/20"
                          : "text-muted-foreground hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <span>{lang.name}</span>
                      {exists && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isSelected ? "bg-white/20 text-white" : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          Ready
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Strict LaTeX Math Protection</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Table Grid Preservation</span>
                </div>
              </div>

              <button
                onClick={handleTranslate}
                disabled={translating}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-primary/20 transition hover:opacity-90 disabled:opacity-50"
              >
                {translating ? (
                  <>
                    <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block mr-1.5" /> Translating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Translate into {selectedLang.toUpperCase()}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Translated Content View */}
          <div className="lg:col-span-3">
            <div className="rounded-3xl border border-white/15 glass-panel p-6 sm:p-8 min-h-[520px] flex flex-col justify-between shadow-2xl">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      Translated Content: {languagesList.find((l) => l.code === selectedLang)?.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Source document: {activeDoc.title}
                    </p>
                  </div>

                  {currentTranslation && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? "Copied" : "Copy Text"}
                      </button>
                      <button
                        onClick={handleDownload}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        <Download className="h-3.5 w-3.5" /> Download .TXT
                      </button>
                    </div>
                  )}
                </div>

                {loading ? (
                  <HeartbeatLoader size="lg" className="py-20" />
                ) : !currentTranslation ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center max-w-sm mx-auto space-y-3">
                    <Languages className="h-10 w-10 text-muted-foreground/40" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">No {selectedLang.toUpperCase()} translation ready</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Click "Translate" on the left to process this research paper while preserving mathematical equations and table formatting.
                    </p>
                  </div>
                ) : (
                  <div className="prose dark:prose-invert prose-sm max-w-none font-sans leading-relaxed text-slate-700 dark:text-white/90 whitespace-pre-wrap">
                    {currentTranslation.translated_content}
                  </div>
                )}
              </div>

              {currentTranslation && (
                <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Engine: Meta NLLB-200 / Gemini Translation Pipeline</span>
                  <span>Completed at: {formatDate(currentTranslation.created_at)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}