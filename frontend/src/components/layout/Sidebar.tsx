"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderOpen,
  MessageSquare,
  FileText,
  Quote,
  Presentation,
  GitCompare,
  ShieldCheck,
  Languages,
  ShieldAlert,
  X,
  Home,
  Network,
  ChevronLeft,
  ChevronRight,
  LayoutTemplate,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

export function Sidebar() {
  const pathname = usePathname();
  const { user, activeDoc, isMobileSidebarOpen, setMobileSidebarOpen, isSidebarCollapsed, setSidebarCollapsed } = useAppStore();

  if (pathname === "/" || pathname?.startsWith("/auth")) {
    return null;
  }

  const navItems = [
    {
      label: "Go Back To Home Page",
      href: "/",
      icon: Home,
      badge: null,
    },
    {
      label: "Documents & Uploads",
      href: "/dashboard",
      icon: FolderOpen,
      badge: null,
    },
    {
      label: "Docly RAG Hub",
      href: "/chat",
      icon: MessageSquare,
      badge: activeDoc ? "Active" : null,
    },
    {
      label: "Summaries & Notes",
      href: "/summaries",
      icon: FileText,
      badge: null,
    },
    {
      label: "Citations & DOI",
      href: "/citations",
      icon: Quote,
      badge: null,
    },
    {
      label: "Presentation Studio",
      href: "/presentations",
      icon: Presentation,
      badge: "AI Deck",
    },
    {
      label: "Mind Map Studio",
      href: "/mindmap",
      icon: Network,
      badge: "NEW",
    },
    {
      label: "Infographic Studio",
      href: "/infographic",
      icon: LayoutTemplate,
      badge: "NEW",
    },
    {
      label: "Multi-Doc Comparison",
      href: "/comparison",
      icon: GitCompare,
      badge: null,
    },
    {
      label: "AI Detection Lab",
      href: "/ai-detection",
      icon: ShieldCheck,
      badge: null,
    },
    {
      label: "Translator Suite",
      href: "/translation",
      icon: Languages,
      badge: "10 Langs",
    },
  ];

  if (user?.role === "admin") {
    navItems.push({
      label: "Admin Panel & RBAC",
      href: "/admin",
      icon: ShieldAlert,
      badge: "Admin",
    });
  }

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-16 left-0 z-50 h-[calc(100vh-4rem)] ${isSidebarCollapsed ? "w-20" : "w-72 lg:w-64"} shrink-0 border-r border-border glass-panel flex flex-col justify-between py-6 px-3 bg-background lg:bg-transparent transition-all duration-300 ease-in-out ${
          isMobileSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between px-3 lg:hidden">
            <p className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Main Menu</p>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="px-3 hidden lg:flex items-center justify-between">
            {!isSidebarCollapsed && <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">Navigation Suite</p>}
            <button
              onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-muted-foreground transition mx-auto lg:mx-0"
              title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>

          <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileSidebarOpen(false)}
                className={`group flex items-center ${isSidebarCollapsed ? "justify-center" : "justify-between"} rounded-xl px-3.5 py-2.5 text-sm lg:text-xs font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-primary/20 to-sky-500/10 text-primary border border-primary/30 shadow-lg shadow-primary/10"
                    : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"
                }`}
                title={isSidebarCollapsed ? item.label : undefined}
              >
                <div className={`flex items-center ${isSidebarCollapsed ? "" : "gap-3"}`}>
                  <Icon
                    className={`h-4 w-4 transition ${
                      isActive ? "text-primary scale-110" : "text-muted-foreground group-hover:text-foreground"
                    }`}
                  />
                  {!isSidebarCollapsed && <span>{item.label}</span>}
                </div>
                {!isSidebarCollapsed && item.badge && (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      isActive ? "bg-primary text-primary-foreground" : "bg-card border border-border text-foreground/80"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Active Document Reminder Card */}
      <div className="p-3">
        {activeDoc ? (
          <div className={`rounded-xl border border-[#5d429f]/30 bg-[#5d429f]/10 dark:bg-[#2b2249] ${isSidebarCollapsed ? "p-2 flex justify-center" : "p-3.5"} shadow-sm`} title={isSidebarCollapsed ? `Active: ${activeDoc.title}` : undefined}>
            {isSidebarCollapsed ? (
              <span className="relative flex h-3 w-3 m-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5d429f] dark:text-white">Context Active</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <p className="mt-1 text-xs font-bold text-foreground truncate" title={activeDoc.title}>
                  {activeDoc.title}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{activeDoc.page_count} Pages Analyzed</p>
              </>
            )}
          </div>
        ) : (
          <div className={`rounded-xl border border-border bg-card ${isSidebarCollapsed ? "p-2 flex justify-center" : "p-3.5 text-center"} shadow-sm`} title={isSidebarCollapsed ? "No active document" : undefined}>
            {isSidebarCollapsed ? (
              <div className="h-3 w-3 rounded-full bg-muted-foreground/30 m-1" />
            ) : (
              <p className="text-[11px] font-medium text-muted-foreground">Select or upload a document to begin AI analysis.</p>
            )}
          </div>
        )}
      </div>
      </aside>
    </>
  );
}
