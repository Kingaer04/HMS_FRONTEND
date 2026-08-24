"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

// ── Nav items — expand each sprint ──
const NAV_ITEMS = [
  { label: "Dashboard",    icon: "⊞", href: "/admin",            active: true  },
  { label: "Staff",        icon: "👥", href: "/admin/staff",      active: false },
  { label: "Departments",  icon: "🏥", href: "/admin/departments",active: false },
  { label: "Patients",     icon: "🫀", href: "/admin/patients",   active: false },
  { label: "Appointments", icon: "📅", href: "/admin/appointments",active: false },
  { label: "Payments",     icon: "💳", href: "/admin/payments",   active: false },
  { label: "Lab",          icon: "🔬", href: "/admin/lab",        active: false },
  { label: "Notifications",icon: "🔔", href: "/admin/notifications",active: false },
  { label: "Chat",         icon: "💬", href: "/admin/chat",       active: false },
  { label: "Settings",     icon: "⚙️", href: "/admin/settings",   active: false },
];

const ACCENT = "#2DD4BF";

export default function AdminPage() {
  const router   = useRouter();
  const user     = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [time, setTime] = useState(new Date());

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  function handleLogout() {
    clearAuth();
    document.cookie = "hms-token=; Max-Age=0; path=/";
    document.cookie = "hms-role=; Max-Age=0; path=/";
    router.push("/login/hospital");
  }

  const greeting = () => {
    const h = time.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const displayName = user?.fullName
    || (user?.firstName ? `${user.firstName} ${user.lastName ?? ""}`.trim() : null)
    || user?.email
    || "Admin";

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "var(--font-sans)", overflow: "hidden", background: "#F5F7FA" }}>

      {/* ══════════ SIDEBAR ══════════ */}
      <aside style={{
        width: sidebarOpen ? 240 : 68,
        flexShrink: 0,
        background: "#060D1A",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.25s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden",
      }}>

        {/* Logo */}
        <div style={{
          height: 64, display: "flex", alignItems: "center",
          padding: sidebarOpen ? "0 20px" : "0",
          justifyContent: sidebarOpen ? "flex-start" : "center",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: ACCENT, display: "flex", alignItems: "center",
            justifyContent: "center", fontWeight: 800, fontSize: 15,
            color: "#fff", flexShrink: 0,
            boxShadow: `0 4px 14px ${ACCENT}55`,
          }}>H</div>
          {sidebarOpen && (
            <div style={{ marginLeft: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em" }}>
                HMS Nigeria
              </div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginTop: -1 }}>
                Hospital Admin
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "10px 8px" }}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              title={!sidebarOpen ? item.label : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: sidebarOpen ? "9px 12px" : "9px 0",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                borderRadius: 8,
                marginBottom: 2,
                textDecoration: "none",
                background: item.active ? `${ACCENT}18` : "transparent",
                color: item.active ? ACCENT : "rgba(255,255,255,0.5)",
                fontSize: 13,
                fontWeight: item.active ? 600 : 400,
                transition: "all 0.15s",
              }}
              onMouseEnter={e => {
                if (!item.active) {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.06)";
                  (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.85)";
                }
              }}
              onMouseLeave={e => {
                if (!item.active) {
                  (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                  (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.5)";
                }
              }}
            >
              <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </a>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: sidebarOpen ? "12px 12px" : "12px 0",
          flexShrink: 0,
        }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: `${ACCENT}22`,
                border: `1.5px solid ${ACCENT}55`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, color: ACCENT, flexShrink: 0,
              }}>
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#fff",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {displayName}
                </div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>
                  Hospital Admin
                </div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title={!sidebarOpen ? "Sign out" : undefined}
            style={{
              width: "100%", padding: sidebarOpen ? "7px 10px" : "7px 0",
              display: "flex", alignItems: "center",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              gap: 8, border: "none", borderRadius: 7,
              background: "transparent", cursor: "pointer",
              color: "rgba(255,255,255,0.35)", fontSize: 12,
              transition: "all 0.15s",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.12)";
              (e.currentTarget as HTMLButtonElement).style.color = "#F87171";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.35)";
            }}
          >
            <span style={{ fontSize: 14 }}>↩</span>
            {sidebarOpen && "Sign out"}
          </button>
        </div>
      </aside>

      {/* ══════════ MAIN ══════════ */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Top bar */}
        <header style={{
          height: 64, flexShrink: 0,
          background: "#fff",
          borderBottom: "1px solid #EAECF2",
          display: "flex", alignItems: "center",
          padding: "0 28px",
          gap: 12,
        }}>
          {/* Collapse toggle */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{
              width: 32, height: 32, borderRadius: 8,
              background: "#F5F7FA", border: "1px solid #EAECF2",
              cursor: "pointer", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 14, color: "#64748B",
              flexShrink: 0,
            }}
          >
            {sidebarOpen ? "←" : "→"}
          </button>

          <div style={{ flex: 1 }} />

          {/* Clock */}
          <div style={{
            fontSize: 12, color: "#94A3B8",
            fontFamily: "var(--font-mono)",
          }}>
            {time.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </div>

          {/* Notification bell stub */}
          <button style={{
            width: 36, height: 36, borderRadius: 8,
            background: "#F5F7FA", border: "1px solid #EAECF2",
            cursor: "pointer", fontSize: 16, display: "flex",
            alignItems: "center", justifyContent: "center",
            position: "relative",
          }}>
            🔔
            <span style={{
              position: "absolute", top: 6, right: 6,
              width: 8, height: 8, borderRadius: "50%",
              background: "#EF4444",
              border: "1.5px solid #fff",
            }} />
          </button>

          {/* Avatar */}
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: `${ACCENT}22`,
            border: `2px solid ${ACCENT}55`,
            display: "flex", alignItems: "center",
            justifyContent: "center",
            fontSize: 14, fontWeight: 700, color: ACCENT, cursor: "pointer",
          }}>
            {displayName.charAt(0).toUpperCase()}
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: "auto", padding: 28 }}>

          {/* Greeting */}
          <div style={{ marginBottom: 28 }}>
            <h1 style={{
              fontSize: 24, fontWeight: 800, color: "#0D1B2A",
              letterSpacing: "-0.025em", margin: 0,
            }}>
              {greeting()}, {displayName.split(" ")[0]} 👋
            </h1>
            <p style={{ fontSize: 14, color: "#94A3B8", marginTop: 4 }}>
              {time.toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>

          {/* Sprint notice banner */}
          <div style={{
            padding: "14px 18px",
            borderRadius: 12,
            background: `${ACCENT}10`,
            border: `1px solid ${ACCENT}30`,
            marginBottom: 28,
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <span style={{ fontSize: 20 }}>🚧</span>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: ACCENT, margin: 0 }}>
                Sprint 02 — Dashboard stub
              </p>
              <p style={{ fontSize: 12, color: "#64748B", margin: 0, marginTop: 2 }}>
                Full stats, staff management and department views are built in Sprints 08–09.
                Everything is wired and ready — just needs the API calls connected.
              </p>
            </div>
          </div>

          {/* Stat cards — placeholder values */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16, marginBottom: 28 }}>
            {[
              { label: "Total Patients",   value: "—",  icon: "🫀", color: "#A78BFA", sub: "Sprint 08" },
              { label: "Active Doctors",   value: "—",  icon: "🩺", color: ACCENT,    sub: "Sprint 08" },
              { label: "Today's Visits",   value: "—",  icon: "📅", color: "#FB923C", sub: "Sprint 12" },
              { label: "Pending Lab",      value: "—",  icon: "🔬", color: "#38BDF8", sub: "Sprint 14" },
            ].map((s) => (
              <div
                key={s.label}
                style={{
                  background: "#fff",
                  borderRadius: 14,
                  border: "1px solid #EAECF2",
                  padding: "18px 20px",
                  display: "flex", alignItems: "flex-start", gap: 14,
                }}
              >
                <div style={{
                  width: 42, height: 42, borderRadius: 11,
                  background: `${s.color}15`,
                  display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 20, flexShrink: 0,
                }}>
                  {s.icon}
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "#94A3B8", margin: 0,
                    textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                    {s.label}
                  </p>
                  <p style={{ fontSize: 26, fontWeight: 800, color: "#0D1B2A",
                    margin: "2px 0 0", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
                    {s.value}
                  </p>
                  <p style={{ fontSize: 10, color: "#CBD5E1", margin: "3px 0 0" }}>
                    Available in {s.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #EAECF2", padding: "20px 24px", marginBottom: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "#0D1B2A", margin: "0 0 16px" }}>
              Quick actions
            </h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {[
                { label: "Register patient",   icon: "➕", sprint: "Sprint 10" },
                { label: "Book appointment",   icon: "📅", sprint: "Sprint 11" },
                { label: "Check-in patient",   icon: "✅", sprint: "Sprint 12" },
                { label: "View lab results",   icon: "🔬", sprint: "Sprint 14" },
                { label: "Process payment",    icon: "💳", sprint: "Sprint 15" },
              ].map((a) => (
                <button
                  key={a.label}
                  title={`Coming in ${a.sprint}`}
                  disabled
                  style={{
                    padding: "9px 16px", borderRadius: 9,
                    background: "#F8FAFC", border: "1px solid #EAECF2",
                    fontSize: 13, color: "#94A3B8", cursor: "not-allowed",
                    display: "flex", alignItems: "center", gap: 7,
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  <span>{a.icon}</span> {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* User info card — confirms auth worked */}
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #EAECF2", padding: "20px 24px" }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "#0D1B2A", margin: "0 0 16px" }}>
              Logged-in session
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Name",       value: displayName },
                { label: "Email",      value: user?.email ?? "—" },
                { label: "Role",       value: user?.role  ?? "—" },
                { label: "Hospital ID",value: user?.hospitalId ?? "—" },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", gap: 12, fontSize: 13 }}>
                  <span style={{ color: "#94A3B8", width: 100, flexShrink: 0 }}>{label}</span>
                  <span style={{ color: "#0D1B2A", fontFamily: label === "Hospital ID" ? "var(--font-mono)" : "inherit",
                    fontSize: label === "Hospital ID" ? 12 : 13 }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}