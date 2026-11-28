"use client";

import React, { useState, useEffect } from "react";
import { WishCardData, encodeWishCard } from "@/lib/wishCardCodec";
import ChristmasCardViewer from "@/components/ChristmasCardViewer";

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

const THEMES = [
  {
    id: "cyberpunk" as const,
    name: "Cyberpunk Neon",
    badge: "⚡ CYBERPUNK",
    bg: "linear-gradient(135deg, #050b14, #081b29, #032d3d)",
    accent: "#00e5ff",
    icon: "🎄⚡",
    desc: "Futuristic dark neon glow with tech aesthetics",
  },
  {
    id: "snowy" as const,
    name: "Winter Wonderland",
    badge: "❄️ SNOWY",
    bg: "linear-gradient(135deg, #091226, #0e1e3e, #162a52)",
    accent: "#38bdf8",
    icon: "❄️🎄",
    desc: "Crisp crystalline blue snow and winter sparkles",
  },
  {
    id: "golden" as const,
    name: "Royal Golden",
    badge: "✨ ROYAL GOLD",
    bg: "linear-gradient(135deg, #140e03, #291c06, #3d2907)",
    accent: "#fbbf24",
    icon: "✨🎄✨",
    desc: "Warm luxury gold accents and festive candlelight",
  },
  {
    id: "cozy" as const,
    name: "Santa's Workshop",
    badge: "🎅 COZY SANTA",
    bg: "linear-gradient(135deg, #1f0808, #381010, #4a1515)",
    accent: "#f87171",
    icon: "🎅🎁🎄",
    desc: "Classic cheerful crimson red & pine holiday charm",
  },
];

export default function ChristmasCardCreator() {
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState(PRESET_MESSAGES[0].text);
  const [theme, setTheme] = useState<'cyberpunk' | 'snowy' | 'golden' | 'cozy'>('cyberpunk');
  const [music, setMusic] = useState(true);

  // Sharing helpers
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://netcad.company");
  const [previewTab, setPreviewTab] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  // Compute card code & URL
  const cardData: WishCardData = {
    to: to.trim() || "Dear Friend",
    from: from.trim() || "Someone Special",
    message: message.trim() || PRESET_MESSAGES[0].text,
    theme,
    music,
  };

  const cardCode = encodeWishCard(cardData);
  const shareUrl = `${origin}/christmas?c=${cardCode}`;

  // WhatsApp share URL
  const cleanPhone = whatsappPhone.replace(/[^0-9]/g, "");
  const whatsappShareText = `🎄🎁 Hey ${cardData.to}! I created a special Christmas surprise card for you! Tap to unwrap your gift and hear the holiday chimes:\n\n${shareUrl}\n\n— From ${cardData.from} ❤️`;
  const whatsappUrl = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(whatsappShareText)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappShareText)}`;

  // Email share URL
  const emailSubject = `🎄 Christmas Surprise For You, ${cardData.to}!`;
  const emailBody = `Hey ${cardData.to},\n\nI created a special holiday card just for you! Tap the link below to unwrap your gift box and hear festive holiday chimes:\n\n${shareUrl}\n\nWarmest wishes,\n${cardData.from}`;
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

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '1rem', width: '100%' }}>
      {/* Top Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 229, 255, 0.12)', border: '1px solid rgba(0, 229, 255, 0.3)', padding: '6px 18px', borderRadius: '30px', color: '#00e5ff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1rem' }}>
          <span>🎄 HOLIDAY SPECIAL 2026</span>
        </div>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.8rem', lineHeight: 1.2 }}>
          Send a Viral <span style={{ color: 'var(--accent)' }}>Christmas Surprise Card</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
          Personalize an interactive gift card with falling snow, unwrap animation, and holiday music chimes. Share directly to WhatsApp or Email for free!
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
            👁️ Test Recipient View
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
              👁️ Previewing as Recipient (<strong style={{ color: '#00e5ff' }}>{cardData.to}</strong>)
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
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
            <h2 style={{ fontSize: '1.3rem', color: '#ffffff', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.75rem', margin: 0 }}>
              1. Choose a Holiday Theme
            </h2>

            {/* Theme Selector Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {THEMES.map((t) => {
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
                      padding: '1rem',
                      cursor: 'pointer',
                      border: isSelected ? `2px solid ${t.accent}` : '1px solid rgba(255, 255, 255, 0.1)',
                      boxShadow: isSelected ? `0 0 16px ${t.accent}66` : 'none',
                      transition: 'all 0.2s ease',
                      outline: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '1.4rem' }}>{t.icon}</span>
                      {isSelected && (
                        <span style={{ fontSize: '0.75rem', background: t.accent, color: '#000', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#ffffff' }}>
                      {t.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                      {t.desc}
                    </div>
                  </div>
                );
              })}
            </div>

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
                placeholder="Write your heartful holiday thoughts here..."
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

          {/* RIGHT COLUMN: INSTANT SHARING & ACTION SUITE */}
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
                Send directly into any WhatsApp chat, group, or status. Recipient can unwrap it instantly!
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

            {/* Quick Tips */}
            <div style={{ padding: '0.8rem 1rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                💡 <strong>Viral Tip:</strong> When your friend opens the card, they get an interactive unwrapping experience with holiday chimes and an option to create their own card!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
