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

const ACCENT = "#34D399";
const STEPS = [{ label: "Credentials" }, { label: "Personal" }, { label: "Professional" }];

const SPECIALIZATIONS = [
  "Cardiology","Neurology","Paediatrics","Obstetrics & Gynaecology",
  "General Surgery","Internal Medicine","Orthopaedics","Dermatology",
  "Ophthalmology","ENT","Psychiatry","Radiology","Anaesthesiology","Family Medicine",
];

export default function DoctorRegisterForm() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [step, setStep] = useState(0);

  // Step 0
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [s0e, setS0e] = useState<Record<string,string>>({});

  // Step 1
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [phone, setPhone]         = useState("");
  const [s1e, setS1e] = useState<Record<string,string>>({});

  // Step 2
  const [specialization, setSpec] = useState("");
  const [license, setLicense]     = useState("");
  const [s2e, setS2e] = useState<Record<string,string>>({});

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

  function step1Next(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!firstName.trim()) errs.firstName = "Required";
    if (!lastName.trim())  errs.lastName  = "Required";
    if (!phone.trim())     errs.phone     = "Phone number is required";
    if (Object.keys(errs).length) { setS1e(errs); return; }
    setS1e({}); setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!specialization) errs.spec    = "Select a specialization";
    if (!license.trim()) errs.license = "License number is required";
    if (Object.keys(errs).length) { setS2e(errs); return; }
    setS2e({}); setApiError(null); setLoading(true);
    try {
      const { data } = await authService.registerDoctor({
        firstName, lastName, email, password, phoneNumber: phone,
        specialization, licenseNumber: license,
      });
      setAuth(data.user, data.token, data.refreshToken);
      Cookies.set("hms-token", data.token, { expires: 1 });
      Cookies.set("hms-role", data.user.role, { expires: 1 });
      router.push("/doctor");
    } catch (err) {
      setApiError(parseApiError(err));
    } finally { setLoading(false); }
  }

  const backBtn = (to: number) => (
    <button type="button" onClick={()=>setStep(to)}
      style={{ width:"100%", marginTop:8, padding:"8px", border:"none",
        background:"none", color:"#B0B8CC", fontSize:12, cursor:"pointer" }}>
      ← Back
    </button>
  );

  return (
    <AuthShell role="doctor" mode="register">
      {step === 0 && (
        <form onSubmit={step0Next} noValidate>
          <FormHeading title="Create doctor account" subtitle="Set up your login credentials." accentColor={ACCENT}/>
          <StepIndicator steps={STEPS} current={0} accent={ACCENT}/>
          <div style={{display:"flex",flexDirection:"column",gap:13}}>
            <FormField label="Email address" name="email" type="email" placeholder="dr.okafor@hospital.ng"
              value={email} onChange={(v)=>{setEmail(v);setS0e(p=>({...p,email:""}))}}
              error={s0e.email} required accentColor={ACCENT} autoComplete="email"/>
            <FormField label="Password" name="password" type="password" placeholder="Minimum 8 characters"
              value={password} onChange={(v)=>{setPassword(v);setS0e(p=>({...p,password:""}))}}
              error={s0e.password} required accentColor={ACCENT} autoComplete="new-password"/>
            <FormField label="Confirm password" name="confirmPw" type="password" placeholder="Repeat password"
              value={confirmPw} onChange={(v)=>{setConfirmPw(v);setS0e(p=>({...p,confirmPw:""}))}}
              error={s0e.confirmPw} required accentColor={ACCENT} autoComplete="new-password"/>
          </div>
          <div style={{marginTop:18}}><SubmitButton label="Continue →" color={ACCENT}/></div>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={step1Next} noValidate>
          <FormHeading title="Personal details" subtitle="Tell us a bit about yourself." accentColor={ACCENT}/>
          <StepIndicator steps={STEPS} current={1} accent={ACCENT}/>
          <div style={{display:"flex",flexDirection:"column",gap:13}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <FormField label="First name" name="firstName" placeholder="Emeka"
                value={firstName} onChange={(v)=>{setFirstName(v);setS1e(p=>({...p,firstName:""}))}}
                error={s1e.firstName} required accentColor={ACCENT}/>
              <FormField label="Last name" name="lastName" placeholder="Okafor"
                value={lastName} onChange={(v)=>{setLastName(v);setS1e(p=>({...p,lastName:""}))}}
                error={s1e.lastName} required accentColor={ACCENT}/>
            </div>
            <FormField label="Phone number" name="phone" type="tel" placeholder="+234 800 000 0000"
              value={phone} onChange={(v)=>{setPhone(v);setS1e(p=>({...p,phone:""}))}}
              error={s1e.phone} required accentColor={ACCENT}/>
          </div>
          <div style={{marginTop:18}}><SubmitButton label="Continue →" color={ACCENT}/></div>
          {backBtn(0)}
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} noValidate>
          <FormHeading title="Professional info" subtitle="Enter your medical credentials." accentColor={ACCENT}/>
          <StepIndicator steps={STEPS} current={2} accent={ACCENT}/>
          <ErrorBanner error={apiError}/>
          <div style={{display:"flex",flexDirection:"column",gap:13}}>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              <label style={{fontSize:13,fontWeight:600,color:"#3D4F63"}}>
                Specialization <span style={{color:"#F87171"}}>*</span>
              </label>
              <div style={{position:"relative"}}>
                <select value={specialization} onChange={e=>setSpec(e.target.value)}
                  style={{width:"100%",height:44,padding:"0 36px 0 13px",borderRadius:9,appearance:"none",
                    border:`1.5px solid ${s2e.spec?"#F87171":"#E4E8F0"}`,
                    background:"#fff",color:specialization?"#060D1A":"#B0B8CC",
                    fontSize:13,fontFamily:"var(--font-sans)",outline:"none",cursor:"pointer"}}>
                  <option value="">Select specialization</option>
                  {SPECIALIZATIONS.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
                <svg style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}
                  width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M6 9l6 6 6-6" stroke="#8896A8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              {s2e.spec && <p style={{fontSize:12,color:"#F87171",margin:0}}>{s2e.spec}</p>}
            </div>
            <FormField label="Medical license number" name="license"
              placeholder="e.g. MDCN-12345" value={license}
              onChange={(v)=>{setLicense(v);setS2e(p=>({...p,license:""}))}}
              error={s2e.license} required accentColor={ACCENT}
              hint="Issued by the Medical and Dental Council of Nigeria"/>
          </div>
          <div style={{marginTop:18}}><SubmitButton label="Create account" loading={loading} color={ACCENT}/></div>
          {backBtn(1)}
        </form>
      )}
    </AuthShell>
  );
}
