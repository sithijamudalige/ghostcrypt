"use client";

import React, { useState, useEffect, useRef } from "react";
import { WishCardData, CardThemeType, RelationshipType, encodeWishCard, isThemePremium } from "@/lib/wishCardCodec";
import { recordWishCardVideo } from "@/lib/cardVideoExporter";
import ChristmasCardViewer from "@/components/ChristmasCardViewer";
import DodoCheckoutModal from "@/components/DodoCheckoutModal";
import ThreeHolidayScene from "@/components/ThreeHolidayScene";

export interface RelationshipOption {
  id: RelationshipType;
  title: string;
  icon: string;
  placeholder: string;
  presets: Array<{ title: string; text: string }>;
}

export const RELATIONSHIPS: RelationshipOption[] = [
  {
    id: "friend",
    title: "Friend",
    icon: "👫",
    placeholder: "e.g. Alex, Sarah, My Bestie",
    presets: [
      {
        title: "✨ Dearest Friend",
        text: "To my dearest friend, having you in my life is one of my greatest blessings. Wishing you a Christmas filled with endless laughter, great memories, and unshakeable peace!",
      },
      {
        title: "🥂 Cheers to Friendship",
        text: "Merry Christmas to my best friend! Thank you for always having my back and sharing unforgettable adventures. May this festive season bring you all the happiness you deserve!",
      },
      {
        title: "⚡ Techie Friend",
        text: "Merry Christmas, buddy! May your code compile on the first try, your latency stay at zero, and your holiday be loaded with good food, happiness, and high frame rates!",
      },
    ],
  },
  {
    id: "love",
    title: "Love & Romance",
    icon: "❤️",
    placeholder: "e.g. My Love, Sweetheart, Darling",
    presets: [
      {
        title: "💖 My One & Only",
        text: "To my one and only love, you make every single day of my life feel magical. Wishing you a warm and cozy Christmas wrapped in my endless love and tenderness!",
      },
      {
        title: "✨ Soulmate Christmas",
        text: "Merry Christmas, sweetheart! The best holiday gift I could ever ask for is having you in my arms. Here is to celebrating our love this Christmas and for all the years ahead!",
      },
      {
        title: "🌟 Warmest Embrace",
        text: "To my beloved, every snowfall and twinkle of holiday lights reminds me of the sparkle in your eyes. Merry Christmas to the love of my life!",
      },
    ],
  },
  {
    id: "family",
    title: "Family",
    icon: "🏡",
    placeholder: "e.g. Mom & Dad, Beloved Family, Bro",
    presets: [
      {
        title: "🏡 Home & Warmth",
        text: "To my beloved family, may our home be filled with the warmth of love, good health, and peace this Christmas. Thank you for always being my rock and endless support!",
      },
      {
        title: "🌟 Cherished Traditions",
        text: "Merry Christmas to the greatest family in the world! Grateful for our cherished traditions, joyful dinner table laughter, and the unconditional love we share together!",
      },
      {
        title: "🙏 Blessings & Health",
        text: "Wishing my wonderful family a blessed holiday season and a healthy, prosperous New Year 2027. Sending my deepest love across the miles!",
      },
    ],
  },
  {
    id: "colleague",
    title: "Colleague / Work",
    icon: "💼",
    placeholder: "e.g. Teammate, Mentor, Partner",
    presets: [
      {
        title: "💼 Season's Greetings",
        text: "To my valued colleague, it has been an absolute honor collaborating with you this year! Wishing you a relaxing holiday with loved ones and a triumphant New Year 2027!",
      },
      {
        title: "🚀 Success & Teamwork",
        text: "Happy Holidays to an inspiring teammate! Thank you for your dedication and great partnership. Here is to celebrating our milestones and achieving even bigger goals together!",
      },
      {
        title: "✨ Well-Deserved Rest",
        text: "Merry Christmas! Wishing you well-deserved rest, joy, and rejuvenation over the holiday break. Looking forward to another brilliant year ahead!",
      },
    ],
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
    icon: "❄️⛄",
    desc: "Animated 3D Snowman with hat, scarf & snowstorm",
  },
  {
    id: "golden",
    name: "Royal Golden",
    badge: "FREE",
    isPremium: false,
    bg: "linear-gradient(135deg, #140e03, #291c06, #3d2907)",
    accent: "#fbbf24",
    icon: "👑✨",
    desc: "3D Royal Treasure Chest opening with gold coins",
  },
  {
    id: "cozy",
    name: "Santa's Workshop",
    badge: "FREE",
    isPremium: false,
    bg: "linear-gradient(135deg, #1f0808, #381010, #4a1515)",
    accent: "#f87171",
    icon: "🎅🎁",
    desc: "3D Pine Christmas Tree with baubles & presents",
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
    desc: "Faceted 3D Crystal Diamond & 3 golden gyro rings",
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
    desc: "3D Cyber Sleigh flying in a 900-star spiral galaxy",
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
    desc: "Glass snowglobe with pine tree, cabin & blizzard",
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
    desc: "3D Particle Fireworks rockets & glowing 2027 sign",
  },
];

export default function ChristmasCardCreator() {
  const [relationship, setRelationship] = useState<RelationshipType>("friend");
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState(RELATIONSHIPS[0].presets[0].text);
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
  const [recordingSecLeft, setRecordingSecLeft] = useState<number | null>(null);
  const previewBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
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

  const currentRelObj = RELATIONSHIPS.find((r) => r.id === relationship) || RELATIONSHIPS[0];
  const currentThemeObj = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];
  const isSelectedThemePremium = currentThemeObj.isPremium;
  const isSelectedThemeUnlocked = !isSelectedThemePremium || !!unlockedThemes[theme];

  const handleSelectRelationship = (relId: RelationshipType) => {
    setRelationship(relId);
    const target = RELATIONSHIPS.find((r) => r.id === relId);
    if (target && target.presets[0]) {
      setMessage(target.presets[0].text);
    }
  };

  // Compute card code & URL
  const cardData: WishCardData = {
    to: to.trim() || currentRelObj.title,
    from: from.trim() || "Someone Special",
    message: message.trim() || currentRelObj.presets[0].text,
    theme,
    relationship,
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
  const emailBody = `Hey ${cardData.to},\n\nI made a special interactive 3D holiday card just for you!\n\nOpen your 3D holiday gift box here:\n${shareUrl}\n\nWarmest holiday wishes,\n${cardData.from}`;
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

  const handleDownloadVideo = async () => {
    if (recordingSecLeft !== null) return;
    const canvas = previewBoxRef.current?.querySelector("canvas.netcad-three-canvas") as HTMLCanvasElement | null;
    if (!canvas) {
      alert("3D preview is still loading. Please try again in a moment.");
      return;
    }
    try {
      setRecordingSecLeft(6);
      await recordWishCardVideo(canvas, cardData, (sec) => setRecordingSecLeft(sec));
    } catch (err: any) {
      alert(err?.message || "Could not export video on this browser.");
    } finally {
      setRecordingSecLeft(null);
    }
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
          Choose your relationship, select from <strong>4 Free Animated Cards</strong> or unlock <strong>Exclusive $5 VIP 3D Cards</strong>, powered by Dodo Payments.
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
              👁️ Previewing as Recipient (<strong style={{ color: '#00e5ff' }}>{cardData.to}</strong> &bull; {currentRelObj.icon} {currentRelObj.title}) &bull; Theme: <strong style={{ color: currentThemeObj.accent }}>{currentThemeObj.name}</strong>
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
            {/* 1. RELATIONSHIP CATEGORY SELECTOR (Friend, Love, Family, Colleague) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', marginBottom: '0.9rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: '#ffffff', margin: 0 }}>
                  1. Who is this wish for?
                </h2>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  4 Relationship Types
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                {RELATIONSHIPS.map((rel) => {
                  const isSelected = relationship === rel.id;
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => handleSelectRelationship(rel.id)}
                      style={{
                        padding: '10px 4px',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid var(--accent)' : '1px solid rgba(255, 255, 255, 0.12)',
                        background: isSelected ? 'rgba(0, 229, 255, 0.15)' : 'rgba(0, 0, 0, 0.4)',
                        color: isSelected ? '#00e5ff' : '#cbd5e1',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ fontSize: '1.3rem', marginBottom: '2px' }}>{rel.icon}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: isSelected ? 800 : 600 }}>{rel.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. CHOOSE 3D CARD THEME */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: '#ffffff', margin: 0 }}>
                  2. Choose Your 3D Card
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
                  Dodo Payments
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

            {/* 3. RECIPIENT & PERSONALIZED GREETING */}
            <h2 style={{ fontSize: '1.25rem', color: '#ffffff', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', marginTop: '0.3rem', margin: 0 }}>
              3. Personalize Your Greeting
            </h2>

            {/* Recipient Name Input */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                Recipient Name ({currentRelObj.icon} {currentRelObj.title}) *
              </label>
              <input
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder={currentRelObj.placeholder}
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

            {/* Preset Message Buttons based on Selected Relationship */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                {currentRelObj.icon} Preset Messages for {currentRelObj.title}:
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {currentRelObj.presets.map((preset, idx) => (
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
            <div
              ref={previewBoxRef}
              style={{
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
                  Unlock ultra-dense 3D Three.js particle dynamics, celestial animations, and high-fidelity chimes with Dodo Payments.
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
                  <span>🔒 Unlock with Dodo Payments ($5.00)</span>
                </button>
              </div>
            ) : (
              /* SHARING HUB */
              <>
                <h2 style={{ fontSize: '1.25rem', color: '#ffffff', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', margin: 0 }}>
                  4. Share or Download Your Gift Card
                </h2>

                {/* Download as 3D Video Button */}
                <button
                  type="button"
                  onClick={handleDownloadVideo}
                  disabled={recordingSecLeft !== null}
                  style={{
                    width: '100%',
                    background: 'linear-gradient(135deg, #00e5ff, #38bdf8)',
                    color: '#000000',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    padding: '11px 18px',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: recordingSecLeft !== null ? 'wait' : 'pointer',
                    boxShadow: '0 4px 18px rgba(0, 229, 255, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>
                    {recordingSecLeft !== null
                      ? `🎬 Recording 3D Card Video (${recordingSecLeft}s)...`
                      : '🎬 Download 3D Card as Video (1080×1080)'}
                  </span>
                </button>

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

      {/* DODO PAYMENTS CHECKOUT MODAL */}
      {showPaymentModal && (
        <DodoCheckoutModal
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
