"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { WishCardData, isThemePremium } from "@/lib/wishCardCodec";
import { playHolidayChimes } from "@/lib/christmasAudio";
import { recordWishCardVideo } from "@/lib/cardVideoExporter";
import ThreeHolidayScene from "@/components/ThreeHolidayScene";

interface ChristmasCardViewerProps {
  card: WishCardData;
}

export default function ChristmasCardViewer({ card }: ChristmasCardViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [recordingSecLeft, setRecordingSecLeft] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const isPremiumCard = card.isPremium || isThemePremium(card.theme);

  const handleDownloadVideo = async () => {
    if (recordingSecLeft !== null) return;
    const canvas = stageRef.current?.querySelector("canvas.netcad-three-canvas") as HTMLCanvasElement | null;
    if (!canvas) {
      alert("3D scene is still loading. Please try again in a moment.");
      return;
    }
    try {
      setRecordingSecLeft(8);
      await recordWishCardVideo(canvas, card, (sec) => setRecordingSecLeft(sec));
    } catch (err: any) {
      alert(err?.message || "Could not export video on this browser.");
    } finally {
      setRecordingSecLeft(null);
    }
  };

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    setShowConfetti(true);

    if (card.music !== false) {
      setIsAudioPlaying(true);
      playHolidayChimes();
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const getRelationshipGreeting = () => {
    switch (card.relationship) {
      case 'love':
        return <>Happy New Year 2027, My Dearest Love <span style={{ color: themeStyles.accent }}>{card.to}</span>! ❤️</>;
      case 'family':
        return <>Happy New Year 2027 to my Beloved Family, <span style={{ color: themeStyles.accent }}>{card.to}</span>! 🏡</>;
      case 'colleague':
        return <>Happy New Year 2027 &amp; Best Wishes, <span style={{ color: themeStyles.accent }}>{card.to}</span>! 💼</>;
      case 'friend':
      default:
        return <>Happy New Year 2027, My Dear Friend <span style={{ color: themeStyles.accent }}>{card.to}</span>! 🎆</>;
    }
  };

  const getRelationshipSubtitle = () => {
    switch (card.relationship) {
      case 'love':
        return `A Romantic 3D New Year 2027 Wish for My Love`;
      case 'family':
        return `A Heartfelt 3D New Year 2027 Wish for My Family`;
      case 'colleague':
        return `A Festive 3D New Year 2027 Greeting for My Colleague`;
      case 'friend':
      default:
        return `A 3D New Year 2027 Wish for My Dear Friend`;
    }
  };

  // Theme styling definitions for all 8 New Year 2027 themes
  const themeStyles = {
    cyberpunk: {
      bg: 'linear-gradient(135deg, rgba(5, 11, 20, 0.95) 0%, rgba(8, 27, 41, 0.95) 50%, rgba(3, 45, 61, 0.95) 100%)',
      accent: '#00e5ff',
      secondaryAccent: '#ff007f',
      border: '2px solid rgba(0, 229, 255, 0.6)',
      boxShadow: '0 0 50px rgba(0, 229, 255, 0.45)',
      badge: '⚡ CYBERPUNK 3D NEW YEAR 2027',
      badgeBg: 'rgba(0, 229, 255, 0.2)',
      treeIcon: '🎆⚡',
      textColor: '#ffffff',
      fromColor: '#00e5ff',
    },
    snowy: {
      bg: 'linear-gradient(135deg, rgba(9, 18, 38, 0.95) 0%, rgba(14, 30, 62, 0.95) 50%, rgba(22, 42, 82, 0.95) 100%)',
      accent: '#38bdf8',
      secondaryAccent: '#e0f2fe',
      border: '2px solid rgba(56, 189, 248, 0.6)',
      boxShadow: '0 0 50px rgba(56, 189, 248, 0.45)',
      badge: '🕛 3D MIDNIGHT COUNTDOWN 2027',
      badgeBg: 'rgba(56, 189, 248, 0.2)',
      treeIcon: '🕛✨🎆',
      textColor: '#f8fafc',
      fromColor: '#38bdf8',
    },
    golden: {
      bg: 'linear-gradient(135deg, rgba(20, 14, 3, 0.95) 0%, rgba(41, 28, 6, 0.95) 50%, rgba(61, 41, 7, 0.95) 100%)',
      accent: '#fbbf24',
      secondaryAccent: '#fef08a',
      border: '2px solid rgba(251, 191, 36, 0.6)',
      boxShadow: '0 0 50px rgba(251, 191, 36, 0.45)',
      badge: '✨ 3D ROYAL GOLDEN 2027',
      badgeBg: 'rgba(251, 191, 36, 0.2)',
      treeIcon: '✨👑🎆👑✨',
      textColor: '#fffbeb',
      fromColor: '#fbbf24',
    },
    cozy: {
      bg: 'linear-gradient(135deg, rgba(31, 8, 8, 0.95) 0%, rgba(56, 16, 16, 0.95) 50%, rgba(74, 21, 21, 0.95) 100%)',
      accent: '#f87171',
      secondaryAccent: '#4ade80',
      border: '2px solid rgba(248, 113, 113, 0.6)',
      boxShadow: '0 0 50px rgba(248, 113, 113, 0.45)',
      badge: '🥂 3D 2027 CHAMPAGNE TOAST',
      badgeBg: 'rgba(248, 113, 113, 0.2)',
      treeIcon: '🥂🍾🎆',
      textColor: '#fef2f2',
      fromColor: '#f87171',
    },
    p_aurora: {
      bg: 'linear-gradient(135deg, rgba(17, 14, 46, 0.96) 0%, rgba(46, 16, 101, 0.96) 50%, rgba(76, 29, 149, 0.96) 100%)',
      accent: '#c084fc',
      secondaryAccent: '#38bdf8',
      border: '2px solid rgba(192, 132, 252, 0.7)',
      boxShadow: '0 0 60px rgba(192, 132, 252, 0.6)',
      badge: '👑 VIP HOLOGRAPHIC AURORA 2027',
      badgeBg: 'linear-gradient(135deg, rgba(192, 132, 252, 0.35), rgba(56, 189, 248, 0.35))',
      treeIcon: '💎✨🎆✨💎',
      textColor: '#ffffff',
      fromColor: '#c084fc',
    },
    p_galaxy: {
      bg: 'linear-gradient(135deg, rgba(5, 5, 26, 0.96) 0%, rgba(15, 23, 42, 0.96) 50%, rgba(30, 27, 75, 0.96) 100%)',
      accent: '#818cf8',
      secondaryAccent: '#c084fc',
      border: '2px solid rgba(129, 140, 248, 0.7)',
      boxShadow: '0 0 60px rgba(129, 140, 248, 0.6)',
      badge: '👑 VIP COSMIC GALAXY 2027',
      badgeBg: 'linear-gradient(135deg, rgba(129, 140, 248, 0.35), rgba(99, 102, 241, 0.35))',
      treeIcon: '🌌🚀🎆',
      textColor: '#f8fafc',
      fromColor: '#818cf8',
    },
    p_snowglobe: {
      bg: 'linear-gradient(135deg, rgba(4, 47, 46, 0.96) 0%, rgba(14, 116, 144, 0.96) 50%, rgba(21, 94, 117, 0.96) 100%)',
      accent: '#67e8f9',
      secondaryAccent: '#22d3ee',
      border: '2px solid rgba(103, 232, 249, 0.7)',
      boxShadow: '0 0 60px rgba(103, 232, 249, 0.6)',
      badge: '👑 VIP CRYSTAL DOME 2027',
      badgeBg: 'linear-gradient(135deg, rgba(103, 232, 249, 0.35), rgba(6, 182, 212, 0.35))',
      treeIcon: '🔮✨🎆',
      textColor: '#ffffff',
      fromColor: '#67e8f9',
    },
    p_fireworks: {
      bg: 'linear-gradient(135deg, rgba(45, 11, 46, 0.96) 0%, rgba(74, 4, 78, 0.96) 50%, rgba(112, 26, 117, 0.96) 100%)',
      accent: '#f43f5e',
      secondaryAccent: '#facc15',
      border: '2px solid rgba(244, 63, 94, 0.7)',
      boxShadow: '0 0 60px rgba(244, 63, 94, 0.6)',
      badge: '👑 VIP 2027 FIREWORKS SPECTACULAR',
      badgeBg: 'linear-gradient(135deg, rgba(244, 63, 94, 0.35), rgba(250, 204, 21, 0.35))',
      treeIcon: '🎆🌟2027🌟🎆',
      textColor: '#ffffff',
      fromColor: '#f43f5e',
    },
  }[card.theme || 'cyberpunk'] || {
    bg: 'linear-gradient(135deg, rgba(5, 11, 20, 0.95) 0%, rgba(8, 27, 41, 0.95) 50%, rgba(3, 45, 61, 0.95) 100%)',
    accent: '#00e5ff',
    secondaryAccent: '#ff007f',
    border: '2px solid rgba(0, 229, 255, 0.6)',
    boxShadow: '0 0 50px rgba(0, 229, 255, 0.45)',
    badge: '⚡ CYBERPUNK 3D NEW YEAR 2027',
    badgeBg: 'rgba(0, 229, 255, 0.2)',
    treeIcon: '🎆⚡',
    textColor: '#ffffff',
    fromColor: '#00e5ff',
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem 1rem',
      position: 'relative',
      overflow: 'hidden',
      width: '100%',
    }}>
      <style jsx global>{`
        @keyframes popOutWish {
          0% {
            transform: perspective(1200px) translateY(120px) scale(0.25) rotateX(35deg);
            opacity: 0;
          }
          70% {
            transform: perspective(1200px) translateY(-10px) scale(1.03) rotateX(-4deg);
            opacity: 1;
          }
          100% {
            transform: perspective(1200px) translateY(0) scale(1) rotateX(0deg);
            opacity: 1;
          }
        }
        @keyframes pulseGlow {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 15px rgba(0, 229, 255, 0.4)); }
          50% { transform: scale(1.05); filter: drop-shadow(0 0 30px rgba(0, 229, 255, 0.8)); }
        }
      `}</style>

      {/* TOP HEADER */}
      <div style={{ textAlign: 'center', zIndex: 5, marginBottom: '1rem', maxWidth: '640px', width: '100%' }}>
        <div style={{ marginBottom: '0.8rem' }}>
          <span style={{ 
            background: themeStyles.badgeBg, 
            color: themeStyles.accent, 
            border: themeStyles.border, 
            padding: '6px 18px', 
            borderRadius: '20px', 
            fontSize: '0.85rem', 
            fontWeight: 800, 
            letterSpacing: '1px',
            boxShadow: isPremiumCard ? '0 0 25px rgba(251, 191, 36, 0.5)' : 'none',
          }}>
            {isPremiumCard ? '👑 VIP $5 3D HOLIDAY EDITION' : themeStyles.badge}
          </span>
        </div>

        <h1 style={{ fontSize: '2.4rem', color: '#ffffff', margin: '0 0 0.3rem 0', lineHeight: 1.2 }}>
          {getRelationshipSubtitle()} <span style={{ color: themeStyles.accent }}>{card.to}</span>!
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 }}>
          Specially crafted with love by <strong style={{ color: '#ffffff' }}>{card.from}</strong>
        </p>
      </div>

      {/* MAIN 3D STAGE (ALWAYS CONTINUOUSLY MOUNTED & INTERACTIVE) */}
      <div
        ref={stageRef}
        style={{
        position: 'relative',
        width: '100%',
        maxWidth: '780px',
        height: '460px',
        borderRadius: '24px',
        background: 'rgba(0, 0, 0, 0.4)',
        border: themeStyles.border,
        boxShadow: themeStyles.boxShadow,
        overflow: 'hidden',
        margin: '0 auto',
      }}>
        {/* Three.js 3D Canvas */}
        <ThreeHolidayScene
          theme={card.theme}
          isOpen={isOpen}
          onOpenGift={handleOpen}
          interactive={true}
        />

        {/* UNOPENED STATE: ACTION PROMPT BUTTON */}
        {!isOpen && (
          <div style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            textAlign: 'center',
            width: '90%',
            maxWidth: '420px',
          }}>
            <button
              onClick={handleOpen}
              style={{
                width: '100%',
                background: themeStyles.accent,
                color: '#000000',
                fontWeight: 900,
                fontSize: '1.1rem',
                padding: '14px 28px',
                borderRadius: '35px',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                boxShadow: '0 4px 25px rgba(0,0,0,0.8), 0 0 25px ' + themeStyles.accent,
                animation: 'pulseGlow 2.5s infinite',
                transition: 'transform 0.2s',
              }}
            >
              <span>🎁 Tap to Open 3D & Pop Out Wish!</span>
            </button>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '0.5rem', textShadow: '0 2px 4px #000' }}>
              Drag anywhere to rotate 3D scene &bull; Click model to unwrap
            </div>
          </div>
        )}

        {/* OPENED STATE: 3D POP-OUT WISH CARD OVERLAY */}
        {isOpen && (
          <div style={{
            position: 'absolute',
            inset: '16px',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'auto',
          }}>
            <div style={{
              background: themeStyles.bg,
              border: themeStyles.border,
              boxShadow: themeStyles.boxShadow,
              backdropFilter: 'blur(16px)',
              borderRadius: '24px',
              padding: '2rem',
              maxWidth: '640px',
              width: '100%',
              maxHeight: '100%',
              overflowY: 'auto',
              position: 'relative',
              textAlign: 'center',
              animation: 'popOutWish 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}>
              {/* Fold back / Close Button */}
              <button
                onClick={handleClose}
                title="Fold back into 3D"
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '16px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✕
              </button>

              {/* Pop-Out Icon */}
              <div style={{ fontSize: '3.2rem', marginBottom: '0.5rem' }}>
                {themeStyles.treeIcon}
              </div>

              {/* Greeting */}
              <h2 style={{
                fontSize: '2rem',
                color: '#ffffff',
                lineHeight: 1.2,
                marginBottom: '0.3rem',
                textShadow: '0 2px 12px rgba(0,0,0,0.8)',
              }}>
                {getRelationshipGreeting()}
              </h2>

              <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '1.2rem' }}>
                Wishing You Health, Joy &amp; Success in 2027! 🎆
              </p>

              {/* Personalized Wish Quote Box */}
              <div style={{
                background: 'rgba(0, 0, 0, 0.6)',
                borderRadius: '16px',
                padding: '1.5rem',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                marginBottom: '1.5rem',
                textAlign: 'left',
                position: 'relative',
                boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.8)',
              }}>
                <span style={{ position: 'absolute', top: '8px', left: '12px', fontSize: '2rem', opacity: 0.25, color: themeStyles.accent }}>“</span>
                <p style={{
                  color: themeStyles.textColor,
                  fontSize: '1.15rem',
                  lineHeight: 1.7,
                  margin: 0,
                  padding: '0.3rem 0.8rem',
                  whiteSpace: 'pre-wrap',
                }}>
                  {card.message}
                </p>
                <div style={{ textAlign: 'right', marginTop: '1rem', paddingRight: '0.5rem' }}>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    With warm festive regards,
                  </p>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '1.25rem', fontWeight: 800, color: themeStyles.fromColor }}>
                    — {card.from} ❤️
                  </p>
                </div>
              </div>

              {/* Floating Action Buttons */}
              <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => playHolidayChimes()}
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    padding: '8px 18px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <span>🎵 Replay Chimes</span>
                </button>
                <button
                  onClick={handleDownloadVideo}
                  disabled={recordingSecLeft !== null}
                  style={{
                    background: themeStyles.accent,
                    color: '#000000',
                    border: 'none',
                    padding: '8px 18px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    cursor: recordingSecLeft !== null ? 'wait' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <span>
                    {recordingSecLeft !== null
                      ? `🎬 Recording Video (${recordingSecLeft}s)...`
                      : '🎬 Download 3D Card Video'}
                  </span>
                </button>
                <button
                  onClick={handleClose}
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    padding: '8px 18px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <span>🔄 Close & Re-open in 3D</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* VIRAL CALL TO ACTION: Create Your Own 3D Card */}
      <div style={{
        marginTop: '2rem',
        padding: '1.8rem',
        background: 'rgba(0, 0, 0, 0.65)',
        borderRadius: '20px',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        textAlign: 'center',
        maxWidth: '780px',
        width: '100%',
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
        zIndex: 5,
      }}>
        <h3 style={{ fontSize: '1.3rem', color: '#ffffff', marginBottom: '0.4rem' }}>
          Want to send an animated 3D New Year 2027 surprise to your friends?
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.2rem' }}>
          Create your own free 3D Three.js New Year card in seconds, download it as a video, or share it instantly on WhatsApp!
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
            boxShadow: '0 0 20px rgba(0, 229, 255, 0.4)',
          }}
        >
          <span>🎆 Create Your Free 3D New Year Card &rarr;</span>
        </Link>
      </div>
    </div>
  );
}
