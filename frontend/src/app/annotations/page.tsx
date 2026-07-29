"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Plus, Trash2, ArrowRight, BookOpen, Sparkles, FileText } from "lucide-react";
import { annotationsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AnnotationItem } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

const colorOptions = [
  { code: "#FFEB3B", label: "Yellow (Important)", name: "Yellow" },
  { code: "#81C784", label: "Green (Methodology)", name: "Green" },
  { code: "#64B5F6", label: "Blue (Formula / Proof)", name: "Blue" },
  { code: "#E57373", label: "Red (Limitation)", name: "Red" },
];

export default function AnnotationsPage() {
  const { activeDoc, setTargetCitationPage } = useAppStore();
  const { addToast } = useToast();
  const router = useRouter();

  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageInput, setPageInput] = useState(1);
  const [commentInput, setCommentInput] = useState("");
  const [selectedColor, setSelectedColor] = useState("#FFEB3B");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function loadNotes() {
      if (!activeDoc) {
        setAnnotations([]);
        return;
      }
      setLoading(true);
      try {
        const list = await annotationsApi.list(activeDoc.id);
        setAnnotations(list || []);
      } catch (err) {
        console.error("Failed to load annotations:", err);
      } finally {
        setLoading(false);
      }
    }
    loadNotes();
  }, [activeDoc]);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc) return;
    if (!commentInput.trim()) {
      addToast("Please enter a note comment.", "error");
      return;
    }

    setCreating(true);
    try {
      const newNote = await annotationsApi.create(activeDoc.id, pageInput, commentInput, selectedColor);
      setAnnotations((prev) => [...prev, newNote].sort((a, b) => a.page_number - b.page_number));
      setCommentInput("");
      addToast("Annotation note created successfully.", "success");
    } catch (err) {
      addToast("Could not save note.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await annotationsApi.delete(id);
      setAnnotations((prev) => prev.filter((a) => a.id !== id));
      addToast("Note deleted.", "info");
    } catch (err) {
      addToast("Failed to delete note.", "error");
    }
  };

  const handleJumpToPage = (page: number) => {
    setTargetCitationPage(page);
    router.push(`/chat?doc=${activeDoc?.id}&page=${page}`);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Bookmark className="h-6 w-6 text-primary" /> Page-Linked Annotations & Highlights Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create color-coded page bookmarks, jot down derivation notes, and jump directly inside the split-screen PDF viewer.
          </p>
        </div>
      </div>

      {!activeDoc ? (
        <div className="rounded-3xl border border-white/10 glass-panel p-16 text-center flex flex-col items-center gap-3">
          <BookOpen className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-base font-semibold text-white">No research paper selected</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Select a document from the sidebar to organize page bookmarks and personalized research notes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Note Form */}
          <div className="lg:col-span-1 rounded-3xl border border-white/15 glass-card p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" /> Add Page Note / Bookmark
            </h3>

            <form onSubmit={handleCreateNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1.5">Page Number</label>
                <input
                  type="number"
                  min={1}
                  max={activeDoc.page_count || 100}
                  value={pageInput}
                  onChange={(e) => setPageInput(parseInt(e.target.value, 10) || 1)}
                  className="w-full rounded-xl glass-input p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1.5">Color Tag</label>
                <div className="flex items-center gap-2">
                  {colorOptions.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setSelectedColor(c.code)}
                      style={{ backgroundColor: c.code }}
                      className={`h-6 w-6 rounded-full transition ${selectedColor === c.code ? "ring-2 ring-white scale-110" : "opacity-70 hover:opacity-100"}`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1.5">Note / Commentary</label>
                <textarea
                  rows={4}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="e.g., 'Crucial attention weight matrix formula on this page.'"
                  className="w-full rounded-xl glass-input p-3 text-xs text-white placeholder:text-muted-foreground focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-primary/20 transition hover:opacity-90 disabled:opacity-50"
              >
                {creating ? "Saving..." : "Save Annotation Note"}
              </button>
            </form>
          </div>

          {/* Notes List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Saved Annotations ({annotations.length})</h2>
              <span className="text-xs text-muted-foreground">Sorted by page number</span>
            </div>

            {annotations.length === 0 ? (
              <div className="rounded-3xl border border-white/10 glass-panel p-12 text-center text-xs text-muted-foreground">
                No notes or bookmarks created for "{activeDoc.title}" yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
                {annotations.map((ann) => (
                  <div
                    key={ann.id}
                    className="group rounded-2xl border border-white/10 glass-card p-4 flex items-start justify-between gap-4 transition hover:border-white/25"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        style={{ backgroundColor: ann.color }}
                        className="mt-1 h-3.5 w-3.5 rounded-full shrink-0 shadow-sm"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white">
                            Page {ann.page_number}
                          </span>
                          <span className="text-[11px] text-muted-foreground">{formatDate(ann.created_at)}</span>
                        </div>
                        <p className="mt-2 text-xs text-white/90 leading-relaxed font-sans">{ann.comment}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleJumpToPage(ann.page_number)}
                        className="flex items-center gap-1 rounded-lg bg-primary/20 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/30 transition"
                      >
                        Jump to PDF <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(ann.id)}
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-rose-500/20 hover:text-rose-400 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
