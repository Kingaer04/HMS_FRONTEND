"use client";
import React, { useEffect, useState, useRef } from "react";

interface AuthShellProps {
  children: React.ReactNode;
  role: "hospital" | "doctor" | "receptionist" | "patient" | "lab-technician";
  mode: "login" | "register";
}

/* ─────────────────────────────────────────────
   SLIDE ILLUSTRATIONS  — one SVG per concept
   Each role has 2 slides that auto-advance
───────────────────────────────────────────── */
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
      bg: "#0B3D38",
      accent: "#2DD4BF",
      headline: "Total hospital control",
      sub: "Manage staff, departments, billing and every patient record from one secure dashboard.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Main hospital building */}
          <rect x="90" y="120" width="160" height="160" rx="6" fill="#0A2E2A"/>
          <rect x="90" y="120" width="160" height="160" rx="6" fill="url(#hgrad)" opacity="0.6"/>
          {/* Roof line accent */}
          <rect x="82" y="116" width="176" height="10" rx="3" fill="#1A4A45"/>
          {/* Cross / hospital sign */}
          <rect x="152" y="76" width="36" height="10" rx="5" fill="#2DD4BF"/>
          <rect x="163" y="65" width="14" height="32" rx="7" fill="#2DD4BF"/>
          {/* Windows — 4x3 grid */}
          {Array.from({length:4}).map((_,row) =>
            Array.from({length:3}).map((_,col) => {
              const lit = (row===0&&col===1)||(row===1&&col===2)||(row===2&&col===0);
              return <rect key={`w${row}${col}`} x={104+col*48} y={136+row*38} width="28" height="24" rx="3"
                fill={lit ? "#2DD4BF" : "rgba(255,255,255,0.06)"} opacity={lit?0.9:1}/>;
            })
          )}
          {/* Door */}
          <rect x="148" y="228" width="44" height="52" rx="4 4 0 0" fill="#2DD4BF" opacity="0.85"/>
          <circle cx="166" cy="256" r="3" fill="rgba(255,255,255,0.5)"/>
          {/* Left wing */}
          <rect x="30" y="170" width="62" height="110" rx="4" fill="#0A2E2A" opacity="0.7"/>
          {Array.from({length:3}).map((_,i)=>(
            <rect key={i} x={44} y={184+i*30} width="20" height="18" rx="2" fill="rgba(255,255,255,0.06)"/>
          ))}
          {/* Right wing */}
          <rect x="248" y="170" width="62" height="110" rx="4" fill="#0A2E2A" opacity="0.7"/>
          {Array.from({length:3}).map((_,i)=>(
            <rect key={i} x={276} y={184+i*30} width="20" height="18" rx="2" fill="rgba(255,255,255,0.06)"/>
          ))}
          {/* Ground shadow */}
          <ellipse cx="170" cy="286" rx="130" ry="9" fill="rgba(0,0,0,0.25)"/>
          {/* Ambulance */}
          <rect x="16" y="256" width="52" height="28" rx="4" fill="#1A4A45"/>
          <rect x="18" y="258" width="14" height="14" rx="2" fill="rgba(255,255,255,0.15)"/>
          <rect x="40" y="260" width="24" height="10" rx="2" fill="rgba(255,255,255,0.08)"/>
          <circle cx="28" cy="286" r="4" fill="#0A2E2A" stroke="#2DD4BF" strokeWidth="1.5"/>
          <circle cx="56" cy="286" r="4" fill="#0A2E2A" stroke="#2DD4BF" strokeWidth="1.5"/>
          <rect x="60" y="260" width="6" height="3" rx="1.5" fill="#2DD4BF" opacity="0.7"/>
          {/* Floating pill shapes */}
          <ellipse cx="36" cy="148" rx="14" ry="7" fill="#2DD4BF" opacity="0.18" transform="rotate(-30 36 148)"/>
          <ellipse cx="312" cy="190" rx="14" ry="7" fill="#2DD4BF" opacity="0.15" transform="rotate(20 312 190)"/>
          {/* Sparkles */}
          <circle cx="46" cy="100" r="2.5" fill="#2DD4BF" opacity="0.5"/>
          <circle cx="300" cy="110" r="2" fill="white" opacity="0.2"/>
          <circle cx="320" cy="150" r="3" fill="#2DD4BF" opacity="0.3"/>
          <defs>
            <linearGradient id="hgrad" x1="90" y1="120" x2="250" y2="280" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2DD4BF" stopOpacity="0.1"/>
              <stop offset="1" stopColor="#2DD4BF" stopOpacity="0"/>
            </linearGradient>
          </defs>
        </svg>
      ),
    },
    {
      bg: "#0B3D38",
      accent: "#2DD4BF",
      headline: "Real-time NHIS integration",
      sub: "Verify insurance, submit claims and track reimbursements seamlessly.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Shield */}
          <path d="M170 40 L260 80 L260 170 Q260 230 170 260 Q80 230 80 170 L80 80 Z" fill="#0A2E2A" stroke="rgba(45,212,191,0.3)" strokeWidth="1.5"/>
          <path d="M170 60 L242 94 L242 168 Q242 214 170 240 Q98 214 98 168 L98 94 Z" fill="rgba(45,212,191,0.08)"/>
          {/* Tick */}
          <path d="M130 155 L156 181 L210 127" stroke="#2DD4BF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
          {/* NHIS label */}
          <rect x="110" y="196" width="120" height="28" rx="14" fill="rgba(45,212,191,0.15)" stroke="rgba(45,212,191,0.4)" strokeWidth="1"/>
          <text x="170" y="215" textAnchor="middle" fill="#2DD4BF" fontSize="12" fontWeight="700">NHIS Verified</text>
          {/* Orbit rings */}
          <circle cx="170" cy="150" r="100" stroke="rgba(45,212,191,0.08)" strokeWidth="1" strokeDasharray="6 6"/>
          <circle cx="170" cy="150" r="130" stroke="rgba(45,212,191,0.05)" strokeWidth="1" strokeDasharray="4 8"/>
          {/* Floating data nodes */}
          {[[50,100],[290,90],[44,210],[296,220]].map(([cx,cy],i)=>(
            <circle key={i} cx={cx} cy={cy} r="6" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.4)" strokeWidth="1"/>
          ))}
        </svg>
      ),
    },
  ],

  doctor: [
    {
      bg: "#0A2E1E",
      accent: "#34D399",
      headline: "Your clinic, always ready",
      sub: "View your full schedule, active consultations and patient histories the moment you sign in.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Doctor figure */}
          <ellipse cx="170" cy="288" rx="110" ry="10" fill="rgba(0,0,0,0.2)"/>
          {/* White coat body */}
          <path d="M120 200 Q128 170 170 165 Q212 170 220 200 L228 290 H112 Z" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
          {/* Coat lapels */}
          <path d="M170 165 L148 190 L170 200 L192 190 Z" fill="rgba(255,255,255,0.06)"/>
          {/* Collar / tie accent */}
          <rect x="163" y="165" width="14" height="36" rx="3" fill="rgba(52,211,153,0.3)"/>
          {/* Head */}
          <circle cx="170" cy="138" r="36" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
          <circle cx="170" cy="136" r="24" fill="rgba(255,255,255,0.08)"/>
          {/* Face details */}
          <circle cx="160" cy="133" r="3" fill="rgba(255,255,255,0.3)"/>
          <circle cx="180" cy="133" r="3" fill="rgba(255,255,255,0.3)"/>
          <path d="M163 146 Q170 152 177 146" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
          {/* Stethoscope */}
          <path d="M148 188 Q136 216 140 236 Q144 252 160 254 Q176 254 180 238 Q184 224 174 210" stroke="#34D399" strokeWidth="3" strokeLinecap="round" fill="none"/>
          <circle cx="174" cy="210" r="8" fill="#34D399" opacity="0.85"/>
          <circle cx="174" cy="210" r="4" fill="rgba(255,255,255,0.6)"/>
          {/* Left floating card */}
          <rect x="22" y="180" width="78" height="52" rx="10" fill="rgba(52,211,153,0.12)" stroke="rgba(52,211,153,0.3)" strokeWidth="1"/>
          <text x="34" y="198" fill="rgba(52,211,153,0.7)" fontSize="9" fontWeight="600">PATIENTS</text>
          <text x="34" y="218" fill="white" fontSize="22" fontWeight="700" fontFamily="monospace">18</text>
          <text x="34" y="228" fill="rgba(255,255,255,0.3)" fontSize="8">Today</text>
          {/* Right floating card */}
          <rect x="240" y="165" width="82" height="52" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
          <text x="252" y="183" fill="rgba(255,255,255,0.4)" fontSize="9">Next in</text>
          <text x="252" y="203" fill="white" fontSize="22" fontWeight="700" fontFamily="monospace">4m</text>
          <text x="252" y="213" fill="rgba(255,255,255,0.3)" fontSize="8">Chukwu E.</text>
          {/* Clipboard in right hand */}
          <rect x="202" y="215" width="48" height="62" rx="6" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
          <rect x="212" y="228" width="28" height="4" rx="2" fill="rgba(255,255,255,0.25)"/>
          <rect x="212" y="238" width="20" height="3" rx="1.5" fill="rgba(255,255,255,0.1)"/>
          <rect x="212" y="246" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.1)"/>
          <rect x="212" y="254" width="18" height="3" rx="1.5" fill="rgba(255,255,255,0.1)"/>
          <rect x="214" y="220" width="20" height="12" rx="3" fill="rgba(255,255,255,0.1)"/>
        </svg>
      ),
    },
    {
      bg: "#0A2E1E",
      accent: "#34D399",
      headline: "Prescriptions, simplified",
      sub: "Write, send and track every prescription digitally. Lab requests auto-route to the right team.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Prescription pad */}
          <rect x="80" y="60" width="180" height="220" rx="12" fill="#0A2E1E" stroke="rgba(52,211,153,0.2)" strokeWidth="1.5"/>
          <rect x="80" y="60" width="180" height="48" rx="12 12 0 0" fill="rgba(52,211,153,0.15)"/>
          {/* Rx symbol */}
          <text x="100" y="96" fill="#34D399" fontSize="28" fontWeight="800">℞</text>
          <text x="138" y="84" fill="rgba(255,255,255,0.6)" fontSize="11" fontWeight="600">Prescription</text>
          <text x="138" y="98" fill="rgba(255,255,255,0.3)" fontSize="9">Dr. E. Okafor</text>
          {/* Lines */}
          {Array.from({length:7}).map((_,i)=>(
            <React.Fragment key={i}>
              <rect x="96" y={126+i*22} width={i%3===0?120:i%3===1?90:108} height="5" rx="2.5" fill="rgba(255,255,255,0.08)"/>
              {i%3===0 && <rect x="96" y={134+i*22} width="70" height="3" rx="1.5" fill="rgba(255,255,255,0.04)"/>}
            </React.Fragment>
          ))}
          {/* Signature line */}
          <line x1="96" y1="268" x2="200" y2="268" stroke="rgba(52,211,153,0.3)" strokeWidth="1"/>
          <path d="M100 264 Q114 256 122 264 Q130 272 140 260 Q150 252 158 264" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
          {/* Floating pills */}
          <rect x="268" y="120" width="50" height="22" rx="11" fill="rgba(52,211,153,0.15)" stroke="rgba(52,211,153,0.35)" strokeWidth="1"/>
          <line x1="293" y1="120" x2="293" y2="142" stroke="rgba(52,211,153,0.35)" strokeWidth="1"/>
          <rect x="22" y="160" width="50" height="22" rx="11" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
          <line x1="47" y1="160" x2="47" y2="182" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
          {/* Floating checkmarks */}
          <circle cx="290" cy="200" r="14" fill="rgba(52,211,153,0.15)" stroke="rgba(52,211,153,0.3)" strokeWidth="1"/>
          <path d="M284 200 L289 205 L297 194" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="36" cy="220" r="10" fill="rgba(52,211,153,0.1)" stroke="rgba(52,211,153,0.25)" strokeWidth="1"/>
          <path d="M32 220 L36 224 L42 215" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
  ],

  receptionist: [
    {
      bg: "#2C1400",
      accent: "#FB923C",
      headline: "The front desk, reimagined",
      sub: "Check patients in, manage the live queue and book appointments from one beautiful interface.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Desk surface */}
          <rect x="40" y="222" width="260" height="14" rx="4" fill="rgba(255,255,255,0.12)"/>
          <rect x="56" y="236" width="10" height="50" rx="3" fill="rgba(255,255,255,0.06)"/>
          <rect x="274" y="236" width="10" height="50" rx="3" fill="rgba(255,255,255,0.06)"/>
          {/* Monitor stand */}
          <rect x="157" y="210" width="26" height="14" rx="2" fill="rgba(255,255,255,0.08)"/>
          <rect x="140" y="220" width="60" height="4" rx="2" fill="rgba(255,255,255,0.08)"/>
          {/* Monitor */}
          <rect x="96" y="120" width="148" height="96" rx="10" fill="#1A0A00" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
          <rect x="104" y="128" width="132" height="80" rx="6" fill="rgba(0,0,0,0.4)"/>
          {/* Screen content — patient queue */}
          <rect x="112" y="136" width="70" height="6" rx="3" fill="rgba(255,255,255,0.35)"/>
          <rect x="192" y="134" width="36" height="10" rx="5" fill="rgba(251,146,60,0.4)"/>
          <text x="201" y="143" fill="#FB923C" fontSize="8" fontWeight="700">LIVE</text>
          {[
            {name:"Amaka J.",status:"Waiting",color:"#FB923C"},
            {name:"Chukwu E.",status:"In consult",color:"#34D399"},
            {name:"Fatima H.",status:"Checked in",color:"#A78BFA"},
          ].map((p,i)=>(
            <React.Fragment key={i}>
              <rect x="112" y={154+i*22} width="116" height="18" rx="4" fill="rgba(255,255,255,0.04)"/>
              <circle cx="122" cy={163+i*22} r="5" fill={p.color} opacity="0.7"/>
              <rect x="132" y={160+i*22} width="50" height="4" rx="2" fill="rgba(255,255,255,0.2)"/>
              <rect x="192" y={160+i*22} width="28" height="4" rx="2" fill={p.color} opacity="0.4"/>
            </React.Fragment>
          ))}
          {/* Receptionist silhouette (right side of desk) */}
          <circle cx="286" cy="176" r="20" fill="rgba(255,255,255,0.08)"/>
          <circle cx="286" cy="172" r="13" fill="rgba(255,255,255,0.06)"/>
          <path d="M262 222 Q266 196 286 193 Q306 196 310 222" fill="rgba(255,255,255,0.06)"/>
          {/* Queue number badge */}
          <rect x="294" y="118" width="40" height="36" rx="8" fill="rgba(251,146,60,0.15)" stroke="rgba(251,146,60,0.4)" strokeWidth="1"/>
          <text x="314" y="131" textAnchor="middle" fill="rgba(251,146,60,0.6)" fontSize="8">Queue</text>
          <text x="314" y="148" textAnchor="middle" fill="#FB923C" fontSize="20" fontWeight="800" fontFamily="monospace">12</text>
          {/* Desk items */}
          <rect x="56" y="194" width="34" height="28" rx="4" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
          {Array.from({length:3}).map((_,i)=>(
            <rect key={i} x="60" y={198+i*7} width="26" height="3" rx="1.5" fill="rgba(255,255,255,0.08)"/>
          ))}
          {/* Plant */}
          <path d="M40 222 Q46 200 40 182" stroke="rgba(255,255,255,0.12)" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <ellipse cx="40" cy="180" rx="9" ry="6" fill="rgba(52,211,153,0.15)" transform="rotate(-20 40 180)"/>
          <ellipse cx="48" cy="194" rx="8" ry="5" fill="rgba(52,211,153,0.1)" transform="rotate(15 48 194)"/>
          <ellipse cx="33" cy="198" rx="7" ry="5" fill="rgba(52,211,153,0.1)" transform="rotate(-10 33 198)"/>
        </svg>
      ),
    },
  ],

  patient: [
    {
      bg: "#130A24",
      accent: "#A78BFA",
      headline: "Your health, your records",
      sub: "Book appointments, view test results, track prescriptions and chat with your doctor — 24/7.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Phone frame */}
          <rect x="115" y="40" width="110" height="224" rx="20" fill="#0A0618" stroke="rgba(167,139,250,0.25)" strokeWidth="1.5"/>
          <rect x="123" y="56" width="94" height="192" rx="12" fill="rgba(0,0,0,0.5)"/>
          {/* Notch */}
          <rect x="153" y="48" width="34" height="8" rx="4" fill="rgba(0,0,0,0.5)"/>
          {/* Status bar */}
          <rect x="131" y="62" width="78" height="4" rx="2" fill="rgba(255,255,255,0.06)"/>
          {/* App header */}
          <rect x="131" y="72" width="78" height="22" rx="4" fill="rgba(167,139,250,0.15)"/>
          <rect x="137" y="78" width="40" height="5" rx="2.5" fill="rgba(255,255,255,0.4)"/>
          <circle cx="199" cy="83" r="6" fill="rgba(167,139,250,0.3)"/>
          {/* Health card widget */}
          <rect x="131" y="100" width="78" height="56" rx="8" fill="rgba(167,139,250,0.2)" stroke="rgba(167,139,250,0.35)" strokeWidth="1"/>
          <rect x="139" y="108" width="42" height="5" rx="2.5" fill="rgba(255,255,255,0.5)"/>
          <rect x="139" y="118" width="30" height="4" rx="2" fill="rgba(255,255,255,0.2)"/>
          <text x="139" y="142" fill="#A78BFA" fontSize="9" fontWeight="600">Fri 24 May · 10:30 AM</text>
          <text x="139" y="152" fill="rgba(255,255,255,0.4)" fontSize="8">Dr. E. Okafor · Cardiology</text>
          {/* Vitals grid */}
          <rect x="131" y="164" width="36" height="34" rx="6" fill="rgba(255,255,255,0.04)"/>
          <text x="137" y="175" fill="rgba(255,255,255,0.35)" fontSize="7">SpO₂</text>
          <text x="135" y="190" fill="#2DD4BF" fontSize="13" fontWeight="700" fontFamily="monospace">98%</text>
          <rect x="173" y="164" width="36" height="34" rx="6" fill="rgba(255,255,255,0.04)"/>
          <text x="179" y="175" fill="rgba(255,255,255,0.35)" fontSize="7">B.P.</text>
          <text x="175" y="190" fill="#A78BFA" fontSize="11" fontWeight="700" fontFamily="monospace">120/80</text>
          {/* Prescription row */}
          <rect x="131" y="204" width="78" height="20" rx="4" fill="rgba(255,255,255,0.04)"/>
          <rect x="137" y="210" width="44" height="4" rx="2" fill="rgba(255,255,255,0.12)"/>
          <rect x="137" y="217" width="28" height="3" rx="1.5" fill="rgba(255,255,255,0.06)"/>
          <rect x="189" y="209" width="14" height="10" rx="5" fill="rgba(52,211,153,0.3)"/>
          <text x="191" y="217" fill="#34D399" fontSize="7">✓</text>
          {/* Floating heart — left */}
          <path d="M52 140 C52 128 64 122 72 132 C80 122 92 128 92 140 C92 152 72 168 72 168 C72 168 52 152 52 140Z"
            fill="rgba(167,139,250,0.2)" stroke="rgba(167,139,250,0.4)" strokeWidth="1.5"/>
          <path d="M63 140 C63 135 67 133 70 137 C73 133 77 135 77 140 C77 145 70 151 70 151 C70 151 63 145 63 140Z"
            fill="rgba(167,139,250,0.35)"/>
          {/* Floating pill — right */}
          <rect x="258" y="150" width="48" height="22" rx="11" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.3)" strokeWidth="1"/>
          <line x1="282" y1="150" x2="282" y2="172" stroke="rgba(45,212,191,0.3)" strokeWidth="1"/>
          <text x="260" y="165" fill="rgba(45,212,191,0.6)" fontSize="9">5mg</text>
          <text x="284" y="165" fill="rgba(45,212,191,0.6)" fontSize="9">AM</text>
          {/* Bottom orbs */}
          <circle cx="60" cy="220" r="18" fill="rgba(167,139,250,0.08)" stroke="rgba(167,139,250,0.15)" strokeWidth="1"/>
          <circle cx="288" cy="200" r="14" fill="rgba(45,212,191,0.08)" stroke="rgba(45,212,191,0.15)" strokeWidth="1"/>
        </svg>
      ),
    },
  ],

  "lab-technician": [
    {
      bg: "#011828",
      accent: "#38BDF8",
      headline: "Results that save lives",
      sub: "Process lab requests, upload results and flag critical findings — fast, accurate, every time.",
      art: (
        <svg viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",maxHeight:280}}>
          {/* Three test tubes */}
          {([
            {x:92,  fill:"rgba(56,189,248,0.35)",  level:110, color:"#38BDF8"},
            {x:152, fill:"rgba(52,211,153,0.30)",   level:130, color:"#34D399"},
            {x:212, fill:"rgba(167,139,250,0.28)", level:98,  color:"#A78BFA"},
          ]).map((t,i)=>(
            <React.Fragment key={i}>
              {/* Tube glass */}
              <rect x={t.x} y={100} width="36" height="140" rx="18 18 0 0" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
              {/* Liquid */}
              <rect x={t.x+1} y={t.level} width="34" height={240-t.level} rx="0 0 17 17" fill={t.fill}/>
              {/* Bubbles in liquid */}
              <circle cx={t.x+10} cy={t.level+20} r="3" fill="rgba(255,255,255,0.15)"/>
              <circle cx={t.x+22} cy={t.level+36} r="2" fill="rgba(255,255,255,0.1)"/>
              {/* Cork */}
              <rect x={t.x+2} y={96} width="32" height="10" rx="4" fill="rgba(255,255,255,0.18)"/>
              {/* Value label */}
              <rect x={t.x-4} y={80} width="44" height="16" rx="8" fill={`${t.color}22`} stroke={`${t.color}44`} strokeWidth="1"/>
              <text x={t.x+18} y={91} textAnchor="middle" fill={t.color} fontSize="8" fontWeight="600">
                {i===0?"FBC":i===1?"LFT":"RFT"}
              </text>
            </React.Fragment>
          ))}
          {/* Ground */}
          <rect x="76" y="240" width="188" height="10" rx="5" fill="rgba(255,255,255,0.06)"/>
          <ellipse cx="170" cy="252" rx="100" ry="6" fill="rgba(0,0,0,0.25)"/>
          {/* Result chart — left */}
          <rect x="18" y="130" width="68" height="80" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
          <text x="28" y="146" fill="rgba(255,255,255,0.3)" fontSize="8">Results</text>
          <polyline points="28,198 40,178 52,188 64,162 76,170" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <rect x="28" y="200" width="56" height="1" fill="rgba(255,255,255,0.1)"/>
          {/* Microscope — right */}
          <rect x="278" y="160" width="12" height="80" rx="4" fill="rgba(255,255,255,0.1)"/>
          <ellipse cx="284" cy="160" rx="20" ry="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)" strokeWidth="1"/>
          <rect x="266" y="240" width="36" height="6" rx="3" fill="rgba(255,255,255,0.08)"/>
          <rect x="274" y="166" width="20" height="12" rx="2" fill="rgba(56,189,248,0.2)"/>
          <circle cx="284" cy="172" r="6" fill="rgba(56,189,248,0.15)" stroke="rgba(56,189,248,0.3)" strokeWidth="1"/>
          {/* Critical flag */}
          <rect x="264" y="100" width="60" height="36" rx="8" fill="rgba(239,68,68,0.15)" stroke="rgba(239,68,68,0.4)" strokeWidth="1"/>
          <text x="294" y="116" textAnchor="middle" fill="rgba(239,68,68,0.7)" fontSize="8" fontWeight="700">CRITICAL</text>
          <text x="294" y="130" textAnchor="middle" fill="#EF4444" fontSize="20" fontWeight="800" fontFamily="monospace">3</text>
          {/* Floating orbs */}
          {([[32,100,8],[316,180,6],[54,234,5],[300,250,4]]).map(([cx,cy,r],i)=>(
            <circle key={i} cx={cx} cy={cy} r={r} fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.2)" strokeWidth="1"/>
          ))}
        </svg>
      ),
    },
  ],
};

/* ─────────────────────────────────────────────
   SHELL COMPONENT
───────────────────────────────────────────── */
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

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center",
      background: "#EBEEF5",
      padding: 24, fontFamily: "var(--font-sans)",
    }}>
      {/* Card */}
      <div style={{
        display: "flex", width: "100%", maxWidth: 940, minHeight: 580,
        borderRadius: 24, overflow: "hidden",
        boxShadow: "0 40px 100px rgba(0,0,0,0.20), 0 8px 30px rgba(0,0,0,0.12)",
      }}>

        {/* ══ LEFT: illustration panel ══ */}
        <div
          className="hidden lg:flex"
          style={{
            width: 440, flexShrink: 0,
            background: slide.bg,
            flexDirection: "column",
            position: "relative",
            overflow: "hidden",
            transition: "background 0.5s ease",
          }}
        >
          {/* Noise grain overlay */}
          <div style={{
            position:"absolute",inset:0,opacity:0.035,pointerEvents:"none",
            backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize:"300px",
          }}/>

          {/* Accent glow */}
          <div style={{
            position:"absolute",top:-80,right:-80,
            width:360,height:360,borderRadius:"50%",
            background:acc,opacity:0.08,filter:"blur(80px)",
            pointerEvents:"none",
            transition:"background 0.5s ease",
          }}/>

          {/* Logo */}
          <div style={{ position:"relative",zIndex:10,padding:"28px 32px 0",display:"flex",alignItems:"center",gap:10 }}>
            <div style={{
              width:36,height:36,borderRadius:10,background:acc,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontWeight:800,fontSize:16,color:"#fff",
              boxShadow:`0 4px 16px ${acc}55`,
            }}>H</div>
            <div>
              <div style={{fontSize:15,fontWeight:700,color:"#fff",letterSpacing:"-0.01em"}}>HMS Nigeria</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.38)",marginTop:-1}}>Healthcare Management</div>
            </div>
          </div>

          {/* Illustration */}
          <div style={{
            flex:1,display:"flex",alignItems:"center",justifyContent:"center",
            padding:"20px 32px 8px",
            opacity: fading ? 0 : 1,
            transform: fading ? "translateY(8px)" : "translateY(0)",
            transition:"opacity 0.26s ease, transform 0.26s ease",
          }}>
            {slide.art}
          </div>

          {/* Text + dots */}
          <div style={{
            position:"relative",zIndex:10,padding:"4px 36px 36px",
            opacity: fading ? 0 : 1,
            transition:"opacity 0.26s ease",
          }}>
            <h2 style={{
              fontSize:22,fontWeight:800,color:"#fff",
              letterSpacing:"-0.025em",lineHeight:1.22,marginBottom:10,
            }}>{slide.headline}</h2>
            <p style={{
              fontSize:13,color:"rgba(255,255,255,0.5)",
              lineHeight:1.7,marginBottom:22,
            }}>{slide.sub}</p>

            {/* Dot carousel — exactly like the Lovebirds reference */}
            {slides.length > 1 && (
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                {slides.map((_,i)=>(
                  <button key={i} onClick={()=>goTo(i)} aria-label={`Slide ${i+1}`}
                    style={{
                      width: i===idx ? 22 : 7,
                      height: 7, borderRadius: 4,
                      border:"none",cursor:"pointer",padding:0,
                      background: i===idx ? acc : "rgba(255,255,255,0.28)",
                      transition:"all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ══ RIGHT: form panel ══ */}
        <div style={{ flex:1,background:"#fff",display:"flex",flexDirection:"column",overflowY:"auto" }}>

          {/* Top bar */}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"28px 44px 0" }}>
            {/* Mobile logo */}
            <div className="lg:hidden" style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:28,height:28,borderRadius:7,background:acc,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:12,color:"#fff"}}>H</div>
              <span style={{fontWeight:700,fontSize:13,color:"#0D1B2A"}}>HMS</span>
            </div>
            <div className="hidden lg:block"/>

            <span style={{fontSize:13,color:"#94A3B8"}}>
              {mode==="login" ? (
                <>Don&apos;t have an account?{" "}
                  <a href={`/register/${role}`} style={{color:acc,fontWeight:700,textDecoration:"none"}}>Sign up</a>
                </>
              ) : (
                <>Have an account?{" "}
                  <a href={`/login/${role}`} style={{color:acc,fontWeight:700,textDecoration:"none"}}>Sign in</a>
                </>
              )}
            </span>
          </div>

          {/* Form */}
          <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"24px 44px"}}>
            <div style={{width:"100%",maxWidth:368}}>
              {children}
            </div>
          </div>

          {/* Other roles row */}
          {mode==="login" && (
            <div style={{padding:"0 44px 16px"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <div style={{flex:1,height:"0.5px",background:"#F1F5F9"}}/>
                <span style={{fontSize:11,color:"#CBD5E1",fontWeight:500}}>or sign in as</span>
                <div style={{flex:1,height:"0.5px",background:"#F1F5F9"}}/>
              </div>
              <div style={{display:"flex",gap:7,justifyContent:"center",flexWrap:"wrap"}}>
                {(
                  role==="hospital" ? [
                    {label:"Doctor",href:"/login/doctor",color:"#34D399"},
                    {label:"Receptionist",href:"/login/receptionist",color:"#FB923C"},
                    {label:"Patient",href:"/login/patient",color:"#A78BFA"},
                    {label:"Lab Tech",href:"/login/lab-technician",color:"#38BDF8"},
                  ] :
                  role==="doctor" ? [
                    {label:"Admin",href:"/login/hospital",color:"#2DD4BF"},
                    {label:"Receptionist",href:"/login/receptionist",color:"#FB923C"},
                    {label:"Patient",href:"/login/patient",color:"#A78BFA"},
                  ] :
                  role==="receptionist" ? [
                    {label:"Admin",href:"/login/hospital",color:"#2DD4BF"},
                    {label:"Doctor",href:"/login/doctor",color:"#34D399"},
                  ] :
                  role==="patient" ? [
                    {label:"Admin",href:"/login/hospital",color:"#2DD4BF"},
                    {label:"Doctor",href:"/login/doctor",color:"#34D399"},
                  ] : [
                    {label:"Admin",href:"/login/hospital",color:"#2DD4BF"},
                    {label:"Doctor",href:"/login/doctor",color:"#34D399"},
                  ]
                ).map(({label,href,color})=>(
                  <a key={href} href={href} style={{
                    padding:"5px 14px",borderRadius:20,
                    background:`${color}10`,border:`1px solid ${color}28`,
                    fontSize:12,fontWeight:600,color,textDecoration:"none",
                    transition:"all 0.15s",
                  }}>{label}</a>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 44px 24px",borderTop:"1px solid #F8FAFC"}}>
            <span style={{fontSize:11,color:"#CBD5E1"}}>© 2026 HMS Nigeria</span>
            <div style={{display:"flex",gap:14}}>
              {["Privacy","Terms","Support"].map(l=>(
                <a key={l} href="#" style={{fontSize:11,color:"#CBD5E1",textDecoration:"none"}}>{l}</a>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
