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

const ACCENT = "#A78BFA";

export default function PatientLoginForm() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [fe, setFe]    = useState<Record<string,string>>({});
  const [apiError, setApiError] = useState<ApiError | null>(null);

  function validate() {
    const e: Record<string,string> = {};
    if (!email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email";
    if (!password) e.password = "Password is required";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFe(errs); return; }
    setFe({}); setApiError(null); setLoading(true);
    try {
      const { data } = await authService.loginPatient({ email, password });
      setAuth(data.user, data.token, data.refreshToken);
      Cookies.set("hms-token", data.token, { expires: 1 });
      Cookies.set("hms-role", data.user.role, { expires: 1 });
      router.push("/patient");
    } catch (err) {
      setApiError(parseApiError(err));
    } finally { setLoading(false); }
  }

  return (
    <AuthShell role="patient" mode="login">
      <form onSubmit={handleSubmit} noValidate>
        <FormHeading title="Patient portal"
          subtitle="View your records, appointments and prescriptions."
          accentColor={ACCENT} />
        <ErrorBanner error={apiError} />
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <FormField label="Email address" name="email" type="email"
            placeholder="patient@email.com" value={email}
            onChange={(v) => { setEmail(v); setFe(p=>({...p,email:""})); }}
            error={fe.email} required accentColor={ACCENT} autoComplete="email" />
          <FormField label="Password" name="password" type="password"
            placeholder="Your password" value={password}
            onChange={(v) => { setPassword(v); setFe(p=>({...p,password:""})); }}
            error={fe.password} required accentColor={ACCENT} autoComplete="current-password" />
        </div>
        <div style={{ textAlign:"right", margin:"8px 0 20px" }}>
          <a href="#" style={{ fontSize:13, fontWeight:600, color:ACCENT, textDecoration:"none" }}>
            Forgot password?
          </a>
        </div>
        <SubmitButton label="Sign in" loading={loading} color={ACCENT} />
        <p style={{ fontSize:12, color:"#B0B8CC", textAlign:"center", marginTop:16 }}>
          New patient?{" "}
          <a href="/register/patient" style={{ color:ACCENT, fontWeight:600, textDecoration:"none" }}>
            Create account
          </a>
        </p>
      </form>
    </AuthShell>
  );
}
