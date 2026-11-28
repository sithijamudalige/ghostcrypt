"use client";

import React, { useState } from "react";
import { CardThemeType } from "@/lib/wishCardCodec";

interface PaymentsLkModalProps {
  theme: CardThemeType;
  themeName: string;
  themeIcon: string;
  to: string;
  from: string;
  onSuccess: (paymentRef: string) => void;
  onClose: () => void;
}

export default function PaymentsLkModal({
  theme,
  themeName,
  themeIcon,
  to,
  from,
  onSuccess,
  onClose,
}: PaymentsLkModalProps) {
  const [email, setEmail] = useState("");
  const [senderName, setSenderName] = useState(from || "");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleCheckout = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/checkout/payments-lk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          to,
          from: senderName,
          email,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to initialize Payments.lk checkout");
      }

      if (data.sandbox) {
        // Sandbox instant simulation for smooth testing
        const simulatedRef = data.orderId || `PLK_${Date.now()}`;
        onSuccess(simulatedRef);
      } else if (data.checkoutUrl) {
        // Redirect to Payments.lk hosted payment gateway
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #0b132b, #1c2541 60%, #0a1128)',
        border: '1px solid rgba(251, 191, 36, 0.5)',
        boxShadow: '0 0 50px rgba(251, 191, 36, 0.25)',
        borderRadius: '24px',
        maxWidth: '480px',
        width: '100%',
        padding: '2rem',
        position: 'relative',
        color: '#ffffff',
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: '#ffffff',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            cursor: 'pointer',
            fontSize: '1.1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ✕
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(251, 191, 36, 0.15)',
            border: '1px solid rgba(251, 191, 36, 0.4)',
            color: '#fbbf24',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: 800,
            marginBottom: '0.8rem',
          }}>
            <span>👑 PREMIUM 3D HOLIDAY EDITION</span>
          </div>

          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {themeIcon}
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: '#ffffff' }}>
            Unlock {themeName}
          </h2>

          <div style={{ marginTop: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: '#fbbf24' }}>
              $5.00
            </span>
            <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              (~LKR 1,500 / one-time)
            </span>
          </div>
        </div>

        {/* Feature List */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.5rem',
          fontSize: '0.85rem',
          lineHeight: 1.6,
          color: '#cbd5e1',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span style={{ color: '#10b981' }}>✓</span>
            <span>Ultra-detailed 3D Three.js interactive animated scene</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span style={{ color: '#10b981' }}>✓</span>
            <span>VIP golden holographic seal & high-res chime acoustics</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#10b981' }}>✓</span>
            <span>Permanent share link with WhatsApp & Email direct export</span>
          </div>
        </div>

        {/* Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.3rem' }}>
              Your Name
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="e.g. Sithija"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.3rem' }}>
              Receipt Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. you@example.com"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {errorMsg && (
          <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
            {errorMsg}
          </p>
        )}

        {/* Pay Button */}
        <button
          onClick={handleCheckout}
          disabled={loading}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            color: '#000000',
            fontWeight: 800,
            fontSize: '1rem',
            padding: '12px',
            borderRadius: '12px',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            boxShadow: '0 4px 20px rgba(251, 191, 36, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.6rem',
            transition: 'transform 0.15s ease',
          }}
        >
          {loading ? (
            <span>Connecting to Payments.lk...</span>
          ) : (
            <span>🔒 Pay $5 with Payments.lk</span>
          )}
        </button>

        {/* Payments.lk Footer */}
        <div style={{
          marginTop: '1.2rem',
          textAlign: 'center',
          fontSize: '0.75rem',
          color: '#64748b',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.3rem',
        }}>
          <div>
            Powered by <strong>Payments.lk</strong> &bull; Sri Lanka
          </div>
          <div>
            Supports Visa, Mastercard, LankaQR, Amex, & LankaPay
          </div>
        </div>
      </div>
    </div>
  );
}
