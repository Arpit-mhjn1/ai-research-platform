"use client";

import React, { useState, useEffect, useRef, useTransition, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Send,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  FileText,
  Loader2,
  Bookmark,
  ExternalLink,
  Plus,
  MessageSquare,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { documentsApi, chatsApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { DocumentItem, ChatSession, ChatMessageItem, CitationHighlight } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";

// Dynamically import react-pdf to prevent SSR canvas issues
const Document = dynamic(() => import("react-pdf").then((mod) => mod.Document), { ssr: false });
const Page = dynamic(() => import("react-pdf").then((mod) => mod.Page), { ssr: false });

// Setup pdf.js worker
import { pdfjs } from "react-pdf";
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
}

export default function ChatRAGPage() {
  const searchParams = useSearchParams();
  const docIdParam = searchParams.get("doc");
  const pageParam = searchParams.get("page");

  const { activeDoc, setActiveDoc, targetCitationPage, setTargetCitationPage } = useAppStore();
  const { addToast } = useToast();

  // Document Viewer State
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.1);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [docLoading, setDocLoading] = useState<boolean>(false);
  const documentFileOptions = useMemo(
    () =>
      !pdfUrl
        ? undefined
        : {
            url: pdfUrl,
            httpHeaders: {
              Authorization: `Bearer ${typeof window !== "undefined" ? localStorage.getItem("access_token") || "" : ""}`,
            },
          },
    [pdfUrl]
  );

  // Chat State
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputQuery, setInputQuery] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [highlightText, setHighlightText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Load active document or fetch from URL param
  const loadedDocIdRef = useRef<string | null>(null);
  useEffect(() => {
    async function loadTargetDoc() {
      if (docIdParam && docIdParam !== loadedDocIdRef.current && (!activeDoc || activeDoc.id !== docIdParam)) {
        try {
          loadedDocIdRef.current = docIdParam;
          setDocLoading(true);
          const doc = await documentsApi.get(docIdParam);
          setActiveDoc(doc);
        } catch (err) {
          addToast("Could not load requested document.", "error");
        } finally {
          setDocLoading(false);
        }
      }
    }
    loadTargetDoc();
  }, [docIdParam, activeDoc?.id, setActiveDoc, addToast]);

  // 2. Load presigned download URL for PDF rendering
  useEffect(() => {
    async function fetchPdfUrl() {
      if (typeof window !== "undefined" && !localStorage.getItem("access_token")) return;
      if (activeDoc) {
        if (activeDoc.file_type === "pdf") {
          try {
            setDocLoading(true);
            const res = await documentsApi.getDownloadUrl(activeDoc.id);
            let url = res.download_url;
            if (url && url.startsWith("/")) {
              const baseHost = `${window.location.protocol}//${window.location.hostname}:8000`;
              url = `${baseHost}${url}`;
            }
            setPdfUrl(url);
          } catch (err) {
            console.error("Failed to load presigned URL:", err);
            setPdfUrl(null);
          } finally {
            setDocLoading(false);
          }
        } else {
          setPdfUrl(null); // DOCX or other
        }
      }
    }
    fetchPdfUrl();
  }, [activeDoc?.id, activeDoc?.file_type]);

  // 3. Jump to target page when citation clicked or URL param changes
  useEffect(() => {
    if (targetCitationPage && targetCitationPage >= 1) {
      setPageNumber(targetCitationPage);
    } else if (pageParam) {
      const p = parseInt(pageParam, 10);
      if (!isNaN(p) && p >= 1) setPageNumber(p);
    }
  }, [targetCitationPage, pageParam]);

  // 4. Load or initialize chat session
  useEffect(() => {
    async function initChatSession() {
      if (typeof window !== "undefined" && !localStorage.getItem("access_token")) return;
      try {
        const sessions = await chatsApi.list();
        setChatSessions(sessions);
        if (sessions.length > 0) {
          setCurrentChatId(sessions[0].id);
          const msgs = await chatsApi.getMessages(sessions[0].id);
          setMessages(msgs);
        } else if (activeDoc) {
          const newSession = await chatsApi.create(`Chat on ${activeDoc.title}`, [activeDoc.id]);
          setChatSessions([newSession]);
          setCurrentChatId(newSession.id);
          setMessages([]);
        }
      } catch (err) {
        console.error("Chat sessions error:", err);
      }
    }
    initChatSession();
  }, [activeDoc?.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  // Handle create new chat
  const handleNewChat = async () => {
    try {
      const title = activeDoc ? `Analysis of ${activeDoc.title}` : "General Research Chat";
      const docIds = activeDoc ? [activeDoc.id] : [];
      const session = await chatsApi.create(title, docIds);
      setChatSessions((prev) => [session, ...prev]);
      setCurrentChatId(session.id);
      setMessages([]);
      addToast("Started new RAG conversation session.", "info");
    } catch (err) {
      addToast("Could not create chat session.", "error");
    }
  };

  // Handle SSE streaming query submission
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim() || isStreaming) return;

    let chatIdToUse = currentChatId;
    if (!chatIdToUse) {
      try {
        const title = activeDoc ? `Chat on ${activeDoc.title}` : "General Research Chat";
        const docIds = activeDoc ? [activeDoc.id] : [];
        const newSession = await chatsApi.create(title, docIds);
        setChatSessions((prev) => [newSession, ...prev]);
        setCurrentChatId(newSession.id);
        chatIdToUse = newSession.id;
      } catch (err) {
        addToast("Failed to initialize chat session. Please log in again.", "error");
        return;
      }
    }

    const queryText = inputQuery;
    setInputQuery("");
    setIsStreaming(true);

    // Optimistic user message
    const tempUserMsg: ChatMessageItem = {
      id: Math.random().toString(),
      chat_id: chatIdToUse,
      role: "user",
      content: queryText,
      citations_json: [],
      tokens_used: 0,
      created_at: new Date().toISOString(),
    };

    // Optimistic assistant streaming bubble
    const tempAsstMsg: ChatMessageItem = {
      id: Math.random().toString(),
      chat_id: chatIdToUse,
      role: "assistant",
      content: "",
      citations_json: [],
      tokens_used: 0,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg, tempAsstMsg]);

    try {
      const token = localStorage.getItem("access_token");
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || `${window.location.protocol}//${window.location.hostname}:8000/api/v1`;
      const url = `${baseUrl}/chats/${chatIdToUse}/stream?query=${encodeURIComponent(queryText)}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.body) throw new Error("No response body stream available");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedText = "";
      let streamedCitations: CitationHighlight[] = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunkStr = decoder.decode(value, { stream: true });
        const lines = chunkStr.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ") && !line.includes("[DONE]")) {
            try {
              const payload = JSON.parse(line.replace("data: ", "").trim());
              if (payload.type === "token") {
                streamedText += payload.content;
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    content: streamedText,
                  };
                  return updated;
                });
              } else if (payload.type === "citations") {
                streamedCitations = payload.citations || [];
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    citations_json: streamedCitations,
                  };
                  return updated;
                });
              }
            } catch (err) {
              // Ignore partial JSON chunks across network frames
            }
          }
        }
      }
    } catch (err) {
      console.error("SSE stream error:", err);
      addToast("Streaming response error. Please retry.", "error");
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCitationClick = (page: number, quote: string) => {
    setPageNumber(page);
    setHighlightText(quote);
    setTargetCitationPage(page);
    addToast(`Jumped to Page ${page}. Highlighting citation text box.`, "info");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 h-[calc(100vh-6.5rem)]">
      {/* ==============================================================================
          LEFT PANEL: SPLIT-SCREEN REACT-PDF DOCUMENT VIEWER
      ============================================================================== */}
      <div className="w-full lg:w-1/2 h-[35vh] lg:h-full shrink-0 lg:shrink flex flex-col rounded-3xl border border-white/15 glass-panel overflow-hidden shadow-2xl">
        {/* PDF Viewer Header Toolbar */}
        <div className="flex items-center justify-between border-b border-[#4d3588] px-5 py-3.5 bg-[#5d429f] text-white shadow-md">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <FileText className="h-5 w-5 text-white shrink-0" />
            <span className="text-sm font-bold text-white truncate max-w-[220px]">
              {activeDoc ? activeDoc.title : "No Document Selected"}
            </span>
          </div>

          {activeDoc && activeDoc.file_type === "pdf" && numPages && (
            <div className="flex items-center gap-3">
              {/* Page Nav Controls */}
              <div className="flex items-center gap-1 bg-white/15 rounded-xl p-1 border border-white/25">
                <button
                  disabled={pageNumber <= 1}
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  className="p-1 rounded-lg hover:bg-white/20 disabled:opacity-30 text-white transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono px-2 font-bold text-white">
                  {pageNumber} / {numPages}
                </span>
                <button
                  disabled={pageNumber >= numPages}
                  onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                  className="p-1 rounded-lg hover:bg-white/20 disabled:opacity-30 text-white transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1 bg-white/15 rounded-xl p-1 border border-white/25">
                <button
                  onClick={() => setScale((s) => Math.max(0.6, s - 0.15))}
                  className="p-1 rounded-lg hover:bg-white/20 text-white transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono px-1 font-bold text-white">{Math.round(scale * 100)}%</span>
                <button
                  onClick={() => setScale((s) => Math.min(2.5, s + 0.15))}
                  className="p-1 rounded-lg hover:bg-white/20 text-white transition"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PDF Canvas Area */}
        <div className="flex-1 overflow-auto p-4 bg-[#f4f1fa] dark:bg-[#201938] flex items-start justify-center relative">
          {!activeDoc ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-sm">
              <FileText className="h-12 w-12 text-[#5d429f]/60 mb-3" />
              <p className="text-sm font-bold text-foreground">Select a research paper</p>
              <p className="text-xs text-muted-foreground mt-1">
                Choose a document from the sidebar or upload a new PDF/DOCX to view inside the split-screen workspace.
              </p>
            </div>
          ) : activeDoc.file_type !== "pdf" ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-md">
              <FileText className="h-12 w-12 text-[#5d429f] mb-3" />
              <h3 className="text-base font-bold text-foreground">{activeDoc.title}</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Word Document (.docx) content is actively indexed and fully searchable via the RAG chat on the right,
                but direct canvas rendering is optimized for PDFs.
              </p>
            </div>
          ) : docLoading || !pdfUrl ? (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <HeartbeatLoader size="md" text="Loading high-resolution PDF canvas..." />
            </div>
          ) : (
            <div className="relative">
              <Document
                file={documentFileOptions}
                onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                onLoadError={(err) => console.error("react-pdf load error:", err)}
                loading={<HeartbeatLoader size="md" text="Rendering PDF canvas..." className="my-20" />}
              >
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  renderAnnotationLayer={true}
                  renderTextLayer={true}
                  className="shadow-2xl rounded-lg overflow-hidden border border-[#5d429f]/20 bg-white"
                />
              </Document>

              {/* Dynamic Citation Highlight Overlay Banner when clicked */}
              {highlightText && (
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-amber-500/40 bg-amber-950/90 p-4 backdrop-blur-md shadow-2xl z-20 animate-in fade-in slide-in-from-bottom-3 duration-300">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-300 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Bookmark className="h-3.5 w-3.5" /> Cited Evidence on Page {pageNumber}
                    </span>
                    <button
                      onClick={() => setHighlightText(null)}
                      className="text-amber-400 hover:text-white transition text-[11px]"
                    >
                      Clear Highlight
                    </button>
                  </div>
                  <p className="text-xs text-amber-100 italic leading-relaxed line-clamp-3">
                    "{highlightText}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ==============================================================================
          RIGHT PANEL: SERVER-SENT EVENTS (SSE) CONVERSATIONAL RAG CHAT
      ============================================================================== */}
      <div className="w-full lg:w-1/2 flex-1 min-h-0 flex flex-col rounded-3xl border border-border bg-card overflow-hidden shadow-xl">
        {/* Chat Toolbar */}
        <div className="flex items-center justify-between border-b border-[#4d3588] px-5 py-3.5 bg-[#5d429f] text-white shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-white">Docly RAG Assistant</span>
              <span className="ml-2 rounded-full border border-white/30 bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                Online
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNewChat}
              className="flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white hover:text-[#5d429f] shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" /> New Session
            </button>
          </div>
        </div>

        {/* Message Stream Box */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-sm mx-auto space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5d429f]/10 border border-[#5d429f]/30 shadow-md">
                <Sparkles className="h-7 w-7 text-[#5d429f] animate-pulse-glow" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">Chat with your uploaded papers</h3>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  Ask deep analytical questions, request summaries of specific chapters, or compare empirical findings across multiple papers.
                </p>
              </div>

              {/* Sample Suggested Prompts */}
              <div className="grid grid-cols-1 gap-2 w-full pt-2">
                {[
                  "Summarize the core methodology and primary dataset used.",
                  "What are the main limitations reported by the authors?",
                  "Explain the key formulas and mathematical equations on Page 4.",
                ].map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => setInputQuery(prompt)}
                    className="rounded-xl border border-[#5d429f]/30 bg-white dark:bg-white/5 p-3.5 text-left text-xs font-medium text-foreground hover:border-[#5d429f] hover:bg-[#5d429f]/10 hover:shadow-sm transition flex items-center justify-between shadow-sm"
                  >
                    <span>{prompt}</span>
                    <ExternalLink className="h-3 w-3 text-[#5d429f] shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl p-4.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#5d429f] text-white rounded-br-sm shadow-md"
                      : "bg-white dark:bg-[#2b2249] border border-[#5d429f]/20 text-foreground rounded-bl-sm shadow-sm"
                  }`}
                >
                  {/* Message Content */}
                  <div className="whitespace-pre-wrap font-sans prose dark:prose-invert prose-sm max-w-none">
                    {msg.content ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      isStreaming ? <span className="animate-pulse font-mono text-[#5d429f]">Synthesizing answer...</span> : ""
                    )}
                  </div>

                  {/* CITATION PILLS (Click-to-Highlight in left PDF viewer) */}
                  {msg.citations_json && msg.citations_json.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-border flex flex-wrap gap-2">
                      {msg.citations_json.map((cit, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleCitationClick(cit.page_number, cit.quote)}
                          className="flex items-center gap-1.5 rounded-lg border border-[#5d429f]/40 bg-[#5d429f]/15 px-2.5 py-1 text-[11px] font-semibold text-[#5d429f] dark:text-white hover:bg-[#5d429f] hover:text-white transition shadow-sm"
                          title={cit.quote}
                        >
                          <Bookmark className="h-3 w-3 text-[#5d429f] dark:text-white" />
                          <span>Page {cit.page_number}</span>
                          <span className="opacity-70 text-[10px]">({Math.round(cit.score * 100)}%)</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-card">
          <div className="relative flex items-center">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={activeDoc ? `Ask about "${activeDoc.title}"...` : "Type your research inquiry here..."}
              disabled={isStreaming}
              className="w-full rounded-2xl border border-[#5d429f]/30 bg-[#f9f9fb] dark:bg-[#201938] pl-4 pr-12 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#5d429f] focus:ring-2 focus:ring-[#5d429f]/20 shadow-sm"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isStreaming}
              className="absolute right-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#5d429f] text-white shadow-md transition hover:opacity-90 disabled:opacity-40"
            >
              {isStreaming ? <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
