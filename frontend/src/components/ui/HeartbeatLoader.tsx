"use client";

import React from "react";

interface HeartbeatLoaderProps {
  size?: "sm" | "md" | "lg" | "xl";
  text?: string;
  className?: string;
}

export function HeartbeatLoader({ size = "lg", text, className = "" }: HeartbeatLoaderProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-12 w-12",
    lg: "h-20 w-20",
    xl: "h-28 w-28",
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className={`${sizeClasses[size]} relative flex items-center justify-center animate-heartbeat`}>
        <img
          src="/Loading.png"
          alt="Loading..."
          className="h-full w-full object-contain"
        />
      </div>
      {text && (
        <p className="text-sm font-bold tracking-wide text-foreground animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}
