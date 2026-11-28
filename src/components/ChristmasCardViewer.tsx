"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WishCardData, isThemePremium } from "@/lib/wishCardCodec";
import { playHolidayChimes } from "@/lib/christmasAudio";
import ThreeHolidayScene from "@/components/ThreeHolidayScene";

interface ChristmasCardViewerProps {
  card: WishCardData;
}

export default function ChristmasCardViewer({ card }: ChristmasCardViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const isPremiumCard = card.isPremium || isThemePremium(card.theme);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);

    if (card.music !== false) {
      setIsAudioPlaying(true);
      playHolidayChimes();
    }
  };

  // Theme styling definitions for all 8 themes
  const themeStyles = {
    // 4 Free themes
    cyberpunk: {
      bg: 'linear-gradient(135deg, #050b14 0%, #081b29 50%, #032d3d 100%)',
      accent: '#00e5ff',
      secondaryAccent: '#ff007f',
      border: '1px solid rgba(0, 229, 255, 0.4)',
      boxShadow: '0 0 35px rgba(0, 229, 255, 0.35)',
      badge: '⚡ CYBERPUNK 3D HOLIDAY',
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
      badge: '❄️ 3D WINTER WONDERLAND',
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
      badge: '✨ 3D ROYAL GOLDEN HOLIDAY',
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
      badge: '🎅 3D SANTA’S WORKSHOP',
      badgeBg: 'rgba(248, 113, 113, 0.15)',
      treeIcon: '🎅🎁🎄',
      textColor: '#fef2f2',
      fromColor: '#f87171',
    },

    // 4 Premium ($5) VIP themes
    p_aurora: {
      bg: 'linear-gradient(135deg, #110e2e 0%, #2e1065 50%, #4c1d95 100%)',
      accent: '#c084fc',
      secondaryAccent: '#38bdf8',
      border: '1px solid rgba(192, 132, 252, 0.5)',
      boxShadow: '0 0 45px rgba(192, 132, 252, 0.45)',
      badge: '👑 VIP HOLOGRAPHIC AURORA 3D',
      badgeBg: 'linear-gradient(135deg, rgba(192, 132, 252, 0.3), rgba(56, 189, 248, 0.3))',
      treeIcon: '💎✨🎄✨💎',
      textColor: '#ffffff',
      fromColor: '#c084fc',
    },
    p_galaxy: {
      bg: 'linear-gradient(135deg, #05051a 0%, #0f172a 50%, #1e1b4b 100%)',
      accent: '#818cf8',
      secondaryAccent: '#c084fc',
      border: '1px solid rgba(129, 140, 248, 0.5)',
      boxShadow: '0 0 45px rgba(129, 140, 248, 0.45)',
      badge: '👑 VIP COSMIC GALAXY 3D',
      badgeBg: 'linear-gradient(135deg, rgba(129, 140, 248, 0.3), rgba(99, 102, 241, 0.3))',
      treeIcon: '🌌🚀🎄',
      textColor: '#f8fafc',
      fromColor: '#818cf8',
    },
    p_snowglobe: {
      bg: 'linear-gradient(135deg, #042f2e 0%, #0e7490 50%, #155e75 100%)',
      accent: '#67e8f9',
      secondaryAccent: '#22d3ee',
      border: '1px solid rgba(103, 232, 249, 0.5)',
      boxShadow: '0 0 45px rgba(103, 232, 249, 0.45)',
      badge: '👑 VIP CRYSTAL SNOWGLOBE 3D',
      badgeBg: 'linear-gradient(135deg, rgba(103, 232, 249, 0.3), rgba(6, 182, 212, 0.3))',
      treeIcon: '🔮❄️🎄',
      textColor: '#ffffff',
      fromColor: '#67e8f9',
    },
    p_fireworks: {
      bg: 'linear-gradient(135deg, #2d0b2e 0%, #4a044e 50%, #701a75 100%)',
      accent: '#f43f5e',
      secondaryAccent: '#facc15',
      border: '1px solid rgba(244, 63, 94, 0.5)',
      boxShadow: '0 0 45px rgba(244, 63, 94, 0.45)',
      badge: '👑 VIP SPECTACULAR FIREWORKS 3D',
      badgeBg: 'linear-gradient(135deg, rgba(244, 63, 94, 0.3), rgba(250, 204, 21, 0.3))',
      treeIcon: '🎆🌟🎄🌟🎆',
      textColor: '#ffffff',
      fromColor: '#f43f5e',
    },
  }[card.theme || 'cyberpunk'] || {
    bg: 'linear-gradient(135deg, #050b14 0%, #081b29 50%, #032d3d 100%)',
    accent: '#00e5ff',
    secondaryAccent: '#ff007f',
    border: '1px solid rgba(0, 229, 255, 0.4)',
    boxShadow: '0 0 35px rgba(0, 229, 255, 0.35)',
    badge: '⚡ CYBERPUNK 3D HOLIDAY',
    badgeBg: 'rgba(0, 229, 255, 0.15)',
    treeIcon: '🎄⚡',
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
      padding: '2rem 1rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <style jsx global>{`
        @keyframes cardUnfold {
          0% { transform: scale(0.8) translateY(30px); opacity: 0; }
          60% { transform: scale(1.02) translateY(-4px); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes popSparkle {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.3); opacity: 1; }
          100% { transform: scale(1); opacity: 0.9; }
        }
      `}</style>

      {/* STATE 1: UNOPENED 3D MYSTERY GIFT BOX */}
      {!isOpen ? (
        <div style={{ textAlign: 'center', zIndex: 2, maxWidth: '620px', width: '100%', padding: '1rem' }}>
          {/* Badge */}
          <div style={{ marginBottom: '1.2rem' }}>
            <span style={{ 
              background: themeStyles.badgeBg, 
              color: themeStyles.accent, 
              border: themeStyles.border, 
              padding: '6px 18px', 
              borderRadius: '20px', 
              fontSize: '0.85rem', 
              fontWeight: 800, 
              letterSpacing: '1px',
              boxShadow: isPremiumCard ? '0 0 20px rgba(251, 191, 36, 0.4)' : 'none',
            }}>
              {isPremiumCard ? '👑 VIP $5 3D HOLIDAY EDITION' : themeStyles.badge}
            </span>
          </div>

          <h1 style={{ fontSize: '2.5rem', color: '#ffffff', marginBottom: '0.4rem', lineHeight: 1.2 }}>
            A 3D Christmas Wish For <span style={{ color: themeStyles.accent }}>{card.to}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
            Specially crafted by <strong style={{ color: '#ffffff' }}>{card.from}</strong>
          </p>

          {/* THREE.JS INTERACTIVE 3D GIFT BOX SCENE */}
          <div style={{
            height: '380px',
            width: '100%',
            maxWidth: '480px',
            margin: '0 auto',
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: themeStyles.border,
            boxShadow: themeStyles.boxShadow,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <ThreeHolidayScene
              theme={card.theme}
              isOpen={isOpen}
              onOpenGift={handleOpen}
              interactive={true}
            />

            {/* Tap to unwrap action bar */}
            <div 
              onClick={handleOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleOpen()}
              style={{
                position: 'absolute',
                bottom: '18px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: themeStyles.accent,
                color: '#000000',
                fontWeight: 800,
                fontSize: '1rem',
                padding: '10px 24px',
                borderRadius: '30px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                zIndex: 20,
                userSelect: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              <span>🎁 Tap Box to Unwrap in 3D!</span>
            </div>
          </div>

          <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            ✨ Interactive Three.js 3D animation &bull; Drag to tilt the 3D box &bull; Holiday music chime
          </p>
        </div>
      ) : (
        /* STATE 2: OPENED INTERACTIVE 3D WISH CARD */
        <div style={{ 
          maxWidth: '720px', 
          width: '100%', 
          zIndex: 2, 
          animation: 'cardUnfold 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards' 
        }}>
          {/* Background 3D scene continuous celebration */}
          <div style={{ height: '180px', width: '100%', marginBottom: '-50px', position: 'relative', zIndex: 1 }}>
            <ThreeHolidayScene theme={card.theme} isOpen={true} interactive={false} />
          </div>

          <div style={{
            background: themeStyles.bg,
            borderRadius: '24px',
            padding: '3rem 2.5rem',
            border: themeStyles.border,
            boxShadow: themeStyles.boxShadow,
            position: 'relative',
            textAlign: 'center',
            zIndex: 2,
          }}>
            {/* Theme Badge */}
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ 
                background: themeStyles.badgeBg, 
                color: themeStyles.accent, 
                border: themeStyles.border, 
                padding: '6px 18px', 
                borderRadius: '20px', 
                fontSize: '0.8rem', 
                fontWeight: 800, 
                letterSpacing: '1px' 
              }}>
                {themeStyles.badge}
              </span>
            </div>

            {/* Tree Icon & Sparkles */}
            <div style={{ fontSize: '3.6rem', marginBottom: '0.8rem', animation: 'popSparkle 0.6s ease' }}>
              {themeStyles.treeIcon}
            </div>

            {/* Main Greeting */}
            <h1 style={{ 
              fontSize: '2.6rem', 
              color: '#ffffff', 
              lineHeight: 1.2, 
              marginBottom: '0.4rem',
              textShadow: '0 2px 10px rgba(0,0,0,0.8)' 
            }}>
              Merry Christmas, <span style={{ color: themeStyles.accent }}>{card.to}</span>!
            </h1>

            <p style={{ 
              fontSize: '1.1rem', 
              color: 'rgba(255, 255, 255, 0.75)', 
              marginBottom: '2rem',
              letterSpacing: '0.5px'
            }}>
              & A Prosperous New Year 2027! 🌟
            </p>

            {/* Personalized Message Card Box */}
            <div style={{
              background: 'rgba(0, 0, 0, 0.5)',
              borderRadius: '16px',
              padding: '2rem',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              marginBottom: '2rem',
              textAlign: 'left',
              position: 'relative',
              boxShadow: 'inset 0 2px 12px rgba(0,0,0,0.7)',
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

            {/* Replay Chime Button */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => playHolidayChimes()}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  padding: '10px 22px',
                  borderRadius: '24px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span>🎵 Replay Holiday Chimes</span>
              </button>
            </div>
          </div>

          {/* VIRAL CALL TO ACTION: Create Your Own 3D Card */}
          <div style={{
            marginTop: '2rem',
            padding: '2rem',
            background: 'rgba(0, 0, 0, 0.65)',
            borderRadius: '20px',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
          }}>
            <h3 style={{ fontSize: '1.35rem', color: '#ffffff', marginBottom: '0.4rem' }}>
              Want to send a 3D animated holiday surprise to your friends?
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Create your own free 3D Three.js Christmas card in seconds and share it instantly on WhatsApp or Email!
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
              <span>🎄 Create Your Free 3D Christmas Card &rarr;</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
