"use client";

import React, { useEffect, useRef } from "react";
import mermaid from "mermaid";
import { Download } from "lucide-react";

interface MermaidViewerProps {
  chart: string;
}

export default function MermaidViewer({ chart }: MermaidViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark ? "dark" : "default",
      securityLevel: "loose",
      mindmap: {
        padding: 20
      }
    });
    if (containerRef.current && chart) {
      const id = "mermaid-svg-" + Math.random().toString(36).substring(7);
      
      // Helper to clean up any orphaned error SVGs injected by Mermaid into the document body
      const cleanupOrphanedSvgs = () => {
        document.querySelectorAll('svg[id^="dmermaid-svg-"]').forEach(el => el.remove());
        document.getElementById("d" + id)?.remove();
      };

      mermaid.render(id, chart).then(({ svg }) => {
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
        cleanupOrphanedSvgs();
      }).catch((e) => {
        console.error("Mermaid parsing failed", e);
        if (containerRef.current) {
          containerRef.current.innerHTML = "<p class='text-destructive font-medium'>Failed to render diagram due to syntax error.</p>";
        }
        cleanupOrphanedSvgs();
      });
    }
  }, [chart]);

  const handleDownload = () => {
    try {
      if (!containerRef.current) return;
      const svgElement = containerRef.current.querySelector("svg");
      if (!svgElement) {
        console.error("No SVG element found to download");
        return;
      }

      // Add XML namespace if missing
      if (!svgElement.getAttribute("xmlns")) {
        svgElement.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      }

      const svgData = new XMLSerializer().serializeToString(svgElement);
      const encodedData = encodeURIComponent(svgData);
      const url = `data:image/svg+xml;charset=utf-8,${encodedData}`;
      
      const link = document.createElement("a");
      link.href = url;
      link.download = "mindmap.svg";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to download SVG:", err);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      <button
        onClick={handleDownload}
        className="absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
      >
        <Download className="w-4 h-4" />
        Download SVG
      </button>
      <div 
        ref={containerRef} 
        className="w-full h-full overflow-auto p-8 flex items-start justify-start [&>svg]:min-w-full [&>svg]:min-h-full" 
      />
    </div>
  );
}
