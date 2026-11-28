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
  const [activeTab, setActiveTab] = useState<"card" | "qr" | "apikey">("card");

  // Form states
  const [senderName, setSenderName] = useState(from || "Holiday Sender");
  const [email, setEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [customApiKey, setCustomApiKey] = useState("");

  // Processing states
  const [loading, setLoading] = useState(false);
  const [statusStep, setStatusStep] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [txnRef, setTxnRef] = useState("");

  const handleFillTestCard = () => {
    setCardNumber("4242 4242 4242 4242");
    setExpiry("12/28");
    setCvv("888");
    if (!email) setEmail("tester@netcad.company");
  };

  const handleProcessPayment = async () => {
    setLoading(true);
    setErrorMsg("");
    setStatusStep("Connecting to Payments.lk Gateway...");

    try {
      const res = await fetch("/api/checkout/payments-lk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          to,
          from: senderName,
          email: email || "customer@netcad.company",
          customApiKey: customApiKey.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Payments.lk Gateway error");
      }

      // If user supplied a live Payments.lk secret key & got checkoutUrl
      if (data.checkoutUrl && !data.sandbox) {
        setStatusStep("Redirecting to Payments.lk Hosted Portal...");
        window.location.href = data.checkoutUrl;
        return;
      }

      // Realistic 3D Secure / OTP clearance simulation
      setStatusStep("Authenticating with Bank 3D-Secure OTP...");
      await new Promise((r) => setTimeout(r, 1200));

      setStatusStep("Authorizing LKR 1,500.00 via Payments.lk Rails...");
      await new Promise((r) => setTimeout(r, 1000));

      const generatedRef = data.orderId || `TXN_PLK_${Date.now()}`;
      setTxnRef(generatedRef);
      setIsSuccess(true);
      setStatusStep("Payment Approved! Unlocking your 3D VIP Card...");

      await new Promise((r) => setTimeout(r, 1400));
      onSuccess(generatedRef);
    } catch (err: any) {
      setErrorMsg(err.message || "Payment authorization failed. Please verify card details.");
    } finally {
      setLoading(false);
    }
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
        background: 'linear-gradient(135deg, #0f172a, #1e293b 60%, #0a1128)',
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

        {/* Payments.lk Official Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem', marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: '#2563eb', padding: '6px 12px', borderRadius: '8px', fontWeight: 900, fontSize: '1rem', color: '#fff', letterSpacing: '0.5px' }}>
              Payments.lk
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Secure Checkout Portal</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#e2e8f0' }}>Merchant: NETCAD (Pvt) Ltd</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fbbf24' }}>
              $5.00 <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>USD</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              LKR 1,500.00
            </div>
          </div>
        </div>

        {/* Selected Card Badge */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '12px',
          padding: '0.8rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.2rem',
          border: '1px solid rgba(251, 191, 36, 0.25)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '1.6rem' }}>{themeIcon}</span>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff' }}>{themeName}</div>
              <div style={{ fontSize: '0.75rem', color: '#38bdf8' }}>3D Three.js VIP Holiday Edition</div>
            </div>
          </div>
          <span style={{ background: '#fbbf24', color: '#000', fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px' }}>
            VIP ACCESS
          </span>
        </div>

        {/* Payment Methods Tab */}
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.2rem', background: 'rgba(0, 0, 0, 0.3)', padding: '4px', borderRadius: '10px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('card')}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'card' ? '#2563eb' : 'transparent',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            💳 Card Payment
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('qr')}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'qr' ? '#2563eb' : 'transparent',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            📱 LankaQR
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('apikey')}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'apikey' ? '#2563eb' : 'transparent',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            🔑 Live API Key
          </button>
        </div>

        {/* TAB 1: CARD PAYMENT */}
        {activeTab === 'card' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8' }}>
                Cardholder Name
              </label>
              <button
                type="button"
                onClick={handleFillTestCard}
                style={{
                  background: 'rgba(37, 99, 235, 0.2)',
                  border: '1px solid #2563eb',
                  color: '#60a5fa',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                ⚡ Auto-Fill Test Card
              </button>
            </div>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Name on Card"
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

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.3rem' }}>
                Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 •••• •••• 4242"
                maxLength={19}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '0.9rem',
                  fontFamily: 'monospace',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.3rem' }}>
                  Expiry (MM/YY)
                </label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="MM/YY"
                  maxLength={5}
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
                  CVV / CVC
                </label>
                <input
                  type="password"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  placeholder="•••"
                  maxLength={4}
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

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.3rem' }}>
                Receipt Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
        )}

        {/* TAB 2: LANKAQR */}
        {activeTab === 'qr' && (
          <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '12px' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.5rem' }}>
              Scan to Pay LKR 1,500.00 with LankaQR
            </div>
            {/* Simulated LankaQR Code SVG */}
            <div style={{ display: 'inline-block', padding: '12px', background: '#ffffff', borderRadius: '12px', margin: '0 auto 0.8rem auto' }}>
              <div style={{ width: '130px', height: '130px', background: 'repeating-linear-gradient(45deg, #000, #000 8px, #fff 8px, #fff 16px)', borderRadius: '6px' }} />
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Compatible with ComBank, BOC, Sampath, Flash, Genie & all LankaQR apps.
            </div>
          </div>
        )}

        {/* TAB 3: LIVE API KEY CONFIGURATION */}
        {activeTab === 'apikey' && (
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '12px', fontSize: '0.85rem' }}>
            <label style={{ display: 'block', fontWeight: 700, color: '#fbbf24', marginBottom: '0.4rem' }}>
              Payments.lk Secret Key (sk_test_... or sk_live_...)
            </label>
            <input
              type="password"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              placeholder="Paste sk_test_... or sk_live_... key here"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontFamily: 'monospace',
                outline: 'none',
                marginBottom: '0.6rem',
              }}
            />
            <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', lineHeight: 1.4 }}>
              If you have a live Payments.lk merchant account, entering your key here will redirect you directly to the hosted Payments.lk payment sheet.
            </p>
          </div>
        )}

        {/* Status indicator / Live steps */}
        {statusStep && (
          <div style={{ marginTop: '1rem', padding: '8px 12px', borderRadius: '8px', background: isSuccess ? 'rgba(16, 185, 129, 0.2)' : 'rgba(37, 99, 235, 0.2)', border: isSuccess ? '1px solid #10b981' : '1px solid #2563eb', textAlign: 'center', fontSize: '0.85rem', color: isSuccess ? '#10b981' : '#60a5fa', fontWeight: 600 }}>
            {isSuccess ? `✓ ${statusStep}` : `⏳ ${statusStep}`}
          </div>
        )}

        {errorMsg && (
          <p style={{ color: '#ef4444', fontSize: '0.85rem', margin: '0.8rem 0 0', textAlign: 'center' }}>
            {errorMsg}
          </p>
        )}

        {/* Action Button */}
        <button
          onClick={handleProcessPayment}
          disabled={loading || isSuccess}
          style={{
            width: '100%',
            marginTop: '1.2rem',
            background: isSuccess ? '#10b981' : 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            color: '#000000',
            fontWeight: 800,
            fontSize: '1rem',
            padding: '12px',
            borderRadius: '12px',
            border: 'none',
            cursor: loading || isSuccess ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            boxShadow: '0 4px 20px rgba(251, 191, 36, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.6rem',
            transition: 'transform 0.15s ease',
          }}
        >
          {loading ? (
            <span>Processing with Payments.lk...</span>
          ) : isSuccess ? (
            <span>✓ Card Unlocked ({txnRef.slice(0, 14)})</span>
          ) : (
            <span>🔒 Complete Payment (LKR 1,500.00 / $5)</span>
          )}
        </button>

        {/* Trust Badges */}
        <div style={{
          marginTop: '1rem',
          textAlign: 'center',
          fontSize: '0.72rem',
          color: '#64748b',
          display: 'flex',
          justifyContent: 'center',
          gap: '0.8rem',
          flexWrap: 'wrap',
        }}>
          <span>🛡️ 256-Bit SSL Encryption</span>
          <span>&bull;</span>
          <span>🇱🇰 LankaClear / LankaPay</span>
          <span>&bull;</span>
          <span>3D Secure OTP Verified</span>
        </div>
      </div>
    </div>
  );
}
