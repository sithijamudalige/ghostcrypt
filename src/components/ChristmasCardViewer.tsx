"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { WishCardData } from "@/lib/wishCardCodec";
import { playHolidayChimes } from "@/lib/christmasAudio";

interface ChristmasCardViewerProps {
  card: WishCardData;
}

export default function ChristmasCardViewer({ card }: ChristmasCardViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleOpen = () => {
    setIsOpen(true);
    setShowConfetti(true);

    if (card.music !== false) {
      setIsAudioPlaying(true);
      playHolidayChimes();
    }
  };

  // Theme styling definitions
  const themeStyles = {
    cyberpunk: {
      bg: 'linear-gradient(135deg, #050b14 0%, #081b29 50%, #032d3d 100%)',
      accent: '#00e5ff',
      secondaryAccent: '#ff007f',
      border: '1px solid rgba(0, 229, 255, 0.4)',
      boxShadow: '0 0 35px rgba(0, 229, 255, 0.35)',
      badge: '⚡ CYBERPUNK HOLIDAY 2026',
      badgeBg: 'rgba(0, 229, 255, 0.15)',
      treeIcon: '🎄⚡',
      textColor: '#ffffff',
      fromColor: '#00e5ff',
    },
    snowy: {
      bg: 'linear-gradient(135deg, #091226 0%, #0e1e3e 50%, #162a52 100%)',
      accent: '#38bdf8',
      secondaryAccent: '#e0f2fe',
      border: '1px solid rgba(56, 189, 248, 0.3)',
      boxShadow: '0 0 35px rgba(56, 189, 248, 0.3)',
      badge: '❄️ WINTER WONDERLAND',
      badgeBg: 'rgba(56, 189, 248, 0.15)',
      treeIcon: '❄️🎄',
      textColor: '#f8fafc',
      fromColor: '#38bdf8',
    },
    golden: {
      bg: 'linear-gradient(135deg, #140e03 0%, #291c06 50%, #3d2907 100%)',
      accent: '#fbbf24',
      secondaryAccent: '#fef08a',
      border: '1px solid rgba(251, 191, 36, 0.4)',
      boxShadow: '0 0 35px rgba(251, 191, 36, 0.35)',
      badge: '✨ ROYAL GOLDEN HOLIDAY',
      badgeBg: 'rgba(251, 191, 36, 0.15)',
      treeIcon: '✨🎄✨',
      textColor: '#fffbeb',
      fromColor: '#fbbf24',
    },
    cozy: {
      bg: 'linear-gradient(135deg, #1f0808 0%, #381010 50%, #4a1515 100%)',
      accent: '#f87171',
      secondaryAccent: '#4ade80',
      border: '1px solid rgba(248, 113, 113, 0.35)',
      boxShadow: '0 0 35px rgba(248, 113, 113, 0.35)',
      badge: '🎅 SANTA’S COZY WORKSHOP',
      badgeBg: 'rgba(248, 113, 113, 0.15)',
      treeIcon: '🎅🎁🎄',
      textColor: '#fef2f2',
      fromColor: '#f87171',
    },
  }[card.theme || 'cyberpunk'];

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Falling Snowflakes Background Animation */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              top: '-20px',
              left: `${(i * 4.2) % 100}%`,
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: `${(i % 3) * 6 + 10}px`,
              opacity: (i % 5 + 3) / 10,
              animation: `fallSnow ${5 + (i % 6)}s linear infinite`,
              animationDelay: `${(i * 0.4) % 5}s`,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <style jsx global>{`
        @keyframes fallSnow {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes giftPulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 15px rgba(0, 229, 255, 0.4)); }
          50% { transform: scale(1.05); filter: drop-shadow(0 0 28px rgba(0, 229, 255, 0.7)); }
        }
        @keyframes cardUnfold {
          0% { transform: scale(0.7) translateY(40px); opacity: 0; }
          60% { transform: scale(1.03) translateY(-5px); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes popSparkle {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.4); opacity: 1; }
          100% { transform: scale(1); opacity: 0.8; }
        }
      `}</style>

      {/* STATE 1: UNOPENED MYSTERY GIFT BOX */}
      {!isOpen ? (
        <div style={{ textAlign: 'center', zIndex: 2, maxWidth: '520px', width: '100%', padding: '1rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <span style={{ 
              background: themeStyles.badgeBg, 
              color: themeStyles.accent, 
              border: themeStyles.border, 
              padding: '6px 16px', 
              borderRadius: '20px', 
              fontSize: '0.85rem', 
              fontWeight: 700, 
              letterSpacing: '1px' 
            }}>
              🎄 SPECIAL HOLIDAY SURPRISE
            </span>
          </div>

          <h1 style={{ fontSize: '2.4rem', color: '#ffffff', marginBottom: '0.5rem', lineHeight: 1.2 }}>
            A Christmas Wish For <span style={{ color: themeStyles.accent }}>{card.to}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '2.5rem' }}>
            Sent with warm festive thoughts by <strong style={{ color: '#ffffff' }}>{card.from}</strong>
          </p>

          {/* Interactive Gift Box */}
          <div 
            onClick={handleOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleOpen()}
            style={{
              cursor: 'pointer',
              display: 'inline-block',
              padding: '2.5rem 3rem',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '24px',
              border: themeStyles.border,
              boxShadow: themeStyles.boxShadow,
              animation: 'giftPulse 2.8s ease-in-out infinite',
              transition: 'transform 0.2s ease',
              outline: 'none',
              userSelect: 'none'
            }}
          >
            <div style={{ fontSize: '6rem', lineHeight: 1, marginBottom: '1rem' }}>
              🎁
            </div>
            <div style={{
              background: themeStyles.accent,
              color: '#000000',
              fontWeight: 800,
              fontSize: '1.15rem',
              padding: '12px 28px',
              borderRadius: '30px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
            }}>
              <span>✨ Tap to Unwrap Your Gift!</span>
            </div>
          </div>

          <p style={{ marginTop: '2rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            🔔 Includes personalized greeting & holiday chime melody
          </p>
        </div>
      ) : (
        /* STATE 2: OPENED INTERACTIVE WISH CARD */
        <div style={{ 
          maxWidth: '680px', 
          width: '100%', 
          zIndex: 2, 
          animation: 'cardUnfold 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards' 
        }}>
          <div style={{
            background: themeStyles.bg,
            borderRadius: '24px',
            padding: '3rem 2.5rem',
            border: themeStyles.border,
            boxShadow: themeStyles.boxShadow,
            position: 'relative',
            textAlign: 'center'
          }}>
            {/* Theme Badge */}
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ 
                background: themeStyles.badgeBg, 
                color: themeStyles.accent, 
                border: themeStyles.border, 
                padding: '6px 16px', 
                borderRadius: '20px', 
                fontSize: '0.8rem', 
                fontWeight: 700, 
                letterSpacing: '1px' 
              }}>
                {themeStyles.badge}
              </span>
            </div>

            {/* Tree Icon & Sparkles */}
            <div style={{ fontSize: '4rem', marginBottom: '1rem', animation: 'popSparkle 0.6s ease' }}>
              {themeStyles.treeIcon}
            </div>

            {/* Main Greeting */}
            <h1 style={{ 
              fontSize: '2.6rem', 
              color: '#ffffff', 
              lineHeight: 1.2, 
              marginBottom: '0.5rem',
              textShadow: '0 2px 10px rgba(0,0,0,0.8)' 
            }}>
              Merry Christmas, <span style={{ color: themeStyles.accent }}>{card.to}</span>!
            </h1>

            <p style={{ 
              fontSize: '1.1rem', 
              color: 'rgba(255, 255, 255, 0.7)', 
              marginBottom: '2rem',
              letterSpacing: '0.5px'
            }}>
              & Happy New Year 2027! 🌟
            </p>

            {/* Personalized Message Card Box */}
            <div style={{
              background: 'rgba(0, 0, 0, 0.45)',
              borderRadius: '16px',
              padding: '2rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              marginBottom: '2.5rem',
              textAlign: 'left',
              position: 'relative',
              boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.6)'
            }}>
              <span style={{ position: 'absolute', top: '10px', left: '16px', fontSize: '2.5rem', opacity: 0.2, color: themeStyles.accent }}>“</span>
              <p style={{
                color: themeStyles.textColor,
                fontSize: '1.2rem',
                lineHeight: 1.8,
                margin: 0,
                padding: '0.5rem 1rem',
                whiteSpace: 'pre-wrap',
                fontWeight: 400
              }}>
                {card.message}
              </p>
              <div style={{ textAlign: 'right', marginTop: '1.2rem', paddingRight: '1rem' }}>
                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                  Warmest regards,
                </p>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '1.3rem', fontWeight: 800, color: themeStyles.fromColor }}>
                  — {card.from} ❤️
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {/* Sound replay button */}
              <button
                onClick={() => playHolidayChimes()}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  padding: '10px 20px',
                  borderRadius: '24px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>🎵 Replay Holiday Chimes</span>
              </button>
            </div>
          </div>

          {/* VIRAL CALL TO ACTION: Create Your Own Card */}
          <div style={{
            marginTop: '2rem',
            padding: '2rem',
            background: 'rgba(0, 0, 0, 0.6)',
            borderRadius: '20px',
            border: '1px solid rgba(0, 229, 255, 0.25)',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ fontSize: '1.35rem', color: '#ffffff', marginBottom: '0.4rem' }}>
              Want to send a holiday surprise to your friends?
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Create your own free animated Christmas Wish Card in 30 seconds and send it over WhatsApp or Email!
            </p>
            <Link
              href="/christmas"
              style={{
                background: 'var(--accent)',
                color: '#000000',
                padding: '12px 28px',
                borderRadius: '30px',
                fontWeight: 800,
                fontSize: '1rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                boxShadow: '0 0 20px rgba(0, 229, 255, 0.4)'
              }}
            >
              <span>🎄 Create Your Free Christmas Card &rarr;</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
