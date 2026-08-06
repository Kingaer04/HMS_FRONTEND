"use client";
import React, { useEffect, useState, useRef } from "react";

interface AuthShellProps {
  children: React.ReactNode;
  role: "hospital" | "doctor" | "receptionist" | "patient" | "lab-technician";
  mode: "login" | "register";
}

interface Slide {
  bg: string;
  accent: string;
  headline: string;
  sub: string;
  art: React.ReactNode;
}

const ROLE_SLIDES: Record<string, Slide[]> = {
  hospital: [
    {
      bg: "#0B3D38", accent: "#2DD4BF",
      headline: "Total hospital control",
      sub: "Manage staff, departments, billing and every patient record from one secure dashboard.",
      art: (
        <svg viewBox="0 0 300 260" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:220}}>
          <rect x="75" y="100" width="150" height="148" rx="5" fill="#0A2E2A"/>
          <rect x="68" y="96" width="164" height="9" rx="3" fill="#1A4A45"/>
          <rect x="128" y="62" width="44" height="10" rx="5" fill="#2DD4BF"/>
          <rect x="141" y="50" width="18" height="34" rx="9" fill="#2DD4BF"/>
          {[[90,118,false],[137,118,true],[184,118,false],[90,154,false],[137,154,false],[184,154,true],[90,190,true],[137,190,false],[184,190,false]].map(([x,y,lit],i)=>(
            <rect key={i} x={x as number} y={y as number} width="26" height="22" rx="3" fill={lit?"#2DD4BF":"rgba(255,255,255,0.06)"} opacity={lit?0.9:1}/>
          ))}
          <rect x="132" y="208" width="36" height="40" rx="3 3 0 0" fill="#2DD4BF" opacity="0.85"/>
          <circle cx="143" cy="230" r="2.5" fill="rgba(255,255,255,0.5)"/>
          <rect x="18" y="142" width="58" height="106" rx="3" fill="#0A2E2A" opacity="0.7"/>
          <rect x="224" y="142" width="58" height="106" rx="3" fill="#0A2E2A" opacity="0.7"/>
          <rect x="28" y="158" width="18" height="16" rx="2" fill="rgba(255,255,255,0.06)"/>
          <rect x="28" y="182" width="18" height="16" rx="2" fill="rgba(255,255,255,0.04)"/>
          <rect x="234" y="158" width="18" height="16" rx="2" fill="#2DD4BF" opacity="0.4"/>
          <rect x="234" y="182" width="18" height="16" rx="2" fill="rgba(255,255,255,0.04)"/>
          <ellipse cx="150" cy="252" rx="120" ry="7" fill="rgba(0,0,0,0.22)"/>
          <rect x="14" y="226" width="46" height="24" rx="3" fill="#1A4A45"/>
          <rect x="16" y="228" width="12" height="12" rx="2" fill="rgba(255,255,255,0.15)"/>
          <circle cx="24" cy="252" r="4" fill="#0A2E2A" stroke="#2DD4BF" strokeWidth="1.5"/>
          <circle cx="48" cy="252" r="4" fill="#0A2E2A" stroke="#2DD4BF" strokeWidth="1.5"/>
          <ellipse cx="28" cy="118" rx="13" ry="6" fill="#2DD4BF" opacity="0.18" transform="rotate(-30 28 118)"/>
          <circle cx="38" cy="80" r="2.5" fill="#2DD4BF" opacity="0.5"/>
          <circle cx="272" cy="90" r="2" fill="white" opacity="0.2"/>
        </svg>
      ),
    },
    {
      bg: "#0B3D38", accent: "#2DD4BF",
      headline: "Real-time NHIS integration",
      sub: "Verify insurance, submit claims and track reimbursements seamlessly.",
      art: (
        <svg viewBox="0 0 280 240" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:200}}>
          <path d="M140 28 L216 64 L216 148 Q216 200 140 224 Q64 200 64 148 L64 64 Z" fill="#0A2E2A" stroke="rgba(45,212,191,.3)" strokeWidth="1.5"/>
          <path d="M140 46 L200 76 L200 146 Q200 188 140 208 Q80 188 80 146 L80 76 Z" fill="rgba(45,212,191,.07)"/>
          <path d="M108 130 L128 150 L174 104" stroke="#2DD4BF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
          <rect x="90" y="170" width="100" height="24" rx="12" fill="rgba(45,212,191,.15)" stroke="rgba(45,212,191,.4)" strokeWidth="1"/>
          <text x="140" y="187" textAnchor="middle" fill="#2DD4BF" fontSize="10" fontWeight="700">NHIS Verified</text>
          <circle cx="140" cy="130" r="88" stroke="rgba(45,212,191,.07)" strokeWidth="1" strokeDasharray="5 5"/>
          {[[44,80],[238,70],[40,180],[242,188]].map(([cx,cy],i)=>(
            <circle key={i} cx={cx} cy={cy} r="5" fill="rgba(45,212,191,.2)" stroke="rgba(45,212,191,.4)" strokeWidth="1"/>
          ))}
        </svg>
      ),
    },
  ],
  doctor: [
    {
      bg: "#0A2E1E", accent: "#34D399",
      headline: "Your clinic, always ready",
      sub: "View your full schedule, active consultations and patient histories the moment you sign in.",
      art: (
        <svg viewBox="0 0 280 250" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:210}}>
          <ellipse cx="140" cy="244" rx="90" ry="7" fill="rgba(0,0,0,.2)"/>
          <path d="M96 186 Q103 158 140 154 Q177 158 184 186 L192 244 H88 Z" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.12)" strokeWidth="1"/>
          <rect x="133" y="154" width="14" height="32" rx="3" fill="rgba(52,211,153,.3)"/>
          <circle cx="140" cy="120" r="34" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.14)" strokeWidth="1"/>
          <circle cx="140" cy="118" r="22" fill="rgba(255,255,255,.07)"/>
          <circle cx="131" cy="115" r="2.5" fill="rgba(255,255,255,.3)"/>
          <circle cx="149" cy="115" r="2.5" fill="rgba(255,255,255,.3)"/>
          <path d="M134 128 Q140 134 146 128" stroke="rgba(255,255,255,.3)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
          <path d="M118 174 Q107 200 111 218 Q115 232 130 233 Q145 233 149 218 Q153 205 144 192" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <circle cx="144" cy="192" r="7" fill="#34D399" opacity=".85"/>
          <circle cx="144" cy="192" r="3.5" fill="rgba(255,255,255,.6)"/>
          <rect x="14" y="164" width="70" height="50" rx="9" fill="rgba(52,211,153,.12)" stroke="rgba(52,211,153,.3)" strokeWidth="1"/>
          <text x="24" y="180" fill="rgba(52,211,153,.7)" fontSize="8" fontWeight="600">PATIENTS</text>
          <text x="24" y="200" fill="white" fontSize="20" fontWeight="700" fontFamily="monospace">18</text>
          <text x="24" y="210" fill="rgba(255,255,255,.3)" fontSize="7">Today</text>
          <rect x="198" y="148" width="70" height="50" rx="9" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.1)" strokeWidth="1"/>
          <text x="208" y="164" fill="rgba(255,255,255,.4)" fontSize="8">Next in</text>
          <text x="208" y="184" fill="white" fontSize="20" fontWeight="700" fontFamily="monospace">4m</text>
          <text x="208" y="194" fill="rgba(255,255,255,.3)" fontSize="7">Chukwu E.</text>
          <rect x="170" y="200" width="44" height="56" rx="5" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.1)" strokeWidth="1"/>
          <rect x="178" y="212" width="28" height="4" rx="2" fill="rgba(255,255,255,.25)"/>
          <rect x="178" y="222" width="20" height="3" rx="1.5" fill="rgba(255,255,255,.1)"/>
          <rect x="178" y="230" width="24" height="3" rx="1.5" fill="rgba(255,255,255,.1)"/>
        </svg>
      ),
    },
  ],
  receptionist: [
    {
      bg: "#2C1400", accent: "#FB923C",
      headline: "The front desk, reimagined",
      sub: "Check patients in, manage the live queue and book appointments from one beautiful interface.",
      art: (
        <svg viewBox="0 0 300 240" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:200}}>
          <rect x="40" y="170" width="220" height="12" rx="4" fill="rgba(255,255,255,.12)"/>
          <rect x="56" y="182" width="10" height="44" rx="3" fill="rgba(255,255,255,.06)"/>
          <rect x="234" y="182" width="10" height="44" rx="3" fill="rgba(255,255,255,.06)"/>
          <rect x="157" y="158" width="26" height="14" rx="2" fill="rgba(255,255,255,.08)"/>
          <rect x="96" y="80" width="108" height="82" rx="8" fill="#1A0A00" stroke="rgba(255,255,255,.12)" strokeWidth="1"/>
          <rect x="104" y="88" width="92" height="66" rx="4" fill="rgba(0,0,0,.4)"/>
          <rect x="112" y="96" width="50" height="5" rx="2.5" fill="rgba(255,255,255,.35)"/>
          <rect x="168" y="94" width="20" height="9" rx="4.5" fill="rgba(251,146,60,.4)"/>
          {[{c:"#FB923C"},{c:"#34D399"},{c:"#A78BFA"}].map((p,i)=>(
            <React.Fragment key={i}>
              <rect x="112" y={110+i*20} width="84" height="16" rx="3" fill="rgba(255,255,255,.04)"/>
              <circle cx="120" cy={118+i*20} r="4" fill={p.c} opacity=".7"/>
              <rect x="130" y={115+i*20} width="40" height="4" rx="2" fill="rgba(255,255,255,.2)"/>
            </React.Fragment>
          ))}
          <circle cx="246" cy="130" r="16" fill="rgba(255,255,255,.07)"/>
          <rect x="240" y="76" width="38" height="32" rx="7" fill="rgba(251,146,60,.15)" stroke="rgba(251,146,60,.4)" strokeWidth="1"/>
          <text x="259" y="88" textAnchor="middle" fill="rgba(251,146,60,.6)" fontSize="7" fontWeight="700">Queue</text>
          <text x="259" y="103" textAnchor="middle" fill="#FB923C" fontSize="18" fontWeight="800" fontFamily="monospace">12</text>
        </svg>
      ),
    },
  ],
  patient: [
    {
      bg: "#130A24", accent: "#A78BFA",
      headline: "Your health, your records",
      sub: "Book appointments, view test results, track prescriptions and chat with your doctor — 24/7.",
      art: (
        <svg viewBox="0 0 300 260" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:220}}>
          <rect x="100" y="30" width="100" height="210" rx="18" fill="#0A0618" stroke="rgba(167,139,250,.25)" strokeWidth="1.5"/>
          <rect x="108" y="44" width="84" height="188" rx="10" fill="rgba(0,0,0,.5)"/>
          <rect x="136" y="36" width="28" height="7" rx="3.5" fill="rgba(0,0,0,.5)"/>
          <rect x="112" y="56" width="76" height="18" rx="4" fill="rgba(167,139,250,.2)" stroke="rgba(167,139,250,.35)" strokeWidth=".5"/>
          <rect x="118" y="60" width="36" height="4" rx="2" fill="rgba(255,255,255,.45)"/>
          <text x="118" y="72" fill="#A78BFA" fontSize="8" fontWeight="600">Fri 24 May · 10:30</text>
          <rect x="112" y="82" width="36" height="30" rx="6" fill="rgba(255,255,255,.04)"/>
          <text x="117" y="92" fill="rgba(255,255,255,.35)" fontSize="7">SpO₂</text>
          <text x="115" y="106" fill="#2DD4BF" fontSize="13" fontWeight="700" fontFamily="monospace">98%</text>
          <rect x="152" y="82" width="36" height="30" rx="6" fill="rgba(255,255,255,.04)"/>
          <text x="157" y="92" fill="rgba(255,255,255,.35)" fontSize="7">B.P.</text>
          <text x="153" y="106" fill="#A78BFA" fontSize="11" fontWeight="700" fontFamily="monospace">120/80</text>
          <rect x="112" y="120" width="76" height="50" rx="5" fill="rgba(167,139,250,.1)" stroke="rgba(167,139,250,.2)" strokeWidth=".5"/>
          <rect x="118" y="128" width="44" height="4" rx="2" fill="rgba(255,255,255,.3)"/>
          <rect x="118" y="137" width="30" height="3" rx="1.5" fill="rgba(255,255,255,.15)"/>
          <rect x="118" y="145" width="50" height="3" rx="1.5" fill="rgba(255,255,255,.08)"/>
          <rect x="118" y="158" width="60" height="5" rx="2.5" fill="rgba(167,139,250,.3)"/>
          <path d="M34 110 C34 98 46 92 54 102 C62 92 74 98 74 110 C74 122 54 138 54 138 C54 138 34 122 34 110Z" fill="rgba(167,139,250,.2)" stroke="rgba(167,139,250,.4)" strokeWidth="1.5"/>
          <rect x="236" y="120" width="42" height="20" rx="10" fill="rgba(45,212,191,.12)" stroke="rgba(45,212,191,.3)" strokeWidth="1"/>
          <line x1="257" y1="120" x2="257" y2="140" stroke="rgba(45,212,191,.3)" strokeWidth="1"/>
        </svg>
      ),
    },
  ],
  "lab-technician": [
    {
      bg: "#011828", accent: "#38BDF8",
      headline: "Results that save lives",
      sub: "Process lab requests, upload results and flag critical findings — fast, accurate, every time.",
      art: (
        <svg viewBox="0 0 300 260" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:220}}>
          {([
            {x:70, fill:"rgba(56,189,248,.32)", level:110, color:"#38BDF8"},
            {x:132, fill:"rgba(52,211,153,.28)", level:130, color:"#34D399"},
            {x:194, fill:"rgba(167,139,250,.25)", level:96, color:"#A78BFA"},
          ]).map((t,i)=>(
            <React.Fragment key={i}>
              <rect x={t.x} y={90} width="34" height="130" rx="17 17 0 0" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.12)" strokeWidth="1"/>
              <rect x={t.x+1} y={t.level} width="32" height={220-t.level} rx="0 0 16 16" fill={t.fill}/>
              <circle cx={t.x+10} cy={t.level+16} r="2.5" fill="rgba(255,255,255,.15)"/>
              <rect x={t.x+2} y={87} width="30" height="8" rx="4" fill="rgba(255,255,255,.18)"/>
              <rect x={t.x-4} y={70} width="42" height="14" rx="7" fill={`${t.color}22`} stroke={`${t.color}44`} strokeWidth="1"/>
              <text x={t.x+17} y={81} textAnchor="middle" fill={t.color} fontSize="8" fontWeight="600">
                {i===0?"FBC":i===1?"LFT":"RFT"}
              </text>
            </React.Fragment>
          ))}
          <rect x="54" y="220" width="180" height="8" rx="4" fill="rgba(255,255,255,.06)"/>
          <ellipse cx="144" cy="230" rx="90" ry="5" fill="rgba(0,0,0,.2)"/>
          <rect x="14" y="120" width="52" height="70" rx="9" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.08)" strokeWidth="1"/>
          <text x="24" y="136" fill="rgba(255,255,255,.3)" fontSize="8">Results</text>
          <polyline points="22,178 32,158 42,168 52,144 62,152" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <rect x="242" y="84" width="48" height="32" rx="7" fill="rgba(239,68,68,.15)" stroke="rgba(239,68,68,.4)" strokeWidth="1"/>
          <text x="266" y="97" textAnchor="middle" fill="rgba(239,68,68,.7)" fontSize="7" fontWeight="700">CRITICAL</text>
          <text x="266" y="111" textAnchor="middle" fill="#EF4444" fontSize="18" fontWeight="800" fontFamily="monospace">3</text>
        </svg>
      ),
    },
  ],
};

export default function AuthShell({ children, role, mode }: AuthShellProps) {
  const slides = ROLE_SLIDES[role] ?? ROLE_SLIDES.hospital;
  const [idx, setIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function goTo(i: number) {
    if (i === idx || fading) return;
    setFading(true);
    setTimeout(() => { setIdx(i); setFading(false); }, 260);
  }

  useEffect(() => {
    if (slides.length < 2) return;
    timer.current = setTimeout(() => goTo((idx + 1) % slides.length), 5200);
    return () => { if (timer.current) clearTimeout(timer.current); };
  });

  const slide = slides[idx];
  const acc = slide.accent;

  const OTHER_ROLES = {
    hospital:         [{label:"Doctor",href:"/login/doctor",color:"#34D399"},{label:"Receptionist",href:"/login/receptionist",color:"#FB923C"},{label:"Patient",href:"/login/patient",color:"#A78BFA"},{label:"Lab Tech",href:"/login/lab-technician",color:"#38BDF8"}],
    doctor:           [{label:"Admin",href:"/login/hospital",color:"#2DD4BF"},{label:"Receptionist",href:"/login/receptionist",color:"#FB923C"},{label:"Patient",href:"/login/patient",color:"#A78BFA"}],
    receptionist:     [{label:"Admin",href:"/login/hospital",color:"#2DD4BF"},{label:"Doctor",href:"/login/doctor",color:"#34D399"}],
    patient:          [{label:"Admin",href:"/login/hospital",color:"#2DD4BF"},{label:"Doctor",href:"/login/doctor",color:"#34D399"}],
    "lab-technician": [{label:"Admin",href:"/login/hospital",color:"#2DD4BF"},{label:"Doctor",href:"/login/doctor",color:"#34D399"}],
  };

  return (
    /* ── Fullscreen fixed wrapper — no overflow, no scroll on outer page ── */
    <div style={{
      position: "fixed", inset: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "#EBEEF5",
      fontFamily: "var(--font-sans)",
      overflow: "hidden",
    }}>
      {/* ── Card — fills most of screen, scrolls internally if needed ── */}
      <div style={{
        display: "flex",
        width: "min(940px, calc(100vw - 32px))",
        height: "min(600px, calc(100vh - 32px))",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 32px 80px rgba(0,0,0,0.20), 0 8px 24px rgba(0,0,0,0.12)",
      }}>

        {/* ═══ LEFT — illustration panel ═══ */}
        <div
          className="hidden lg:flex"
          style={{
            width: 400, flexShrink: 0,
            background: slide.bg,
            flexDirection: "column",
            position: "relative", overflow: "hidden",
            transition: "background 0.5s ease",
          }}
        >
          {/* Noise */}
          <div style={{position:"absolute",inset:0,opacity:.035,pointerEvents:"none",backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")`,backgroundSize:"200px"}}/>
          {/* Glow */}
          <div style={{position:"absolute",top:-80,right:-80,width:320,height:320,borderRadius:"50%",background:acc,opacity:.08,filter:"blur(80px)",pointerEvents:"none",transition:"background 0.5s"}}/>

          {/* Logo */}
          <div style={{position:"relative",zIndex:10,padding:"24px 28px 0",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
            <div style={{width:34,height:34,borderRadius:9,background:acc,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:15,color:"#fff",boxShadow:`0 4px 14px ${acc}55`}}>H</div>
            <div>
              <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:"-0.01em"}}>HMS Nigeria</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.38)",marginTop:-1}}>Healthcare Management</div>
            </div>
          </div>

          {/* Illustration */}
          <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"12px 24px 6px",opacity:fading?0:1,transform:fading?"translateY(6px)":"translateY(0)",transition:"opacity 0.26s ease, transform 0.26s ease",overflow:"hidden"}}>
            {slide.art}
          </div>

          {/* Text + dots */}
          <div style={{position:"relative",zIndex:10,padding:"4px 28px 28px",flexShrink:0,opacity:fading?0:1,transition:"opacity 0.26s ease"}}>
            <h2 style={{fontSize:19,fontWeight:800,color:"#fff",letterSpacing:"-0.025em",lineHeight:1.25,marginBottom:8}}>{slide.headline}</h2>
            <p style={{fontSize:12,color:"rgba(255,255,255,.5)",lineHeight:1.65,marginBottom:18}}>{slide.sub}</p>
            {slides.length > 1 && (
              <div style={{display:"flex",gap:5,alignItems:"center"}}>
                {slides.map((_,i)=>(
                  <button key={i} onClick={()=>goTo(i)} aria-label={`Slide ${i+1}`}
                    style={{width:i===idx?20:6,height:6,borderRadius:3,border:"none",cursor:"pointer",padding:0,
                      background:i===idx?acc:"rgba(255,255,255,.28)",
                      transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)"}}/>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ═══ RIGHT — form panel (scrolls internally) ═══ */}
        <div style={{flex:1,background:"#fff",display:"flex",flexDirection:"column",overflow:"hidden"}}>

          {/* Top bar — fixed */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 36px 0",flexShrink:0}}>
            {/* Mobile logo */}
            <div className="lg:hidden" style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:26,height:26,borderRadius:7,background:acc,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:11,color:"#fff"}}>H</div>
              <span style={{fontWeight:700,fontSize:13,color:"#0D1B2A"}}>HMS</span>
            </div>
            <div className="hidden lg:block"/>
            <span style={{fontSize:13,color:"#94A3B8"}}>
              {mode==="login"
                ?<>Don&apos;t have an account?{" "}<a href={`/register/${role}`} style={{color:acc,fontWeight:700,textDecoration:"none"}}>Sign up</a></>
                :<>Have an account?{" "}<a href={`/login/${role}`} style={{color:acc,fontWeight:700,textDecoration:"none"}}>Sign in</a></>
              }
            </span>
          </div>

          {/* Scrollable form content */}
          <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column"}}>
            <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"16px 36px"}}>
              <div style={{width:"100%",maxWidth:360}}>
                {children}
              </div>
            </div>

            {/* Other roles */}
            {mode==="login" && (
              <div style={{padding:"0 36px 14px",flexShrink:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                  <div style={{flex:1,height:"0.5px",background:"#F1F5F9"}}/>
                  <span style={{fontSize:11,color:"#CBD5E1",fontWeight:500}}>or sign in as</span>
                  <div style={{flex:1,height:"0.5px",background:"#F1F5F9"}}/>
                </div>
                <div style={{display:"flex",gap:6,justifyContent:"center",flexWrap:"wrap"}}>
                  {OTHER_ROLES[role].map(({label,href,color})=>(
                    <a key={href} href={href} style={{padding:"4px 13px",borderRadius:20,background:`${color}10`,border:`1px solid ${color}28`,fontSize:12,fontWeight:600,color,textDecoration:"none"}}>
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 36px 18px",borderTop:"1px solid #F8FAFC",flexShrink:0}}>
              <span style={{fontSize:11,color:"#CBD5E1"}}>© 2026 HMS Nigeria</span>
              <div style={{display:"flex",gap:12}}>
                {["Privacy","Terms","Support"].map(l=>(
                  <a key={l} href="#" style={{fontSize:11,color:"#CBD5E1",textDecoration:"none"}}>{l}</a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
