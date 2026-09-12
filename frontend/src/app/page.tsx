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

import { motion } from "framer-motion";

export default function LandingPage() {
  const features = [
    {
      icon: MessageSquare,
      title: "Split-Screen RAG & Citation Jump",
      desc: "Interactive React-PDF viewer side-by-side with SSE streaming chat. Click any citation pill ([Page 4]) to flip directly to the exact page.",
      badge: "Flagship Feature",
      href: "/chat",
      className: "md:col-span-2 md:row-span-2",
    },
    {
      icon: Network,
      title: "Mind Map Studio",
      desc: "Visually explore the hierarchical structure and key concepts of your documents.",
      badge: "NEW",
      href: "/mindmap",
      className: "md:col-span-1 md:row-span-1",
    },
    {
      icon: LayoutTemplate,
      title: "Infographic Studio",
      desc: "Generate interactive Single-Page Application (SPA) HTML infographics.",
      badge: "NEW",
      href: "/infographic",
      className: "md:col-span-1 md:row-span-1",
    },
    {
      icon: Presentation,
      title: "Presentation Deck Studio",
      desc: "Convert dense academic papers into structured, high-impact slide decks.",
      badge: "PPTX Export",
      href: "/presentations",
      className: "md:col-span-2 md:row-span-1",
    },
    {
      icon: GitCompare,
      title: "Multi-Doc Comparative Synthesis",
      desc: "Compare two papers side-by-side. Uncover architectural divergences.",
      badge: "Lab",
      href: "/comparison",
      className: "md:col-span-1 md:row-span-2",
    },
    {
      icon: Quote,
      title: "Bibliographic & DOI Engine",
      desc: "Instant CrossRef API metadata verification. Export clean APA, MLA, IEEE.",
      badge: "CrossRef",
      href: "/citations",
      className: "md:col-span-1 md:row-span-1",
    },
    {
      icon: ShieldCheck,
      title: "Linguistic Verification",
      desc: "Statistical Perplexity and Burstiness dials to distinguish AI writing.",
      badge: "Lab",
      href: "/ai-detection",
      className: "md:col-span-1 md:row-span-1",
    },
    {
      icon: Languages,
      title: "Equation-Preserving Translator",
      desc: "Translate technical papers without breaking LaTeX math equations.",
      badge: "10 Langs",
      href: "/translation",
      className: "md:col-span-2 md:row-span-1",
    },
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <div className="space-y-24 pb-20 overflow-hidden relative">
      {/* Ambient Cohesion-style Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#5d429f]/20 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Hero Section */}
      <section className="relative pt-20 text-center max-w-5xl mx-auto space-y-8 z-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-1.5 text-xs font-semibold text-white shadow-2xl"
        >
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          <span>Docly 2.0 • Retrieval-Augmented Document Intelligence</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          className="text-5xl md:text-7xl font-black tracking-tighter text-white leading-[1.1] drop-shadow-lg"
        >
          Transform Scientific Papers into <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-[#9d72ff]">Actionable Intelligence</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed font-medium"
        >
          An enterprise-grade SaaS RAG platform engineered with FastAPI async pipelines, PostgreSQL pgvector, and Next.js 15.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4 pt-6"
        >
          <Link href="/dashboard">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-black shadow-[0_0_40px_rgba(255,255,255,0.3)] transition"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </motion.div>
          </Link>
          <Link href="/dashboard">
             <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-8 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-white/10"
            >
              <span>Request Live Demo</span>
            </motion.div>
          </Link>
        </motion.div>
      </section>

      {/* Feature Grid Showcase (Cohesion Bento Grid) */}
      <section className="max-w-6xl mx-auto space-y-12 px-4 z-10 relative">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto space-y-3"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Comprehensive Architecture</h2>
          <p className="text-sm text-white/50">
            Unified under one premium glassmorphic interface.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[240px]"
        >
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={i} variants={itemVariants} className={feat.className}>
                <Link href={feat.href} className="group relative rounded-[2rem] border border-white/5 bg-[#ffffff03] hover:bg-[#ffffff08] backdrop-blur-2xl p-8 transition duration-500 flex flex-col h-full justify-between overflow-hidden shadow-2xl">
                  {/* Subtle inner spotlight hover effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition duration-500 shadow-inner">
                        <Icon className="h-5 w-5 text-white/80" />
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold text-white/70 uppercase tracking-wider backdrop-blur-md">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-white tracking-tight">{feat.title}</h3>
                    <p className="mt-3 text-sm text-white/50 leading-relaxed font-medium">{feat.desc}</p>
                  </div>

                  <div className="mt-6 pt-4 flex items-center gap-2 text-xs font-bold text-white/70 relative z-10">
                    <span>Explore Module</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Footer Banner */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="max-w-5xl mx-auto rounded-3xl border border-[#5d429f]/40 bg-gradient-to-br from-[#300039] via-[#2b2249] to-[#5d429f] p-8 sm:p-12 text-center space-y-5 shadow-2xl relative overflow-hidden mx-4"
      >
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#5d429f]/30 blur-3xl pointer-events-none" />

        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight relative z-10">
          Ready for Production-Grade Document Intelligence?
        </h3>
        <p className="text-sm sm:text-base text-purple-100/90 font-medium max-w-2xl mx-auto leading-relaxed relative z-10">
          Experience the power of semantic RAG indexing and real-time SSE streaming. Start right now with our local intelligence models or connect your custom endpoints.
        </p>
        <div className="pt-4 relative z-10">
          <Link href="/dashboard">
            <motion.div 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-sm font-extrabold text-[#300039] shadow-xl transition hover:bg-purple-50 hover:shadow-2xl cursor-pointer"
            >
              <span>Open Docly Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </motion.div>
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
