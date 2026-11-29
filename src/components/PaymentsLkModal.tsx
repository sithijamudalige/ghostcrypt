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
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleLaunchCheckout = async () => {
    setLoading(true);
    setErrorMsg("");
    setStatusMsg("Creating official Payments.lk checkout session...");

    try {
      const res = await fetch("/api/checkout/payments-lk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          to,
          from,
          customApiKey: apiKey.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to initiate Payments.lk checkout session");
      }

      if (data.checkoutUrl) {
        setStatusMsg("Redirecting to Payments.lk Hosted Payment Portal...");
        // Redirect directly to the official Payments.lk hosted payment portal
        window.location.href = data.checkoutUrl;
        return;
      }

      if (data.needsKey) {
        setErrorMsg("Please paste your Secret Key (sk_test_... or sk_live_...) from app.payments.lk/admin/developers below.");
        setLoading(false);
        setStatusMsg("");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred connecting to Payments.lk.");
      setLoading(false);
      setStatusMsg("");
    }
  };

  const handleSimulateTestUnlock = () => {
    const mockRef = `PLK_TEST_${Date.now()}`;
    setStatusMsg("Test mode: Unlocking VIP 3D Card...");
    setTimeout(() => {
      onSuccess(mockRef);
    }, 600);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #0b132b, #1c2541 60%, #0a1128)',
        border: '1px solid rgba(251, 191, 36, 0.5)',
        boxShadow: '0 0 60px rgba(251, 191, 36, 0.3)',
        borderRadius: '24px',
        maxWidth: '520px',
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

        {/* Official Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem', marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: '#2563eb', padding: '6px 12px', borderRadius: '8px', fontWeight: 900, fontSize: '1.05rem', color: '#fff', letterSpacing: '0.5px' }}>
              Payments.lk
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Hosted Checkout Gateway</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#e2e8f0' }}>Official Integration (Node.js SDK)</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fbbf24' }}>
              Rs. 1,500 <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>LKR</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              ~$5.00 USD
            </div>
          </div>
        </div>

        {/* Selected Card Badge */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '12px',
          padding: '0.9rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.2rem',
          border: '1px solid rgba(251, 191, 36, 0.25)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <span style={{ fontSize: '1.8rem' }}>{themeIcon}</span>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>{themeName}</div>
              <div style={{ fontSize: '0.75rem', color: '#38bdf8' }}>3D Three.js VIP Holiday Edition</div>
            </div>
          </div>
          <span style={{ background: '#fbbf24', color: '#000', fontSize: '0.75rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
            VIP UNLOCK
          </span>
        </div>

        {/* How Payments.lk Works Info Box */}
        <div style={{
          background: 'rgba(37, 99, 235, 0.08)',
          border: '1px solid rgba(37, 99, 235, 0.3)',
          borderRadius: '12px',
          padding: '0.9rem 1rem',
          marginBottom: '1.4rem',
          fontSize: '0.82rem',
          color: '#cbd5e1',
          lineHeight: 1.5,
        }}>
          <div style={{ fontWeight: 700, color: '#60a5fa', marginBottom: '0.3rem' }}>
            🔒 How Official Payments.lk Checkout Works:
          </div>
          Clicking below creates a checkout session via <strong>@payments-lk/node</strong> and sends you directly to <strong>Payments.lk&apos;s hosted payment page</strong>. You can pay securely with <strong>Visa, Mastercard, or LankaQR</strong>. No sensitive card data ever touches our server.
        </div>

        {/* Secret Key Input (From app.payments.lk/admin/developers) */}
        <div style={{ marginBottom: '1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fbbf24' }}>
              Payments.lk Secret Key (from app.payments.lk/admin/developers):
            </label>
          </div>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk_test_... or sk_live_..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              color: '#ffffff',
              fontSize: '0.85rem',
              fontFamily: 'monospace',
              outline: 'none',
              marginBottom: '0.4rem',
            }}
          />
          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
            Get this from your Payments.lk dashboard under <strong>Developers &rarr; API Keys</strong>.
          </div>
        </div>

        {statusMsg && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(37, 99, 235, 0.2)', border: '1px solid #2563eb', textAlign: 'center', fontSize: '0.85rem', color: '#60a5fa', marginBottom: '1rem', fontWeight: 600 }}>
            ⏳ {statusMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', textAlign: 'center', fontSize: '0.82rem', color: '#fca5a5', marginBottom: '1rem' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Primary Action Button: Launch Payments.lk Hosted Checkout */}
        <button
          onClick={handleLaunchCheckout}
          disabled={loading}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            color: '#000000',
            fontWeight: 900,
            fontSize: '1rem',
            padding: '14px',
            borderRadius: '12px',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            boxShadow: '0 4px 25px rgba(251, 191, 36, 0.35)',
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
            <span>🚀 Pay with Payments.lk (Hosted Checkout) &rarr;</span>
          )}
        </button>

        {/* Secondary: Test Sandbox Instant Unlock (For local/preview testing) */}
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button
            type="button"
            onClick={handleSimulateTestUnlock}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#38bdf8',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            ⚡ Test Mode: Preview Card Unlock Without API Key
          </button>
        </div>

        {/* Trust Badges */}
        <div style={{
          marginTop: '1.2rem',
          textAlign: 'center',
          fontSize: '0.72rem',
          color: '#64748b',
          display: 'flex',
          justifyContent: 'center',
          gap: '0.8rem',
          flexWrap: 'wrap',
        }}>
          <span>🇱🇰 Licensed by Central Bank of Sri Lanka (Payable)</span>
          <span>&bull;</span>
          <span>Visa &bull; Mastercard &bull; LankaQR &bull; LankaPay</span>
        </div>
      </div>
    </div>
  );
}
