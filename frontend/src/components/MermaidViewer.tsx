"use client";

import React, { useEffect, useRef } from "react";
import mermaid from "mermaid";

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
      mermaid.render("mermaid-svg-" + Math.random().toString(36).substring(7), chart).then(({ svg }) => {
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      }).catch((e) => {
        console.error("Mermaid parsing failed", e);
        if (containerRef.current) {
          containerRef.current.innerHTML = "<p class='text-red-500'>Failed to render diagram.</p>";
        }
      });
    }
  }, [chart]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full overflow-auto p-8 flex items-start justify-start [&>svg]:min-w-full [&>svg]:min-h-full" 
    />
  );
}
