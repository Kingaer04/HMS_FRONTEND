"use client";

interface Step { label: string; }

interface Props {
  steps: Step[];
  current: number; // 0-indexed
  accent: string;
}

export function StepIndicator({ steps, current, accent }: Props) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:20 }}>
      {steps.map((s, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:6, flex: i < steps.length-1 ? 1 : "none" }}>
            <div style={{ display:"flex", alignItems:"center", gap:5, flexShrink:0 }}>
              <div style={{
                width:22, height:22, borderRadius:"50%",
                background: done || active ? accent : "#F0F3FD",
                color: done || active ? "#fff" : "#B0B8CC",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:10, fontWeight:700, flexShrink:0,
                boxShadow: active ? `0 0 0 3px ${accent}22` : "none",
                transition:"all 0.25s",
              }}>
                {done ? (
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : i + 1}
              </div>
              <span style={{
                fontSize:11, fontWeight:600,
                color: done ? accent : active ? "#253040" : "#B0B8CC",
                whiteSpace:"nowrap",
              }}>{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex:1, height:1, background: done ? accent + "44" : "#F0F3FD", minWidth:12 }}/>
            )}
          </div>
        );
      })}
    </div>
  );
}
