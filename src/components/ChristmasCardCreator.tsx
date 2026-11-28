"use client";

import React, { useState, useEffect } from "react";
import { WishCardData, CardThemeType, encodeWishCard, isThemePremium } from "@/lib/wishCardCodec";
import ChristmasCardViewer from "@/components/ChristmasCardViewer";
import PaymentsLkModal from "@/components/PaymentsLkModal";
import ThreeHolidayScene from "@/components/ThreeHolidayScene";

const PRESET_MESSAGES = [
  {
    title: "✨ Joy & Blessings",
    text: "Wishing you a joyful and blessed Christmas! May peace, love, and laughter fill your home throughout the festive season and the coming New Year 2027!",
  },
  {
    title: "🥂 Warmth & Cozy Cheer",
    text: "May your holidays sparkle with moments of love, laughter, and goodwill. Wishing you a cozy Christmas surrounded by family and true friends!",
  },
  {
    title: "⚡ Tech & Networking Festive",
    text: "Merry Christmas! May your code compile on the first try, your network ping stay under 5ms, packet loss remain at zero, and your holidays be full of happiness!",
  },
  {
    title: "🌟 Success & Milestones",
    text: "Here is to celebrating another year of great memories, exciting milestones, and continuous growth. Wishing you a wonderful Christmas and a triumphant New Year 2027!",
  },
];

export interface ThemeOption {
  id: CardThemeType;
  name: string;
  badge: string;
  isPremium: boolean;
  price?: string;
  bg: string;
  accent: string;
  icon: string;
  desc: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  // --- 4 FREE CARDS ---
  {
    id: "cyberpunk",
    name: "Cyberpunk Neon",
    badge: "FREE",
    isPremium: false,
    bg: "linear-gradient(135deg, #050b14, #081b29, #032d3d)",
    accent: "#00e5ff",
    icon: "🎄⚡",
    desc: "Futuristic dark neon glow with 3D cyber grid",
  },
  {
    id: "snowy",
    name: "Winter Wonderland",
    badge: "FREE",
    isPremium: false,
    bg: "linear-gradient(135deg, #091226, #0e1e3e, #162a52)",
    accent: "#38bdf8",
    icon: "❄️🎄",
    desc: "Crisp frosty blue with 3D falling snowstorm",
  },
  {
    id: "golden",
    name: "Royal Golden",
    badge: "FREE",
    isPremium: false,
    bg: "linear-gradient(135deg, #140e03, #291c06, #3d2907)",
    accent: "#fbbf24",
    icon: "✨🎄✨",
    desc: "Warm luxury gold with 3D floating embers",
  },
  {
    id: "cozy",
    name: "Santa's Workshop",
    badge: "FREE",
    isPremium: false,
    bg: "linear-gradient(135deg, #1f0808, #381010, #4a1515)",
    accent: "#f87171",
    icon: "🎅🎁🎄",
    desc: "Classic crimson red with evergreen festive charm",
  },

  // --- 4 PREMIUM ($5) 3D CARDS ---
  {
    id: "p_aurora",
    name: "VIP Holographic Aurora",
    badge: "👑 PREMIUM $5",
    isPremium: true,
    price: "$5.00",
    bg: "linear-gradient(135deg, #110e2e, #2e1065, #4c1d95)",
    accent: "#c084fc",
    icon: "💎✨",
    desc: "Iridescent 3D rainbow aurora + diamond bursts",
  },
  {
    id: "p_galaxy",
    name: "Cosmic Galaxy & Cyber Santa",
    badge: "👑 PREMIUM $5",
    isPremium: true,
    price: "$5.00",
    bg: "linear-gradient(135deg, #05051a, #0f172a, #1e1b4b)",
    accent: "#818cf8",
    icon: "🌌🚀",
    desc: "3D celestial orbit rings & swirling nebula",
  },
  {
    id: "p_snowglobe",
    name: "Enchanted 3D Crystal Snowglobe",
    badge: "👑 PREMIUM $5",
    isPremium: true,
    price: "$5.00",
    bg: "linear-gradient(135deg, #042f2e, #0e7490, #155e75)",
    accent: "#67e8f9",
    icon: "🔮❄️",
    desc: "Realistic 3D glass sphere with mini tree & vortex",
  },
  {
    id: "p_fireworks",
    name: "Grand New Year Fireworks Spectacular",
    badge: "👑 PREMIUM $5",
    isPremium: true,
    price: "$5.00",
    bg: "linear-gradient(135deg, #2d0b2e, #4a044e, #701a75)",
    accent: "#f43f5e",
    icon: "🎆🌟",
    desc: "Explosive multi-stage 3D particle fireworks",
  },
];

export default function ChristmasCardCreator() {
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState(PRESET_MESSAGES[0].text);
  const [theme, setTheme] = useState<CardThemeType>("cyberpunk");
  const [music, setMusic] = useState(true);

  // Unlocked premium themes state
  const [unlockedThemes, setUnlockedThemes] = useState<{ [key: string]: string }>({});
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Sharing helpers
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://netcad.company");
  const [previewTab, setPreviewTab] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
      // Check if redirected back from Payments.lk payment
      const params = new URLSearchParams(window.location.search);
      const paid = params.get("paid");
      const paidTheme = params.get("theme") as CardThemeType;
      const ref = params.get("ref");
      if (paid === "1" && paidTheme) {
        setUnlockedThemes((prev) => ({ ...prev, [paidTheme]: ref || "PAID" }));
        setTheme(paidTheme);
      }
    }
  }, []);

  const currentThemeObj = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];
  const isSelectedThemePremium = currentThemeObj.isPremium;
  const isSelectedThemeUnlocked = !isSelectedThemePremium || !!unlockedThemes[theme];

  // Compute card code & URL
  const cardData: WishCardData = {
    to: to.trim() || "Dear Friend",
    from: from.trim() || "Someone Special",
    message: message.trim() || PRESET_MESSAGES[0].text,
    theme,
    music,
    isPremium: isSelectedThemePremium,
    paidRef: unlockedThemes[theme],
  };

  const cardCode = encodeWishCard(cardData);
  const shareUrl = `${origin}/christmas?c=${cardCode}`;

  // WhatsApp share URL
  const cleanPhone = whatsappPhone.replace(/[^0-9]/g, "");
  const whatsappShareText = `🎄🎁 Hey ${cardData.to}! I created a special 3D Christmas surprise card for you! Tap to unwrap your 3D gift and hear the holiday chimes:\n\n${shareUrl}\n\n— From ${cardData.from} ❤️`;
  const whatsappUrl = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(whatsappShareText)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappShareText)}`;

  // Email share URL
  const emailSubject = `🎄 Christmas 3D Surprise For You, ${cardData.to}!`;
  const emailBody = `Hey ${cardData.to},\n\nI made a special interactive 3D holiday card just for you! Tap the link below to unwrap your 3D gift box and hear festive holiday chimes:\n\n${shareUrl}\n\nWarmest holiday wishes,\n${cardData.from}`;
  const mailtoUrl = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2800);
    } catch {
      alert("Failed to copy link automatically. Please copy the URL manually.");
    }
  };

  const handlePaymentSuccess = (paymentRef: string) => {
    setUnlockedThemes((prev) => ({ ...prev, [theme]: paymentRef }));
    setShowPaymentModal(false);
  };

  return (
    <div style={{ maxWidth: '1060px', margin: '0 auto', padding: '1rem', width: '100%' }}>
      {/* Top Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 229, 255, 0.12)', border: '1px solid rgba(0, 229, 255, 0.3)', padding: '6px 18px', borderRadius: '30px', color: '#00e5ff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1rem' }}>
          <span>🎄 3D THREE.JS HOLIDAY STUDIO 2026</span>
        </div>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.8rem', lineHeight: 1.2 }}>
          Send a Viral <span style={{ color: 'var(--accent)' }}>3D Animated Christmas Card</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '680px', margin: '0 auto', lineHeight: 1.6 }}>
          Choose between <strong>4 Free Animated Cards</strong> or unlock <strong>Exclusive $5 VIP 3D Cards</strong> with Three.js particle dynamics, powered by Payments.lk.
        </p>

        {/* View Switcher: Edit vs Preview */}
        <div style={{ display: 'inline-flex', background: 'rgba(255, 255, 255, 0.06)', padding: '4px', borderRadius: '12px', marginTop: '1.5rem', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <button
            onClick={() => setPreviewTab('edit')}
            style={{
              padding: '8px 24px',
              borderRadius: '8px',
              border: 'none',
              background: previewTab === 'edit' ? 'var(--accent)' : 'transparent',
              color: previewTab === 'edit' ? '#000000' : '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            ✏️ Design Card
          </button>
          <button
            onClick={() => setPreviewTab('preview')}
            style={{
              padding: '8px 24px',
              borderRadius: '8px',
              border: 'none',
              background: previewTab === 'preview' ? 'var(--accent)' : 'transparent',
              color: previewTab === 'preview' ? '#000000' : '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            👁️ Test 3D Recipient View
          </button>
        </div>
      </div>

      {previewTab === 'preview' ? (
        /* LIVE RECIPIENT PREVIEW */
        <div style={{
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '24px',
          border: '1px solid rgba(0, 229, 255, 0.3)',
          padding: '1rem',
          boxShadow: '0 0 40px rgba(0, 229, 255, 0.15)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 1rem 1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              👁️ Previewing as Recipient (<strong style={{ color: '#00e5ff' }}>{cardData.to}</strong>) &bull; Theme: <strong style={{ color: currentThemeObj.accent }}>{currentThemeObj.name}</strong>
            </span>
            <button
              onClick={() => setPreviewTab('edit')}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                padding: '4px 12px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              Back to Editor &rarr;
            </button>
          </div>
          <ChristmasCardViewer card={cardData} />
        </div>
      ) : (
        /* CARD EDITOR & SHARING HUB */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '2rem' }}>
          {/* LEFT COLUMN: DESIGN CONTROLS */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(12px)',
            borderRadius: '20px',
            border: '1px solid var(--glass-border)',
            padding: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.3rem', color: '#ffffff', margin: 0 }}>
                  1. Choose Your 3D Card
                </h2>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  4 Free &bull; 4 VIP ($5)
                </span>
              </div>

              {/* SECTION: 4 FREE THEMES */}
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.5rem', letterSpacing: '0.5px' }}>
                ✨ 4 FREE 3D ANIMATED THEMES
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {THEME_OPTIONS.filter((t) => !t.isPremium).map((t) => {
                  const isSelected = theme === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      role="button"
                      tabIndex={0}
                      style={{
                        background: t.bg,
                        borderRadius: '12px',
                        padding: '0.9rem',
                        cursor: 'pointer',
                        border: isSelected ? `2px solid ${t.accent}` : '1px solid rgba(255, 255, 255, 0.1)',
                        boxShadow: isSelected ? `0 0 16px ${t.accent}66` : 'none',
                        transition: 'all 0.2s ease',
                        outline: 'none',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ fontSize: '1.3rem' }}>{t.icon}</span>
                        <span style={{ fontSize: '0.7rem', background: 'rgba(255, 255, 255, 0.15)', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>
                          {t.badge}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#ffffff' }}>
                        {t.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.2rem', lineHeight: 1.3 }}>
                        {t.desc}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* SECTION: 4 PREMIUM ($5) THEMES */}
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.5rem', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>👑 4 PREMIUM 3D THREE.JS THEMES ($5 EACH)</span>
                <span style={{ fontSize: '0.7rem', color: '#f59e0b', background: 'rgba(251, 191, 36, 0.15)', padding: '2px 8px', borderRadius: '10px' }}>
                  Payments.lk
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {THEME_OPTIONS.filter((t) => t.isPremium).map((t) => {
                  const isSelected = theme === t.id;
                  const isUnlocked = !!unlockedThemes[t.id];
                  return (
                    <div
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      role="button"
                      tabIndex={0}
                      style={{
                        background: t.bg,
                        borderRadius: '12px',
                        padding: '0.9rem',
                        cursor: 'pointer',
                        border: isSelected ? `2px solid ${t.accent}` : '1px solid rgba(251, 191, 36, 0.3)',
                        boxShadow: isSelected ? `0 0 20px ${t.accent}77` : '0 0 10px rgba(0,0,0,0.4)',
                        transition: 'all 0.2s ease',
                        outline: 'none',
                        position: 'relative',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ fontSize: '1.3rem' }}>{t.icon}</span>
                        <span style={{
                          fontSize: '0.7rem',
                          background: isUnlocked ? '#10b981' : 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                          color: '#000',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontWeight: 800,
                        }}>
                          {isUnlocked ? '✓ UNLOCKED' : t.badge}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#ffffff' }}>
                        {t.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#cbd5e1', marginTop: '0.2rem', lineHeight: 1.3 }}>
                        {t.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recipient & Message Inputs */}
            <h2 style={{ fontSize: '1.3rem', color: '#ffffff', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', marginTop: '0.5rem', margin: 0 }}>
              2. Personalize Your Greeting
            </h2>

            {/* Recipient Name Input */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                Recipient Name (Who is this for?) *
              </label>
              <input
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="e.g. Sarah, Alex, Mom & Dad, My Team"
                maxLength={40}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Sender Name Input */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                Your Name (From) *
              </label>
              <input
                type="text"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="e.g. Sithija, Your Best Friend, Secret Santa"
                maxLength={40}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Preset Message Buttons */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                Quick Preset Messages:
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {PRESET_MESSAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMessage(preset.text)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: 'var(--text-secondary)',
                      padding: '5px 10px',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Textarea */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                Your Custom Message *
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={400}
                placeholder="Write your heartfelt holiday thoughts here..."
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  lineHeight: 1.5,
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
              <div style={{ textAlign: 'right', fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                {message.length}/400 characters
              </div>
            </div>

            {/* Festive chime toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.2rem' }}>
              <input
                type="checkbox"
                id="music-toggle"
                checked={music}
                onChange={(e) => setMusic(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent)', cursor: 'pointer' }}
              />
              <label htmlFor="music-toggle" style={{ fontSize: '0.9rem', color: '#ffffff', cursor: 'pointer' }}>
                Play festive holiday music box chimes when unwrapped 🔔
              </label>
            </div>
          </div>

          {/* RIGHT COLUMN: 3D LIVE PREVIEW & SHARING SUITE */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(12px)',
            borderRadius: '20px',
            border: '1px solid var(--glass-border)',
            padding: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}>
            {/* MINI THREE.JS 3D CANVAS PREVIEW */}
            <div style={{
              background: 'rgba(0, 0, 0, 0.45)',
              borderRadius: '16px',
              border: isSelectedThemePremium ? '1px solid rgba(251, 191, 36, 0.4)' : '1px solid rgba(0, 229, 255, 0.25)',
              overflow: 'hidden',
              position: 'relative',
              height: '240px',
            }}>
              <div style={{ position: 'absolute', top: '10px', left: '12px', zIndex: 10 }}>
                <span style={{
                  background: isSelectedThemePremium ? 'rgba(251, 191, 36, 0.2)' : 'rgba(0, 229, 255, 0.15)',
                  border: isSelectedThemePremium ? '1px solid #fbbf24' : '1px solid #00e5ff',
                  color: isSelectedThemePremium ? '#fbbf24' : '#00e5ff',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '12px',
                }}>
                  3D THREE.JS LIVE PREVIEW
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '8px', right: '12px', zIndex: 10, fontSize: '0.7rem', color: '#94a3b8' }}>
                Drag to rotate 3D box 🔄
              </div>
              <ThreeHolidayScene theme={theme} isOpen={false} interactive={true} />
            </div>

            {/* UNLOCK NOTICE IF PREMIUM SELECTED */}
            {isSelectedThemePremium && !isSelectedThemeUnlocked ? (
              <div style={{
                background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.15), rgba(245, 158, 11, 0.05))',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                borderRadius: '16px',
                padding: '1.4rem',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>
                  👑🔒
                </div>
                <h3 style={{ fontSize: '1.2rem', color: '#fbbf24', margin: '0 0 0.4rem 0' }}>
                  {currentThemeObj.name} is a VIP $5 Card
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', margin: '0 0 1.2rem 0' }}>
                  Unlock ultra-dense 3D Three.js particle dynamics, celestial animations, and high-fidelity chimes with Payments.lk.
                </p>
                <button
                  onClick={() => setShowPaymentModal(true)}
                  style={{
                    background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                    color: '#000000',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    padding: '12px 24px',
                    borderRadius: '24px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 20px rgba(251, 191, 36, 0.4)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>🔒 Unlock with Payments.lk ($5.00)</span>
                </button>
              </div>
            ) : (
              /* SHARING HUB */
              <>
                <h2 style={{ fontSize: '1.3rem', color: '#ffffff', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', margin: 0 }}>
                  3. Share Your Gift Card
                </h2>

                {/* Generated Link Box */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                    Direct Shareable Link
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(0, 0, 0, 0.6)',
                        border: '1px solid rgba(0, 229, 255, 0.3)',
                        color: '#38bdf8',
                        fontSize: '0.85rem',
                        fontFamily: 'monospace',
                        outline: 'none',
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      style={{
                        background: copied ? '#10b981' : 'var(--accent)',
                        color: '#000000',
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0 16px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {copied ? '✓ Copied!' : '📋 Copy'}
                    </button>
                  </div>
                  {copied && (
                    <p style={{ color: '#10b981', fontSize: '0.8rem', marginTop: '0.4rem', fontWeight: 600 }}>
                      ✓ Link copied to clipboard! Paste it anywhere to share the holiday surprise!
                    </p>
                  )}
                </div>

                {/* WHATSAPP ONE-CLICK SHARING */}
                <div style={{
                  background: 'rgba(37, 211, 102, 0.08)',
                  border: '1px solid rgba(37, 211, 102, 0.3)',
                  borderRadius: '16px',
                  padding: '1.2rem',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>🟢</span>
                    <span style={{ fontWeight: 800, color: '#25d366', fontSize: '1rem' }}>
                      Share on WhatsApp
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.8rem' }}>
                    Send directly into any WhatsApp chat or group. Recipient can unwrap it in full 3D!
                  </p>

                  <div style={{ marginBottom: '0.8rem' }}>
                    <input
                      type="tel"
                      placeholder="Optional: Phone # with country code (e.g. 94771234567)"
                      value={whatsappPhone}
                      onChange={(e) => setWhatsappPhone(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        background: 'rgba(0, 0, 0, 0.5)',
                        border: '1px solid rgba(37, 211, 102, 0.3)',
                        color: '#ffffff',
                        fontSize: '0.85rem',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.6rem',
                      background: '#25d366',
                      color: '#000000',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      padding: '10px 18px',
                      borderRadius: '10px',
                      textDecoration: 'none',
                      boxShadow: '0 4px 15px rgba(37, 211, 102, 0.3)',
                      transition: 'transform 0.2s',
                    }}
                  >
                    <span>🚀 Send via WhatsApp</span>
                  </a>
                </div>

                {/* EMAIL ONE-CLICK SHARING */}
                <div style={{
                  background: 'rgba(56, 189, 248, 0.08)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '16px',
                  padding: '1.2rem',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>✉️</span>
                    <span style={{ fontWeight: 800, color: '#38bdf8', fontSize: '1rem' }}>
                      Send via Email
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.8rem' }}>
                    Send a personalized holiday greeting email directly to your friend&apos;s inbox.
                  </p>

                  <div style={{ marginBottom: '0.8rem' }}>
                    <input
                      type="email"
                      placeholder="Recipient Email (e.g. friend@example.com)"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        background: 'rgba(0, 0, 0, 0.5)',
                        border: '1px solid rgba(56, 189, 248, 0.3)',
                        color: '#ffffff',
                        fontSize: '0.85rem',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <a
                    href={mailtoUrl}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.6rem',
                      background: '#38bdf8',
                      color: '#000000',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      padding: '10px 18px',
                      borderRadius: '10px',
                      textDecoration: 'none',
                      boxShadow: '0 4px 15px rgba(56, 189, 248, 0.3)',
                      transition: 'transform 0.2s',
                    }}
                  >
                    <span>💌 Open in Email Client</span>
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PAYMENTS.LK CHECKOUT MODAL */}
      {showPaymentModal && (
        <PaymentsLkModal
          theme={theme}
          themeName={currentThemeObj.name}
          themeIcon={currentThemeObj.icon}
          to={to || 'Your Friend'}
          from={from || 'You'}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
