"use client";

import { useEffect, useState } from "react";

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

export default function AnimatedBackground() {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    setStars(
      Array.from({ length: 130 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 1.8 + 0.4,
        delay: Math.random() * 6,
        duration: Math.random() * 3 + 2,
      }))
    );
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* ベース */}
      <div className="absolute inset-0 bg-[#03071a]" />

      {/* オーブ1 — 左上 */}
      <div
        className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(109,40,217,0.25) 0%, rgba(79,70,229,0.12) 50%, transparent 70%)",
          filter: "blur(60px)",
          animation: "orbFloat1 22s ease-in-out infinite",
        }}
      />

      {/* オーブ2 — 右下 */}
      <div
        className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(79,70,229,0.2) 0%, rgba(124,58,237,0.1) 50%, transparent 70%)",
          filter: "blur(70px)",
          animation: "orbFloat2 28s ease-in-out infinite",
        }}
      />

      {/* オーブ3 — 中央 */}
      <div
        className="absolute top-1/2 left-1/3 w-[450px] h-[450px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)",
          filter: "blur(80px)",
          animation: "orbFloat3 20s ease-in-out infinite",
        }}
      />

      {/* 星 */}
      {stars.map((s) => (
        <div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animation: `twinkle ${s.duration}s ${s.delay}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* グリッド */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(139,92,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.04) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* 下部フェード */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#03071a] to-transparent" />
    </div>
  );
}
