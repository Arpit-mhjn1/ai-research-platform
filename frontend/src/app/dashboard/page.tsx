"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Trash2,
  MessageSquare,
  Sparkles,
  Quote,
  Presentation,
  FolderOpen,
} from "lucide-react";
import { documentsApi } from "@/lib/api";
import { DocumentItem } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { formatBytes, formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";

export default function DashboardPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const { activeDoc, setActiveDoc } = useAppStore();
  const { addToast } = useToast();
  const router = useRouter();

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await documentsApi.list(0, 50);
      setDocuments(res.items || []);
      
      // Auto-set first completed doc as active if none is set
      if (!activeDoc && res.items?.length > 0) {
        const firstReady = res.items.find((d) => d.status === "completed") || res.items[0];
        setActiveDoc(firstReady);
      }
    } catch (err: any) {
      if (err?.response?.status !== 401) {
        console.error("Failed to load documents:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [activeDoc, setActiveDoc]);

  useEffect(() => {
    fetchDocuments();
    // Poll for status updates every 6s if any doc is pending/parsing
    const interval = setInterval(() => {
      setDocuments((prev) => {
        if (prev.some((d) => d.status === "pending" || d.status === "parsing" || d.status === "embedding")) {
          fetchDocuments();
        }
        return prev;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, [fetchDocuments]);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && ext !== "docx") {
      addToast("Only .pdf and .docx documents are supported.", "error");
      return;
    }

    setUploading(true);
    try {
      await documentsApi.upload(file);
      addToast(`Document "${file.name}" uploaded successfully. Ingesting vector embeddings...`, "success");
      await fetchDocuments();
    } catch (err: any) {
      const msg = err.response?.data?.detail || "Upload failed. Check file size limits.";
      addToast(msg, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, doc: DocumentItem) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${doc.title}" and all its chunks/vectors?`)) return;
    try {
      await documentsApi.delete(doc.id);
      addToast(`Deleted document "${doc.title}".`, "info");
      if (activeDoc?.id === doc.id) setActiveDoc(null);
      await fetchDocuments();
    } catch (err) {
      addToast("Failed to delete document.", "error");
    }
  };

  const handleSelectDoc = (doc: DocumentItem) => {
    setActiveDoc(doc);
    addToast(`Active research context set to "${doc.title}".`, "info");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <FolderOpen className="h-6 w-6 text-primary" /> Research Repository & Ingestion Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Upload PDF/DOCX academic papers, technical documentation, or research reports for semantic vector indexing.
          </p>
        </div>
      </div>

      {/* Drag-and-Drop Upload Zone */}
      <div
        onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(true); }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragActive(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files);
          }
        }}
        className={`relative rounded-3xl border-2 border-dashed p-6 sm:p-10 transition text-center flex flex-col items-center justify-center gap-4 glass-card ${
          dragActive ? "border-primary bg-primary/10 scale-[1.01]" : "border-white/20 hover:border-white/40"
        }`}
      >
        {/* Transparent overlay to prevent child elements from interfering with drag events */}
        {dragActive && <div className="absolute inset-0 z-50 rounded-3xl" />}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-sky-500/20 border border-primary/30">
          {uploading ? (
            <HeartbeatLoader size="sm" />
          ) : (
            <Upload className="h-8 w-8 text-primary animate-bounce" />
          )}
        </div>

        <div className="space-y-1 max-w-md">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {uploading ? "Ingesting & Semantic Vectorizing Document..." : "Drag & drop research paper here, or browse"}
          </p>
          <p className="text-xs text-muted-foreground">
            Supported extensions: <span className="font-semibold text-sky-400">PDF, DOCX</span> (Up to 50MB per file).
            Automatically extracts hierarchical tables, math formulas, citations, and exact page layouts.
          </p>
        </div>

        <label className="cursor-pointer rounded-xl bg-gradient-to-r from-primary to-purple-600 px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-90">
          <span>Select Document to Upload</span>
          <input
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {/* Document Library Table / Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
            <span>Uploaded Corpus ({documents.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <HeartbeatLoader size="lg" text="Loading Document Corpus..." />
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-3xl border border-white/10 glass-panel p-12 text-center flex flex-col items-center gap-3">
            <FileText className="h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm font-semibold text-slate-800 dark:text-white">Your research repository is empty</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Upload your first PDF or Word document above to activate Docly vector search and split-screen chat.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {documents.map((doc) => {
              const isActive = activeDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => handleSelectDoc(doc)}
                  className={`group relative rounded-2xl border p-5 transition cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? "border-[#5d429f] bg-[#5d429f]/15 shadow-xl shadow-[#5d429f]/15"
                      : "border-border glass-panel hover:border-[#5d429f]/40"
                  }`}
                >
                  {/* Top Info */}
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold uppercase text-xs ${
                            doc.file_type === "pdf" ? "bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/30" : "bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-500/30"
                          }`}
                        >
                          {doc.file_type}
                        </div>
                        <div className="overflow-hidden">
                          <h3 className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[180px]" title={doc.title}>
                            {doc.title}
                          </h3>
                          <p className="text-[11px] text-muted-foreground font-mono">
                            {formatBytes(doc.file_size)} • {doc.page_count} Pages
                          </p>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={(e) => handleDelete(e, doc)}
                        className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-rose-500/20 hover:text-rose-400"
                        title="Delete document"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Status Pill */}
                    <div className="mt-4 flex items-center gap-2">
                      {doc.status === "completed" && (
                        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" /> Vector Indexed
                        </span>
                      )}
                      {(doc.status === "pending" || doc.status === "parsing" || doc.status === "embedding") && (
                        <span className="flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300 border border-amber-500/30">
                          <img src="/Loading.png" alt="Loading..." className="h-3.5 w-3.5 object-contain animate-heartbeat" /> Ingesting & Embedding...
                        </span>
                      )}
                      {doc.status === "error" && (
                        <span className="flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-300 border border-rose-500/30">
                          <AlertCircle className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" /> Ingestion Error
                        </span>
                      )}
                      {isActive && (
                        <span className="rounded-full bg-[#5d429f] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                          Active Context
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions Footer */}
                  <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-muted-foreground">{formatDate(doc.created_at)}</span>
                    
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectDoc(doc);
                          router.push(`/chat?doc=${doc.id}`);
                        }}
                        className="flex items-center gap-1 rounded-lg bg-primary/20 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/30 transition"
                      >
                        <MessageSquare className="h-3 w-3" /> Chat
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectDoc(doc);
                          router.push(`/presentations?doc=${doc.id}`);
                        }}
                        className="flex items-center gap-1 rounded-lg bg-slate-200 dark:bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-white/80 hover:bg-slate-300 dark:hover:bg-white/20 transition"
                      >
                        <Presentation className="h-3 w-3" /> Deck
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
