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

const ACCENT = "#A78BFA";
const STEPS = [{ label: "Verify UID" }, { label: "Credentials" }, { label: "Personal" }];

export default function PatientRegisterForm() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [step, setStep] = useState(0);

  // Step 0 — UID verify
  const [nhisUid, setNhisUid]     = useState("");
  const [uidChecking, setChecking] = useState(false);
  const [uidError, setUidError]   = useState("");
  const [skipUid, setSkipUid]     = useState(false);

  // Step 1 — credentials
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [s1e, setS1e] = useState<Record<string,string>>({});

  // Step 2 — personal info
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [dob, setDob]             = useState("");
  const [gender, setGender]       = useState("");
  const [phone, setPhone]         = useState("");
  const [address, setAddress]     = useState("");
  const [s2e, setS2e] = useState<Record<string,string>>({});

  const [loading, setLoading]   = useState(false);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!nhisUid.trim() && !skipUid) { setUidError("Enter your NHIS UID or skip"); return; }
    if (skipUid) { setStep(1); return; }
    setUidError(""); setChecking(true);
    try {
      const { data } = await authService.verifyUid(nhisUid);
      if (data.isValid) setStep(1);
      else setUidError("This NHIS UID was not recognised. Please check and try again.");
    } catch { setStep(1); }
    finally { setChecking(false); }
  }

  function step1Next(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email";
    if (!password) errs.password = "Required";
    else if (password.length < 8) errs.password = "Minimum 8 characters";
    if (confirmPw !== password) errs.confirmPw = "Passwords do not match";
    if (Object.keys(errs).length) { setS1e(errs); return; }
    setS1e({}); setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!firstName.trim()) errs.firstName = "Required";
    if (!lastName.trim())  errs.lastName  = "Required";
    if (!dob)              errs.dob       = "Date of birth is required";
    if (!gender)           errs.gender    = "Select a gender";
    if (!phone.trim())     errs.phone     = "Phone number is required";
    if (!address.trim())   errs.address   = "Address is required";
    if (Object.keys(errs).length) { setS2e(errs); return; }
    setS2e({}); setApiError(null); setLoading(true);
    try {
      const { data } = await authService.registerPatient({
        firstName, lastName, email, password,
        dateOfBirth: dob, gender, phoneNumber: phone,
        address, nhisUid: skipUid ? undefined : nhisUid,
      });
      setAuth(data.user, data.token, data.refreshToken);
      Cookies.set("hms-token", data.token, { expires: 1 });
      Cookies.set("hms-role", data.user.role, { expires: 1 });
      router.push("/patient");
    } catch (err) {
      setApiError(parseApiError(err));
    } finally { setLoading(false); }
  }

  const backBtn = (to: number) => (
    <button type="button" onClick={() => setStep(to)}
      style={{ width:"100%", marginTop:8, padding:"8px", border:"none",
        background:"none", color:"#B0B8CC", fontSize:12, cursor:"pointer" }}>
      ← Back
    </button>
  );

  return (
    <AuthShell role="patient" mode="register">

      {/* ── Step 0: NHIS UID ── */}
      {step === 0 && (
        <form onSubmit={handleVerify} noValidate>
          <FormHeading title="Patient registration"
            subtitle="Have your NHIS card? Enter your UID to link your insurance."
            accentColor={ACCENT} />
          <StepIndicator steps={STEPS} current={0} accent={ACCENT} />
          <FormField label="NHIS UID (optional)" name="nhisUid"
            placeholder="e.g. NHIS-0001-LG" value={nhisUid}
            onChange={(v) => { setNhisUid(v); setUidError(""); setSkipUid(false); }}
            error={uidError} accentColor={ACCENT} checking={uidChecking}
            hint="Your National Health Insurance Scheme card number" />
          <div style={{ marginTop:16 }}>
            <SubmitButton label={uidChecking ? "Verifying…" : nhisUid ? "Verify & Continue →" : "Skip & Continue →"}
              loading={uidChecking} color={ACCENT} />
          </div>
          {!nhisUid && (
            <p style={{ fontSize:11, color:"#B0B8CC", textAlign:"center", marginTop:10 }}>
              You can add your NHIS UID later from your profile
            </p>
          )}
        </form>
      )}

      {/* ── Step 1: Credentials ── */}
      {step === 1 && (
        <form onSubmit={step1Next} noValidate>
          <FormHeading title="Account credentials"
            subtitle="Set up your email and password to sign in."
            accentColor={ACCENT} />
          <StepIndicator steps={STEPS} current={1} accent={ACCENT} />
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <FormField label="Email address" name="email" type="email"
              placeholder="patient@email.com" value={email}
              onChange={(v) => { setEmail(v); setS1e(p=>({...p,email:""})); }}
              error={s1e.email} required accentColor={ACCENT} autoComplete="email" />
            <FormField label="Password" name="password" type="password"
              placeholder="Minimum 8 characters" value={password}
              onChange={(v) => { setPassword(v); setS1e(p=>({...p,password:""})); }}
              error={s1e.password} required accentColor={ACCENT} autoComplete="new-password" />
            <FormField label="Confirm password" name="confirmPw" type="password"
              placeholder="Repeat password" value={confirmPw}
              onChange={(v) => { setConfirmPw(v); setS1e(p=>({...p,confirmPw:""})); }}
              error={s1e.confirmPw} required accentColor={ACCENT} autoComplete="new-password" />
          </div>
          <div style={{ marginTop:18 }}>
            <SubmitButton label="Continue →" color={ACCENT} />
          </div>
          {backBtn(0)}
        </form>
      )}

      {/* ── Step 2: Personal info ── */}
      {step === 2 && (
        <form onSubmit={handleSubmit} noValidate>
          <FormHeading title="Personal details"
            subtitle="Fill in your information to complete registration."
            accentColor={ACCENT} />
          <StepIndicator steps={STEPS} current={2} accent={ACCENT} />
          <ErrorBanner error={apiError} />
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="First name" name="firstName" placeholder="Amaka"
                value={firstName} onChange={(v) => { setFirstName(v); setS2e(p=>({...p,firstName:""})); }}
                error={s2e.firstName} required accentColor={ACCENT} />
              <FormField label="Last name" name="lastName" placeholder="Johnson"
                value={lastName} onChange={(v) => { setLastName(v); setS2e(p=>({...p,lastName:""})); }}
                error={s2e.lastName} required accentColor={ACCENT} />
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Date of birth" name="dob" type="date"
                value={dob} onChange={(v) => { setDob(v); setS2e(p=>({...p,dob:""})); }}
                error={s2e.dob} required accentColor={ACCENT} />
              {/* Gender select */}
              <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                <label style={{ fontSize:13, fontWeight:600, color:"#3D4F63" }}>
                  Gender <span style={{ color:"#F87171" }}>*</span>
                </label>
                <div style={{ position:"relative" }}>
                  <select value={gender} onChange={e => { setGender(e.target.value); setS2e(p=>({...p,gender:""})); }}
                    style={{ width:"100%", height:44, padding:"0 32px 0 13px", borderRadius:9, appearance:"none",
                      border:`1.5px solid ${s2e.gender?"#F87171":"#E4E8F0"}`,
                      background:"#fff", color:gender?"#060D1A":"#B0B8CC",
                      fontSize:13, fontFamily:"var(--font-sans)", outline:"none", cursor:"pointer" }}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <svg style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }}
                    width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path d="M6 9l6 6 6-6" stroke="#8896A8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                {s2e.gender && <p style={{ fontSize:12, color:"#F87171", margin:0 }}>{s2e.gender}</p>}
              </div>
            </div>
            <FormField label="Phone number" name="phone" type="tel"
              placeholder="+234 800 000 0000" value={phone}
              onChange={(v) => { setPhone(v); setS2e(p=>({...p,phone:""})); }}
              error={s2e.phone} required accentColor={ACCENT} />
            <FormField label="Home address" name="address"
              placeholder="Street, City, State" value={address}
              onChange={(v) => { setAddress(v); setS2e(p=>({...p,address:""})); }}
              error={s2e.address} required accentColor={ACCENT} />
          </div>
          <div style={{ marginTop:16 }}>
            <SubmitButton label="Create account" loading={loading} color={ACCENT} />
          </div>
          {backBtn(1)}
        </form>
      )}

    </AuthShell>
  );
}
