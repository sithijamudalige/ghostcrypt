"use client";

import React, { useState } from "react";
import { CardThemeType } from "@/lib/wishCardCodec";

interface DodoCheckoutModalProps {
  theme: CardThemeType;
  themeName: string;
  themeIcon: string;
  to: string;
  from: string;
  onSuccess: (paymentRef: string) => void;
  onClose: () => void;
}

export default function DodoCheckoutModal({
  theme,
  themeName,
  themeIcon,
  to,
  from,
  onSuccess,
  onClose,
}: DodoCheckoutModalProps) {
  const [email, setEmail] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [productId, setProductId] = useState("");
  const [envMode, setEnvMode] = useState<"live_mode" | "test_mode">("test_mode");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleLaunchCheckout = async () => {
    setLoading(true);
    setErrorMsg("");
    setStatusMsg("Creating Dodo Payments checkout session...");

    try {
      const res = await fetch("/api/checkout/dodo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          to,
          from,
          email: email.trim() || undefined,
          customApiKey: apiKey.trim() || undefined,
          customProductId: productId.trim() || undefined,
          environment: apiKey.trim() ? envMode : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to initiate Dodo Payments checkout");
      }

      if (data.checkoutUrl) {
        setStatusMsg("Redirecting to Dodo Payments Checkout...");
        window.location.href = data.checkoutUrl;
        return;
      }

      if (data.needsConfig) {
        setShowAdvanced(true);
        setErrorMsg(
          "Dodo Payments keys are not set on the server yet. Paste your Dodo API Key and Product ID below to test, or add them in Vercel."
        );
        setLoading(false);
        setStatusMsg("");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred connecting to Dodo Payments.");
      setLoading(false);
      setStatusMsg("");
    }
  };

  const handleSimulateTestUnlock = () => {
    const mockRef = `DODO_TEST_${Date.now()}`;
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
        maxHeight: '92vh',
        overflowY: 'auto',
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
            <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', padding: '6px 12px', borderRadius: '8px', fontWeight: 900, fontSize: '1rem', color: '#fff', letterSpacing: '0.3px' }}>
              Dodo Payments
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Global Checkout</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#e2e8f0' }}>Cards, Apple Pay & Google Pay</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fbbf24' }}>
              $5.00 <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>USD</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              One-time unlock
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

        {/* Email input for receipt */}
        <div style={{ marginBottom: '1.1rem' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.35rem' }}>
            Your Email (for payment receipt)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'rgba(0, 0, 0, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#ffffff',
              fontSize: '0.9rem',
              outline: 'none',
            }}
          />
        </div>

        {/* Optional Manual Key / Product ID Override */}
        <div style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: '0.78rem',
              cursor: 'pointer',
              padding: 0,
              textDecoration: 'underline',
            }}
          >
            {showAdvanced ? '▾ Hide Dodo API Key & Product ID' : '▸ Have a Dodo API Key & Product ID? Test it here'}
          </button>

          {showAdvanced && (
            <div style={{
              marginTop: '0.75rem',
              padding: '0.9rem',
              borderRadius: '12px',
              background: 'rgba(0, 0, 0, 0.45)',
              border: '1px solid rgba(251, 191, 36, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.25rem' }}>
                  Dodo Payments API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Paste API key from app.dodopayments.com"
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    background: 'rgba(0, 0, 0, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#ffffff',
                    fontSize: '0.8rem',
                    fontFamily: 'monospace',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.25rem' }}>
                  $5 Product ID (starts with pdt_...)
                </label>
                <input
                  type="text"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  placeholder="pdt_..."
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    background: 'rgba(0, 0, 0, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#ffffff',
                    fontSize: '0.8rem',
                    fontFamily: 'monospace',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Mode:</span>
                <button
                  type="button"
                  onClick={() => setEnvMode("test_mode")}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: envMode === "test_mode" ? '#38bdf8' : 'rgba(255,255,255,0.1)',
                    color: envMode === "test_mode" ? '#000' : '#fff',
                  }}
                >
                  Test Mode
                </button>
                <button
                  type="button"
                  onClick={() => setEnvMode("live_mode")}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: envMode === "live_mode" ? '#10b981' : 'rgba(255,255,255,0.1)',
                    color: envMode === "live_mode" ? '#000' : '#fff',
                  }}
                >
                  Live Mode
                </button>
              </div>
            </div>
          )}
        </div>

        {statusMsg && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', textAlign: 'center', fontSize: '0.85rem', color: '#6ee7b7', marginBottom: '1rem', fontWeight: 600 }}>
            ⏳ {statusMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', textAlign: 'center', fontSize: '0.82rem', color: '#fca5a5', marginBottom: '1rem' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Primary Action Button */}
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
          }}
        >
          {loading ? (
            <span>Connecting to Dodo Payments...</span>
          ) : (
            <span>🚀 Pay $5.00 with Dodo Payments &rarr;</span>
          )}
        </button>

        {/* Secondary: Preview Card Unlock */}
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
          <span>🔒 Secured by Dodo Payments (Merchant of Record)</span>
          <span>&bull;</span>
          <span>Visa &bull; Mastercard &bull; Apple Pay &bull; Google Pay</span>
        </div>
      </div>
    </div>
  );
}
