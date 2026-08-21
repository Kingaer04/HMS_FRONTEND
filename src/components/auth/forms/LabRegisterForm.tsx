"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import { FormField } from "@/components/auth/FormField";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { FormHeading } from "@/components/auth/FormHeading";
import { ErrorBanner } from "@/components/auth/ErrorBanner";
import { StepIndicator } from "@/components/auth/StepIndicator";
import { parseApiError, ApiError } from "@/lib/api/errors";
import authService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import Cookies from "js-cookie";

const ACCENT = "#38BDF8";
const STEPS = [{ label: "Credentials" }, { label: "Details" }];

export default function LabRegisterForm() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [step, setStep] = useState(0);

  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [s0e, setS0e] = useState<Record<string,string>>({});

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [phone, setPhone]         = useState("");
  const [license, setLicense]     = useState("");
  const [s1e, setS1e] = useState<Record<string,string>>({});

  const [loading, setLoading]   = useState(false);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  function step0Next(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email";
    if (!password) errs.password = "Required";
    else if (password.length < 8) errs.password = "Minimum 8 characters";
    if (confirmPw !== password) errs.confirmPw = "Passwords do not match";
    if (Object.keys(errs).length) { setS0e(errs); return; }
    setS0e({}); setStep(1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!firstName.trim()) errs.firstName = "Required";
    if (!lastName.trim())  errs.lastName  = "Required";
    if (!phone.trim())     errs.phone     = "Phone number is required";
    if (!license.trim())   errs.license   = "Lab license number is required";
    if (Object.keys(errs).length) { setS1e(errs); return; }
    setS1e({}); setApiError(null); setLoading(true);
    try {
      const { data } = await authService.registerLabTech({
        firstName, lastName, email, password,
        phoneNumber: phone, labLicenseNumber: license,
      });
      setAuth(data.user, data.token, data.refreshToken);
      Cookies.set("hms-token", data.token, { expires: 1 });
      Cookies.set("hms-role", data.user.role, { expires: 1 });
      router.push("/lab");
    } catch (err) {
      setApiError(parseApiError(err));
    } finally { setLoading(false); }
  }

  return (
    <AuthShell role="lab-technician" mode="register">

      {step === 0 && (
        <form onSubmit={step0Next} noValidate>
          <FormHeading title="Lab tech registration"
            subtitle="Create your login credentials."
            accentColor={ACCENT} />
          <StepIndicator steps={STEPS} current={0} accent={ACCENT} />
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <FormField label="Email address" name="email" type="email"
              placeholder="lab@hospital.ng" value={email}
              onChange={(v) => { setEmail(v); setS0e(p=>({...p,email:""})); }}
              error={s0e.email} required accentColor={ACCENT} autoComplete="email" />
            <FormField label="Password" name="password" type="password"
              placeholder="Minimum 8 characters" value={password}
              onChange={(v) => { setPassword(v); setS0e(p=>({...p,password:""})); }}
              error={s0e.password} required accentColor={ACCENT} autoComplete="new-password" />
            <FormField label="Confirm password" name="confirmPw" type="password"
              placeholder="Repeat password" value={confirmPw}
              onChange={(v) => { setConfirmPw(v); setS0e(p=>({...p,confirmPw:""})); }}
              error={s0e.confirmPw} required accentColor={ACCENT} autoComplete="new-password" />
          </div>
          <div style={{ marginTop:18 }}>
            <SubmitButton label="Continue →" color={ACCENT} />
          </div>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={handleSubmit} noValidate>
          <FormHeading title="Your details"
            subtitle="Enter your personal and professional information."
            accentColor={ACCENT} />
          <StepIndicator steps={STEPS} current={1} accent={ACCENT} />
          <ErrorBanner error={apiError} />
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="First name" name="firstName" placeholder="Kemi"
                value={firstName} onChange={(v) => { setFirstName(v); setS1e(p=>({...p,firstName:""})); }}
                error={s1e.firstName} required accentColor={ACCENT} />
              <FormField label="Last name" name="lastName" placeholder="Adewale"
                value={lastName} onChange={(v) => { setLastName(v); setS1e(p=>({...p,lastName:""})); }}
                error={s1e.lastName} required accentColor={ACCENT} />
            </div>
            <FormField label="Phone number" name="phone" type="tel"
              placeholder="+234 800 000 0000" value={phone}
              onChange={(v) => { setPhone(v); setS1e(p=>({...p,phone:""})); }}
              error={s1e.phone} required accentColor={ACCENT} />
            <FormField label="Lab license number" name="license"
              placeholder="e.g. MLSCN-12345" value={license}
              onChange={(v) => { setLicense(v); setS1e(p=>({...p,license:""})); }}
              error={s1e.license} required accentColor={ACCENT}
              hint="Issued by the Medical Laboratory Science Council of Nigeria" />
          </div>
          <div style={{ marginTop:18 }}>
            <SubmitButton label="Create account" loading={loading} color={ACCENT} />
          </div>
          <button type="button" onClick={() => setStep(0)}
            style={{ width:"100%", marginTop:8, padding:"8px", border:"none",
              background:"none", color:"#B0B8CC", fontSize:12, cursor:"pointer" }}>
            ← Back
          </button>
        </form>
      )}

    </AuthShell>
  );
}
