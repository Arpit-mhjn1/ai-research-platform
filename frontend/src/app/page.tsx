"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  FileText,
  MessageSquare,
  Quote,
  Presentation,
  GitCompare,
  ShieldCheck,
  Languages,
  Layers,
  CheckCircle2,
  Network,
  LayoutTemplate,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: MessageSquare,
      title: "Split-Screen RAG & Citation Jump",
      desc: "Interactive React-PDF viewer side-by-side with SSE streaming chat. Click any citation pill ([Page 4]) to flip directly to the exact page and highlight the cited evidence.",
      badge: "Flagship Feature",
      href: "/chat",
    },
    {
      icon: Quote,
      title: "Automated Bibliographic & DOI Engine",
      desc: "Instant SciSpacy & CrossRef API metadata verification. Export clean APA, MLA, IEEE, and BibTeX citations across multi-paper datasets.",
      badge: "CrossRef Verified",
      href: "/citations",
    },
    {
      icon: Presentation,
      title: "AI Presentation Deck Studio",
      desc: "Convert dense academic papers into structured, high-impact slide decks. Preview live using our Reveal.js engine or download compiled .PPTX PowerPoint files.",
      badge: "PPTX Export",
      href: "/presentations",
    },
    {
      icon: Network,
      title: "Mind Map Studio",
      desc: "Visually explore the hierarchical structure and key concepts of your documents with automatically synthesized, interactive Mermaid.js diagrams.",
      badge: "NEW",
      href: "/mindmap",
    },
    {
      icon: LayoutTemplate,
      title: "Infographic Studio",
      desc: "Generate complete interactive Single-Page Application (SPA) HTML infographics with dynamic Chart.js visualizations directly from your documents.",
      badge: "NEW",
      href: "/infographic",
    },
    {
      icon: GitCompare,
      title: "Multi-Document Comparative Synthesis",
      desc: "Compare two papers side-by-side. Uncover architectural divergences, shared empirical benchmarks, and contradictory claims in structured matrix tables.",
      badge: "Side-by-Side Lab",
      href: "/comparison",
    },
    {
      icon: ShieldCheck,
      title: "AI Content & Linguistic Verification",
      desc: "Statistical Perplexity and Burstiness dials powered by RoBERTa heuristics to distinguish human academic writing from LLM generation.",
      badge: "Linguistic Lab",
      href: "/ai-detection",
    },
    {
      icon: Languages,
      title: "Equation-Preserving Scientific Translator",
      desc: "Translate technical papers across 10 languages without breaking LaTeX mathematical equations ($...$) or Markdown table grids.",
      badge: "10 Languages",
      href: "/translation",
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 text-center max-w-5xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#5d429f]/40 bg-[#5d429f]/15 px-4 py-1.5 text-xs font-semibold text-[#5d429f] dark:text-white shadow-lg animate-pulse">
          <Sparkles className="h-3.5 w-3.5 text-[#5d429f] dark:text-white" />
          <span>Docly 2.0 • Retrieval-Augmented Document Intelligence</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-foreground leading-tight">
          Transform Scientific Papers into Actionable Intelligence
        </h1>

        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          An enterprise-grade SaaS RAG platform engineered with FastAPI async pipelines, PostgreSQL pgvector, and Next.js 15.
          Ingest multi-page PDFs, chat with exact page citations, generate Reveal.js presentations, and verify authorship.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#300039] via-[#5d429f] to-purple-500 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-[#5d429f]/30 transition hover:scale-[1.02] hover:opacity-95"
          >
            <span>Launch Workspace Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-border glass-panel px-8 py-3.5 text-sm font-semibold text-foreground transition hover:border-[#5d429f]/50 shadow-sm"
          >
            <span>Request Live Demo</span>
          </Link>
        </div>

        {/* Technical Architecture Badges */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground/80 font-mono">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> FastAPI Async Backend</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-sky-400" /> Qdrant 768-dim Vector Search</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-blue-400" /> Next.js 15 & React 19</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-indigo-400" /> PyMuPDF / python-pptx Engine</span>
        </div>
      </section>

      {/* Feature Grid Showcase */}
      <section className="max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Comprehensive 8-Module Architecture</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Every tool required by researchers, legal analysts, and enterprise R&amp;D teams—unified under one glassmorphic interface.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <Link
                key={i}
                href={feat.href}
                className="group relative rounded-3xl border border-white/10 glass-card p-6 sm:p-8 transition hover:border-primary/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-sky-500/20 border border-primary/30 group-hover:scale-110 transition">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 uppercase">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{feat.title}</h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-primary">
                  <span>Explore in Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Footer Banner */}
      <section className="max-w-5xl mx-auto rounded-3xl border border-[#5d429f]/40 bg-gradient-to-br from-[#300039] via-[#2b2249] to-[#5d429f] p-8 sm:p-12 text-center space-y-5 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#5d429f]/30 blur-3xl pointer-events-none" />

        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight relative z-10">
          Ready for Production-Grade Document Intelligence?
        </h3>
        <p className="text-sm sm:text-base text-purple-100/90 font-medium max-w-2xl mx-auto leading-relaxed relative z-10">
          Experience the power of semantic RAG indexing and real-time SSE streaming. Start right now with our local intelligence models or connect your custom endpoints.
        </p>
        <div className="pt-4 relative z-10">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-sm font-extrabold text-[#300039] shadow-xl transition transform hover:-translate-y-0.5 hover:bg-purple-50 hover:shadow-2xl"
          >
            <span>Open Docly Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
