"use client";

// Application error wala safed page kabhi na dikhe (Manish 22 Dec):
// purana cached page naye code se takra jaye to ye page khud ek baar
// taaza khul jata hai. Record/data bilkul nahi mitta — localStorage
// ko haath nahi lagta, sirf page dobara khulta hai.
import { useEffect } from "react";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    try {
      const KEY = "dpp-error-reloaded-at";
      const last = Number(sessionStorage.getItem(KEY) ?? 0);
      if (Date.now() - last > 60000) {
        sessionStorage.setItem(KEY, String(Date.now()));
        const t = setTimeout(() => window.location.reload(), 800);
        return () => clearTimeout(t);
      }
    } catch { /* storage na mile to button hai hi */ }
  }, []);
  return (
    <main style={{ minHeight: "70dvh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 16, padding: 24,
      textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 24, fontWeight: 900, color: "#0A2E6E" }}>
        Ek minute boss, page taaza khul raha hai…
      </h1>
      <p style={{ fontSize: 16, color: "#334155", maxWidth: 420 }}>
        Tumhara record surakshit hai, kuch nahi mita. Page khud dobara
        khulega. Na khule to neeche wala button dabao.
      </p>
      <button type="button" onClick={() => window.location.reload()}
        style={{ minHeight: 52, padding: "12px 28px", borderRadius: 999,
          border: "2px solid #FFD93D", background: "#0A2E6E", color: "#fff",
          fontSize: 17, fontWeight: 800 }}>
        Page dobara kholo
      </button>
      <button type="button" onClick={reset}
        style={{ minHeight: 44, padding: "8px 20px", borderRadius: 999,
          border: "2px solid #0A2E6E", background: "#fff", color: "#0A2E6E",
          fontSize: 15, fontWeight: 700 }}>
        Yahi se phir try karo
      </button>
    </main>
  );
}
