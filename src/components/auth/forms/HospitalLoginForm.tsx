"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import { FormField } from "@/components/auth/FormField";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { FormHeading } from "@/components/auth/FormHeading";
import { ErrorBanner } from "@/components/auth/ErrorBanner";
import { parseApiError, ApiError } from "@/lib/api/errors";
import authService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import Cookies from "js-cookie";

const ACCENT = "#2DD4BF";

export default function HospitalLoginForm() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [uid, setUid]           = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [fe, setFe]             = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<ApiError | null>(null);

  function validate() {
    const e: Record<string, string> = {};
    if (!uid.trim()) e.uid = "Hospital UID is required";
    if (!password)   e.password = "Password is required";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFe(errs); return; }
    setFe({}); setApiError(null); setLoading(true);

    try {
      const response = await authService.loginHospital({ uid, password });
      const envelope = response.data;

      if (!envelope.isSuccess || !envelope.data) {
        setApiError({
          type:    "auth",
          title:   "Login failed",
          message: envelope.message || "Login failed. Please check your credentials.",
        });
        return;
      }

      const payload = envelope.data;
      setAuth(payload.user as any, payload.token, payload.refreshToken);
      Cookies.set("hms-token", payload.token,     { expires: 1 });
      Cookies.set("hms-role",  payload.user.role, { expires: 1 });
      router.push("/admin");
    } catch (err) {
      setApiError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell role="hospital" mode="login">
      <form onSubmit={handleSubmit} noValidate>
        <FormHeading
          title="Welcome back"
          subtitle="Sign in to your hospital admin account to continue."
          accentColor={ACCENT}
        />

        <ErrorBanner error={apiError} />

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <FormField
            label="Hospital NHIS UID"
            name="uid"
            placeholder="e.g. NHIS-0001-LG"
            value={uid}
            onChange={(v) => { setUid(v); setFe(p => ({ ...p, uid: "" })); }}
            error={fe.uid}
            hint="Found on your NHIS registration certificate"
            required
            accentColor={ACCENT}
            autoComplete="username"
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(v) => { setPassword(v); setFe(p => ({ ...p, password: "" })); }}
            error={fe.password}
            required
            accentColor={ACCENT}
            autoComplete="current-password"
          />
        </div>

        <div style={{ textAlign: "right", margin: "10px 0 22px" }}>
          <a href="#" style={{ fontSize: 13, fontWeight: 600, color: ACCENT, textDecoration: "none" }}>
            Forgot password?
          </a>
        </div>

        <SubmitButton label="Sign in to HMS" loading={loading} color={ACCENT} />

        {/* Role switcher */}
        <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid #F0F3FD" }}>
          <p style={{ fontSize: 12, color: "#B0B8CC", textAlign: "center", marginBottom: 10 }}>
            Sign in as a different role
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              { role: "doctor",          label: "Doctor",       color: "#34D399" },
              { role: "receptionist",    label: "Receptionist", color: "#FB923C" },
              { role: "patient",         label: "Patient",      color: "#A78BFA" },
              { role: "lab-technician",  label: "Lab Tech",     color: "#38BDF8" },
            ].map(({ role, label, color }) => (
              <a
                key={role}
                href={`/login/${role}`}
                style={{
                  display: "block", padding: "7px 12px", borderRadius: 8,
                  textAlign: "center",
                  background: `${color}10`,
                  border: `1px solid ${color}28`,
                  fontSize: 12, fontWeight: 600, color,
                  textDecoration: "none",
                }}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </form>
    </AuthShell>
  );
}
