"use client";

import React from "react";

const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 2.85 + (i % 5) * 3) % 100}%`,
  size: `${(i % 4) * 3 + 10}px`,
  duration: `${6 + (i % 6) * 1.4}s`,
  delay: `${-((i * 0.7) % 8)}s`,
  opacity: 0.35 + (i % 4) * 0.15,
}));

export default function SnowShower() {
  return (
    <div
      aria-hidden="true"
      className="netcad-snow-overlay"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 40,
      }}
    >
      <style jsx global>{`
        @keyframes netcadSnowFall {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(18px, 50vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(-12px, 110vh, 0) rotate(360deg);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .netcad-snow-overlay {
            display: none !important;
          }
        }
      `}</style>
      {FLAKES.map((f) => (
        <span
          key={f.id}
          style={{
            position: "absolute",
            top: "-24px",
            left: f.left,
            fontSize: f.size,
            color: "#e0f2fe",
            opacity: f.opacity,
            textShadow: "0 0 8px rgba(0, 229, 255, 0.45)",
            animation: `netcadSnowFall ${f.duration} linear infinite`,
            animationDelay: f.delay,
            willChange: "transform",
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
