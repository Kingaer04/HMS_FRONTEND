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

const ACCENT = "#2DD4BF";
const STEPS = [{ label: "Verify UID" }, { label: "Account" }, { label: "Hospital" }];

export default function HospitalRegisterForm() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  // ── Step 0 ──
  const [step, setStep]            = useState(0);
  const [nhisUid, setNhisUid]      = useState("");
  const [uidChecking, setChecking] = useState(false);
  const [uidError, setUidError]    = useState("");

  // ── Step 1 — account credentials ──
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [s1e, setS1e] = useState<Record<string, string>>({});

  // ── Step 2 — hospital info (pre-filled from UID verify) ──
  const [hospitalName, setHospitalName] = useState("");
  const [phone, setPhone]               = useState("");
  const [address, setAddress]           = useState("");
  const [s2e, setS2e] = useState<Record<string, string>>({});

  const [loading, setLoading]   = useState(false);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  // ────────────────────────────────────────────
  // STEP 0 — Verify NHIS UID
  // Backend sends: { HospitalUID: nhisUid }
  // Backend returns: ApiEnvelope<{ isValid, hospitalName? }>
  // ────────────────────────────────────────────
  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!nhisUid.trim()) { setUidError("Please enter your NHIS UID"); return; }
    setUidError(""); setChecking(true);
    try {
      const response = await authService.verifyUid(nhisUid);
      // response.data is ApiEnvelope<VerifyUidData>
      // { isSuccess: bool, data: { isValid: bool, hospitalName?: string }, message?: string }
      const envelope = response.data;

      if (envelope.isSuccess && envelope.data.isValid) {
        // Pre-populate hospital name if backend returned it
        if (envelope.data.hospitalName) {
          setHospitalName(envelope.data.hospitalName);
        }
        setStep(1);
      } else {
        setUidError(
          envelope.message || "This NHIS UID was not found. Please check and try again."
        );
      }
    } catch (err) {
      // parseApiError handles 400 validation errors, network errors, 500, etc.
      const parsed = parseApiError(err);
      setUidError(parsed.message);
    } finally {
      setChecking(false);
    }
  }

  // ────────────────────────────────────────────
  // STEP 1 — Validate account credentials, advance
  // ────────────────────────────────────────────
  function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email";
    if (!password)                errs.password  = "Password is required";
    else if (password.length < 8) errs.password  = "Minimum 8 characters";
    if (confirmPw !== password)   errs.confirmPw = "Passwords do not match";
    if (Object.keys(errs).length) { setS1e(errs); return; }
    setS1e({}); setStep(2);
  }

  // ────────────────────────────────────────────
  // STEP 2 — Submit registration
  // response.data is ApiEnvelope<TokenData>
  // token payload lives at response.data.data
  // ────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!hospitalName.trim()) errs.hospitalName = "Hospital name is required";
    if (!phone.trim())        errs.phone        = "Phone number is required";
    if (!address.trim())      errs.address      = "Address is required";
    if (Object.keys(errs).length) { setS2e(errs); return; }
    setS2e({}); setApiError(null); setLoading(true);

    try {
      const response = await authService.registerHospital({
        nhisUid,
        hospitalName,
        email,
        password,
        phoneNumber: phone,
        address,
      });

      // Unwrap: response.data = ApiEnvelope<TokenData>
      // token payload = response.data.data
      const envelope = response.data;

      if (!envelope.isSuccess || !envelope.data) {
        setApiError({
          type:    "server",
          title:   "Registration failed",
          message: envelope.message || "The server returned an unexpected response. Please try again.",
        });
        return;
      }

      const payload = envelope.data; // { token, refreshToken, user }
      setAuth(payload.user as any, payload.token, payload.refreshToken);
      Cookies.set("hms-token", payload.token,          { expires: 1 });
      Cookies.set("hms-role",  payload.user.role,      { expires: 1 });
      router.push("/admin");
    } catch (err) {
      setApiError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  }

  // ── Shared UI helpers ──

  const UidPill = () => (
    <div style={{
      display: "flex", alignItems: "center", gap: 8, marginBottom: 16,
      padding: "9px 13px", borderRadius: 9,
      background: "#F0FDF9", border: "1px solid #6EE7B7",
    }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#D1FAE5"/>
        <path d="M7 12l3.5 3.5L17 8.5" stroke="#059669" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <span style={{ fontSize: 12, fontWeight: 600, color: "#059669" }}>UID verified — </span>
      <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "#047857" }}>
        {nhisUid}
      </span>
      <button
        type="button"
        onClick={() => setStep(0)}
        style={{
          marginLeft: "auto", fontSize: 11, color: "#059669",
          background: "none", border: "none", cursor: "pointer", fontWeight: 600,
        }}
      >
        Change
      </button>
    </div>
  );

  const BackBtn = ({ to }: { to: number }) => (
    <button
      type="button"
      onClick={() => setStep(to)}
      style={{
        width: "100%", marginTop: 8, padding: "8px",
        border: "none", background: "none",
        color: "#B0B8CC", fontSize: 12, cursor: "pointer",
      }}
    >
      ← Back
    </button>
  );

  return (
    <AuthShell role="hospital" mode="register">

      {/* ══════════ STEP 0 — Verify UID ══════════ */}
      {step === 0 && (
        <form onSubmit={handleVerify} noValidate>
          <FormHeading
            title="Create account"
            subtitle="Start by verifying your hospital's NHIS identifier."
            accentColor={ACCENT}
          />
          <StepIndicator steps={STEPS} current={0} accent={ACCENT} />

          <FormField
            label="Hospital NHIS UID"
            name="nhisUid"
            placeholder="e.g. NHIS-0001-LG"
            value={nhisUid}
            onChange={(v) => { setNhisUid(v); setUidError(""); }}
            error={uidError}
            hint="Assigned to your hospital by the National Health Insurance Scheme"
            required
            accentColor={ACCENT}
            checking={uidChecking}
          />

          {/* Quick-fill chips — dev convenience */}
          <div style={{
            marginTop: 12, padding: "11px 13px", borderRadius: 9,
            background: "#F7F8FC", border: "0.5px solid #EAECF2",
          }}>
            <p style={{
              fontSize: 10, color: "#8896A8", fontWeight: 600, marginBottom: 7,
              textTransform: "uppercase", letterSpacing: "0.07em",
            }}>
              Test UIDs (dev only)
            </p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["NHIS-0001-LG", "NHIS-0002-AB", "NHIS-0003-KN"].map(id => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setNhisUid(id)}
                  style={{
                    padding: "3px 9px", borderRadius: 5, cursor: "pointer",
                    fontFamily: "var(--font-mono)", fontSize: 10,
                    border: `1px solid ${nhisUid === id ? ACCENT : "#D4D8E4"}`,
                    background: nhisUid === id ? ACCENT + "18" : "#fff",
                    color: nhisUid === id ? ACCENT : "#5E6E82",
                    fontWeight: nhisUid === id ? 600 : 400,
                    transition: "all 0.15s",
                  }}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <SubmitButton
              label={uidChecking ? "Verifying…" : "Verify & Continue →"}
              loading={uidChecking}
              color={ACCENT}
            />
          </div>
        </form>
      )}

      {/* ══════════ STEP 1 — Account credentials ══════════ */}
      {step === 1 && (
        <form onSubmit={handleStep1} noValidate>
          <FormHeading
            title="Account credentials"
            subtitle="Set up the admin login email and password."
            accentColor={ACCENT}
          />
          <StepIndicator steps={STEPS} current={1} accent={ACCENT} />
          <UidPill />

          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <FormField
              label="Admin email" name="email" type="email"
              placeholder="admin@hospital.ng" value={email}
              onChange={(v) => { setEmail(v); setS1e(p => ({ ...p, email: "" })); }}
              error={s1e.email} required accentColor={ACCENT} autoComplete="email"
            />
            <FormField
              label="Password" name="password" type="password"
              placeholder="Minimum 8 characters" value={password}
              onChange={(v) => { setPassword(v); setS1e(p => ({ ...p, password: "" })); }}
              error={s1e.password} required accentColor={ACCENT} autoComplete="new-password"
            />
            <FormField
              label="Confirm password" name="confirmPw" type="password"
              placeholder="Repeat password" value={confirmPw}
              onChange={(v) => { setConfirmPw(v); setS1e(p => ({ ...p, confirmPw: "" })); }}
              error={s1e.confirmPw} required accentColor={ACCENT} autoComplete="new-password"
            />
          </div>

          <div style={{ marginTop: 18 }}>
            <SubmitButton label="Continue →" color={ACCENT} />
          </div>
          <BackBtn to={0} />
        </form>
      )}

      {/* ══════════ STEP 2 — Hospital info ══════════ */}
      {step === 2 && (
        <form onSubmit={handleSubmit} noValidate>
          <FormHeading
            title="Hospital details"
            subtitle="Tell us about your hospital to complete registration."
            accentColor={ACCENT}
          />
          <StepIndicator steps={STEPS} current={2} accent={ACCENT} />
          <UidPill />
          <ErrorBanner error={apiError} />

          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <FormField
              label="Hospital name" name="hospitalName"
              placeholder="e.g. Lagos University Teaching Hospital"
              value={hospitalName}
              onChange={(v) => { setHospitalName(v); setS2e(p => ({ ...p, hospitalName: "" })); }}
              error={s2e.hospitalName} required accentColor={ACCENT}
              hint={hospitalName ? "Pre-filled from NHIS record — edit if needed" : undefined}
            />
            <FormField
              label="Phone number" name="phone" type="tel"
              placeholder="+234 800 000 0000" value={phone}
              onChange={(v) => { setPhone(v); setS2e(p => ({ ...p, phone: "" })); }}
              error={s2e.phone} required accentColor={ACCENT}
            />
            <FormField
              label="Hospital address" name="address"
              placeholder="Street, City, State" value={address}
              onChange={(v) => { setAddress(v); setS2e(p => ({ ...p, address: "" })); }}
              error={s2e.address} required accentColor={ACCENT}
            />
          </div>

          <div style={{ marginTop: 18 }}>
            <SubmitButton label="Create hospital account" loading={loading} color={ACCENT} />
          </div>

          <p style={{ fontSize: 11, textAlign: "center", color: "#C8D0E0", marginTop: 12 }}>
            By registering you agree to our{" "}
            <a href="#" style={{ color: "#94A3B8" }}>Terms</a> and{" "}
            <a href="#" style={{ color: "#94A3B8" }}>Privacy Policy</a>
          </p>

          <BackBtn to={1} />
        </form>
      )}

    </AuthShell>
  );
}