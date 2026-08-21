"use client";
import { ApiError, errorColors } from "@/lib/api/errors";

export function ErrorBanner({ error }: { error: ApiError | null }) {
  if (!error) return null;
  const c = errorColors(error.type);
  return (
    <div role="alert" style={{
      marginBottom: 18, padding: "11px 14px", borderRadius: 10,
      background: c.bg, border: `1px solid ${c.border}`,
      display: "flex", alignItems: "flex-start", gap: 10,
    }}>
      <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{c.icon}</span>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: c.title, margin: "0 0 2px" }}>{error.title}</p>
        <p style={{ fontSize: 12, color: c.text, margin: 0, lineHeight: 1.55 }}>{error.message}</p>
        {error.type === "network" && (
          <p style={{ fontSize: 11, color: c.text, opacity: 0.6, margin: "5px 0 0",
            fontFamily: "var(--font-mono)", background: "rgba(0,0,0,0.05)",
            padding: "2px 6px", borderRadius: 4, display: "inline-block" }}>
            Backend: http://localhost:57619
          </p>
        )}
      </div>
    </div>
  );
}
