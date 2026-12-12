"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";

  const [checking, setChecking] = useState(!isLoginPage);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (isLoginPage) {
      setChecking(false);
      return;
    }

    let cancelled = false;
    fetch("/api/admin/auth/session", { cache: "no-store" })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setAuthenticated(true);
          setChecking(false);
        } else {
          router.replace(`/admin/login?next=${encodeURIComponent(pathname || "/admin")}`);
        }
      })
      .catch(() => {
        if (!cancelled) {
          router.replace("/admin/login");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isLoginPage, pathname, router]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAuthenticated(false);
    router.replace("/admin/login");
    router.refresh();
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (checking || !authenticated) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh", color: "var(--text-secondary)" }}>
        Verifying admin session...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "2rem auto", padding: "0 1rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "1rem", marginBottom: "2rem", background: "rgba(0,0,0,0.3)", padding: "1.5rem 2rem", borderRadius: "12px", border: "1px solid var(--glass-border)", flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0, color: "var(--accent)" }}>Admin Portal</h2>
        </div>

        <div style={{ display: "flex", gap: "2rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/admin" style={{ color: pathname === "/admin" ? "var(--text-primary)" : "var(--text-secondary)", textDecoration: "none", fontWeight: 600, fontSize: "1.05rem" }}>Overview</Link>
          <Link href="/admin/articles" style={{ color: pathname === "/admin/articles" ? "var(--text-primary)" : "var(--text-secondary)", textDecoration: "none", fontWeight: 600, fontSize: "1.05rem" }}>Articles</Link>
          <Link href="/admin/quizzes" style={{ color: pathname === "/admin/quizzes" ? "var(--text-primary)" : "var(--text-secondary)", textDecoration: "none", fontWeight: 600, fontSize: "1.05rem" }}>Quizzes</Link>
          <Link href="/admin/results" style={{ color: pathname === "/admin/results" ? "var(--text-primary)" : "var(--text-secondary)", textDecoration: "none", fontWeight: 600, fontSize: "1.05rem" }}>Results</Link>
          <Link href="/admin/seo" style={{ color: pathname === "/admin/seo" ? "var(--text-primary)" : "var(--text-secondary)", textDecoration: "none", fontWeight: 600, fontSize: "1.05rem" }}>SEO</Link>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button onClick={handleLogout} className="copy-btn" style={{ margin: 0, borderColor: "var(--error)", color: "var(--error)" }}>
            Logout Admin
          </button>
        </div>
      </div>

      {children}
    </div>
  );
}
