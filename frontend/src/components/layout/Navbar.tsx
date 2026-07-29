"use client";

import React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LogOut, Sun, Moon, Search, FileText, Bell, Sparkles, Menu } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlobalSearchModal } from "@/components/ui/GlobalSearchModal";

export function Navbar() {
  const { user, logout, activeDoc, theme, toggleTheme, setMobileSidebarOpen } = useAppStore();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border glass-panel px-6 shadow-md">
      {/* Brand Branding */}
      <div className="flex items-center gap-4 sm:gap-6">
        {pathname !== "/" && !pathname?.startsWith("/auth") && (
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-foreground/80 hover:text-foreground hover:bg-white/10 rounded-lg transition"
            aria-label="Open Sidebar"
          >
            <Menu className="h-6 w-6" />
          </button>
        )}
        
        <Link href="/" className="flex items-center gap-3 transition hover:opacity-90">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 shadow-md border border-[#5d429f]/20 overflow-hidden">
            <img src="/logo.png" alt="Docly Logo" className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#5d429f] dark:text-white leading-none">
              Docly
            </span>
            <span className="hidden sm:block text-[10px] text-muted-foreground font-medium mt-1 truncate">AI Research & Documental Intelligence</span>
          </div>
        </Link>

        {/* Active Document Indicator Badge */}
        {activeDoc && (
          <div className="hidden md:flex items-center gap-2 rounded-full border border-[#5d429f]/40 bg-[#5d429f]/15 px-3 py-1 text-xs font-semibold text-[#5d429f] dark:text-white shadow-sm">
            <FileText className="h-3.5 w-3.5 text-[#5d429f] dark:text-white" />
            <span className="font-semibold truncate max-w-[180px]">{activeDoc.title}</span>
            <span className="text-[10px] opacity-80">({activeDoc.page_count}p)</span>
          </div>
        )}
      </div>

      {/* Global Search and User Actions */}
      <div className="flex items-center gap-4">
        <GlobalSearchModal />

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-xl border border-border bg-card p-2 text-muted-foreground transition hover:bg-primary/10 hover:text-foreground shadow-sm"
          title="Toggle Theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-sky-500" />}
        </button>

        {/* User Profile Avatar & Logout */}
        {user ? (
          <div className="flex items-center gap-3 border-l border-border pl-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-[#5d429f] to-purple-400 text-xs font-bold text-white shadow">
                {user.full_name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
              </div>
              <div className="hidden flex-col text-left sm:flex">
                <span className="text-xs font-semibold text-foreground leading-none truncate max-w-[140px]">
                  {user.full_name || user.email.split("@")[0]}
                </span>
                <span className="text-[10px] text-sky-400 font-mono uppercase mt-0.5">{user.role}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-muted-foreground transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
              title="Logout from CogniDoc"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/auth/login"
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 shadow-lg shadow-primary/20"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
