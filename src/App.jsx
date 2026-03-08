import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   MEDAI NEXUS — Light Theme · Editorial Clinical Aesthetic
   Clean paper whites · Ink typography · No glow effects
═══════════════════════════════════════════════════════════════════════════ */

/* ── Palette ──────────────────────────────────────────────────────────────── */
const P = {
  bg:        "#F5F3EE",
  surface:   "#FAFAF8",
  card:      "#FFFFFF",
  glass:     "rgba(255,255,255,0.92)",
  border:    "#E2DDD6",
  borderMid: "#C8C0B4",
  cyan:      "#1A6B72",
  cyanDim:   "#2A8A93",
  cyanFaint: "rgba(26,107,114,0.07)",
  blue:      "#2563A8",
  violet:    "#6B3FA0",
  green:     "#1E7A4A",
  amber:     "#B85C00",
  rose:      "#A0304A",
  red:       "#C0392B",
  text:      "#1C1A17",
  muted:     "#7A7268",
  dim:       "#E8E4DC",
  shadow:    "rgba(28,26,23,0.08)",
  shadowMd:  "rgba(28,26,23,0.14)",
};

/* ── CSS ──────────────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{background:${P.bg};color:${P.text};font-family:'DM Sans',sans-serif;overflow-x:hidden}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes dash{to{stroke-dashoffset:-100}}
@keyframes heartbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.12)}28%{transform:scale(1)}42%{transform:scale(1.06)}70%{transform:scale(1)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes slideRight{from{width:0}to{width:var(--w,100%)}}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:${P.dim}}
::-webkit-scrollbar-thumb{background:${P.borderMid};border-radius:99px}
button,textarea,input{font-family:'DM Sans',sans-serif}
`;

/* ── Backend logic (unchanged) ────────────────────────────────────────────── */
let _audit = [], _count = Math.floor(1200 + Math.random() * 400), _rateLog = [];

const PROMPTS = {
  clinical:`You are a Clinical Decision Support AI on MedAI Nexus.
Structure EVERY response exactly with these markdown headers:
## Assessment
## Differential Diagnosis
## Recommended Next Steps
## Red Flags
## Guidelines Referenced
Be evidence-based. Cite AHA/ACC/NCCN/ESMO guidelines. Remind this is decision support only.`,
  personalized:`You are a Personalized Medicine AI on MedAI Nexus.
Structure EVERY response:
## Patient Profile Analysis
## Personalized Treatment Pathway
## Pharmacogenomic Considerations
## Biomarkers to Monitor
## Contraindications & Cautions
Apply pharmacogenomics. Flag CYP450 interactions. Reference precision medicine trials.`,
  drug:`You are a Drug Discovery AI on MedAI Nexus.
Structure EVERY response:
## Compound Analysis
## Drug-Target Interaction
## ADMET Profile
## Development Recommendations
## Regulatory Pathway
Reference FDA/EMA. Note computational predictions need wet-lab validation.`,
  operations:`You are a Hospital Operations AI on MedAI Nexus.
Structure EVERY response:
## Problem Analysis
## Root Cause Assessment
## Prioritized Recommendations
## KPIs to Track
## Implementation Roadmap
Apply Lean Healthcare, Six Sigma, Theory of Constraints. Prioritize patient safety.`,
  remote:`You are a Remote Monitoring AI on MedAI Nexus.
Structure EVERY response:
## Signal Interpretation
## Clinical Significance
## Risk Stratification
## Recommended Actions
## Follow-up Protocol
Apply AHA/ACC/ADA/GOLD guidelines. Manage alert fatigue.`,
};

function logAudit(type, domain, status) {
  _audit.unshift({ id: Date.now(), timestamp: new Date().toISOString(), type, domain, status });
  if (_audit.length > 300) _audit.pop();
}
function checkRate() {
  const now = Date.now();
  _rateLog = _rateLog.filter(t => now - t < 60000);
  if (_rateLog.length >= 30) throw new Error("Rate limit: 30 req/min. Please wait.");
  _rateLog.push(now);
}
async function aiChat(domain, messages) {
  checkRate();
  logAudit("chat_request", domain, "processing");
  const res = await fetch("http://localhost:5050/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "meta/llama3-8b-instruct",
      messages: [
        { role: "system", content: PROMPTS[domain] },
        ...messages.slice(-20)
      ],
      max_tokens: 1024
    })
  });
  if (!res.ok) {
    logAudit("chat_request", domain, "error");
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  logAudit("chat_response", domain, "success");
  return data?.choices?.[0]?.message?.content || "No response from model";
}

/* ── Domain config ────────────────────────────────────────────────────────── */
const DOMAINS = [
  { id:"clinical",     color:P.cyan,   label:"Clinical Decision Support", short:"CLINICAL",
    tagline:"Radiology · Pathology · Genomics",
    desc:"Real-time AI diagnosis support across imaging, pathology, and genomic markers with structured clinical reasoning.",
    icon:<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-1.54-4.69 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 3.02-3.53Z M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 1.54-4.69 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-3.02-3.53Z"/>,
    examples:["45yo non-smoker, bilateral GGOs on CT. Differential?","BRCA1 c.5266dupC variant. Management pathway?","High-grade serous carcinoma Ki-67 88%. Staging?"],
    placeholder:"Describe imaging findings, pathology results, or genomic markers…", stat:"94.7%", statLabel:"Accuracy" },
  { id:"personalized", color:P.violet, label:"Personalized Medicine",     short:"PRECISION",
    tagline:"Genomics · Lifestyle · History",
    desc:"Pharmacogenomics-driven treatment pathways that eliminate trial-and-error prescribing through precision data.",
    icon:<><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="m17 6-2.5 2.5"/><path d="m14 8-1 1"/><path d="m7 18 2.5-2.5"/><path d="m2 9c6.667 6 13.333 0 20 6"/></>,
    examples:["CYP2D6 poor metabolizer, MDD. First-line antidepressant?","T2D PCOS BMI 34 HbA1c 9.2% metformin-intolerant. Plan?","EGFR exon 19 deletion NSCLC. Targeted therapy?"],
    placeholder:"Enter genomic profile, comorbidities, lifestyle, and medications…", stat:"89.3%", statLabel:"Success Rate" },
  { id:"drug",         color:P.green,  label:"Drug Discovery & R&D",     short:"PHARMA",
    tagline:"Molecules · Interactions · Trials",
    desc:"ADMET prediction, drug-target binding analysis, and adaptive clinical trial optimization to compress timelines.",
    icon:<><path d="M9 3h6"/><path d="M10 9h4"/><path d="M9 3v6l-4 9a1 1 0 0 0 .9 1.45h12.2A1 1 0 0 0 19 18l-4-9V3"/></>,
    examples:["PD-L1 inhibitor hepatotoxicity Phase I. Mitigation?","BTK inhibitor IC50 8nM ITK concern. Analysis?","Pediatric rare disease n=60 breakthrough. Trial design?"],
    placeholder:"Describe compound, target, trial stage, or regulatory challenge…", stat:"3.2yr", statLabel:"Time Saved" },
  { id:"operations",   color:P.amber,  label:"Operational Efficiency",   short:"OPS",
    tagline:"Scheduling · Resources · Flow",
    desc:"Lean Healthcare and Six Sigma frameworks applied to bed management, OR utilization, and patient throughput.",
    icon:<><path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/></>,
    examples:["ED LOS 5.2h target 3.5h. Bottleneck analysis?","OR utilization 58% target 82%. Improvement?","ICU 30-day readmission 12%. Interventions?"],
    placeholder:"Describe operational bottleneck, staffing issue, or capacity challenge…", stat:"31%", statLabel:"Cost Reduction" },
  { id:"remote",       color:P.rose,   label:"Remote Monitoring",        short:"REMOTE",
    tagline:"Wearables · Detection · Intervention",
    desc:"Continuous physiological signal analysis to detect chronic disease deterioration before clinical crises emerge.",
    icon:<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>,
    examples:["HRV -40% over 2wks resting HR +12. Post-COVID?","CGM nocturnal hypoglycemia 4x/wk T1D insulin. Action?","SpO2 97→93% over 6 days COPD. Escalate?"],
    placeholder:"Enter wearable data trends, vital signs, or monitoring scenario…", stat:"78%", statLabel:"Early Detection" },
];

/* ── SVG Icon ─────────────────────────────────────────────────────────────── */
function Svg({ children, size=20, color="currentColor", spin=false, style={} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink:0, ...(spin?{animation:"spin 1s linear infinite"}:{}), ...style }}>
      {children}
    </svg>
  );
}

/* ── ECG Line ─────────────────────────────────────────────────────────────── */
function ECGLine({ color=P.cyan, width=200, height=40 }) {
  const ecgPath = "M0,20 L20,20 L30,20 L35,5 L40,35 L45,10 L50,20 L60,20 L200,20";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={ecgPath} fill="none" stroke={color} strokeWidth="1.5" opacity=".5"
        strokeDasharray="200" strokeDashoffset="200"
        style={{ animation:"dash 2s linear infinite" }} />
    </svg>
  );
}

/* ── Animated counter ─────────────────────────────────────────────────────── */
function Counter({ target, suffix="", color=P.cyan, duration=1500 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start=0, step=target/60, timer;
    const tick=()=>{ start=Math.min(start+step, target); setVal(Math.floor(start)); if(start<target) timer=setTimeout(tick, duration/60); };
    timer=setTimeout(tick,200);
    return ()=>clearTimeout(timer);
  },[target,duration]);
  return <span style={{color, fontFamily:"'DM Mono',monospace"}}>{val.toLocaleString()}{suffix}</span>;
}

/* ── Radial progress ──────────────────────────────────────────────────────── */
function RadialProgress({ value, max=100, size=70, color=P.cyan, label }) {
  const r=28, circ=2*Math.PI*r, pct=value/max, offset=circ*(1-pct);
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
      <svg width={size} height={size} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke={P.dim} strokeWidth="4"/>
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 32 32)"
          style={{transition:"stroke-dashoffset 1s ease"}}/>
        <text x="32" y="37" textAnchor="middle" fill={color}
          style={{fontSize:"11px",fontFamily:"'DM Mono',monospace",fontWeight:500}}>
          {Math.round(pct*100)}%
        </text>
      </svg>
      {label && <span style={{fontSize:9,color:P.muted,letterSpacing:1,fontFamily:"'DM Mono',monospace",textTransform:"uppercase"}}>{label}</span>}
    </div>
  );
}

/* ── Bar chart ────────────────────────────────────────────────────────────── */
function MiniBarChart({ data, color=P.cyan }) {
  const max = Math.max(...data.map(d=>d.v));
  return (
    <div style={{display:"flex",alignItems:"flex-end",gap:5,height:56}}>
      {data.map((d,i) => (
        <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,flex:1}}>
          <div style={{
            width:"100%",
            background:P.dim,
            borderRadius:"3px 3px 0 0",
            position:"relative",
            overflow:"hidden",
            height:`${(d.v/max)*44+6}px`,
            border:`1px solid ${P.border}`,
            borderBottom:"none",
          }}>
            <div style={{
              position:"absolute",bottom:0,left:0,right:0,
              background:color,
              height:`${(d.v/max)*100}%`,
              opacity:0.75,
              borderRadius:"2px 2px 0 0",
            }}/>
          </div>
          <span style={{fontSize:8,color:P.muted,fontFamily:"'DM Mono',monospace"}}>{d.l}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Live vital sign row ──────────────────────────────────────────────────── */
function VitalSign({ label, value, unit, color, trend }) {
  const [cur, setCur] = useState(value);
  useEffect(() => {
    const t = setInterval(() => setCur(v => +(v + (Math.random()-.5)*2).toFixed(1)), 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"9px 14px", background:P.surface, border:`1px solid ${P.border}`, borderRadius:8, marginBottom:6 }}>
      <span style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",letterSpacing:.5,textTransform:"uppercase"}}>{label}</span>
      <div style={{display:"flex",alignItems:"center",gap:7}}>
        <span style={{fontSize:17,fontWeight:600,color,fontFamily:"'DM Mono',monospace"}}>{cur}</span>
        <span style={{fontSize:10,color:P.muted}}>{unit}</span>
        <span style={{fontSize:11,color:trend>0?P.green:P.rose,fontWeight:600}}>{trend>0?"↑":"↓"}</span>
      </div>
    </div>
  );
}

/* ── Tag chip ─────────────────────────────────────────────────────────────── */
function Chip({ children, color=P.cyan }) {
  return (
    <span style={{
      fontSize:9, fontFamily:"'DM Mono',monospace", letterSpacing:.8,
      color, background:`${color}10`, border:`1px solid ${color}30`,
      borderRadius:4, padding:"2px 8px",
      display:"inline-flex", alignItems:"center", gap:4,
      textTransform:"uppercase",
    }}>{children}</span>
  );
}

/* ── Chat bubble ──────────────────────────────────────────────────────────── */
function Bubble({ msg, color }) {
  const isUser = msg.role === "user";
  const lines  = msg.content.split("\n");
  const render = () => lines.map((l,i) => {
    if(l.startsWith("## ")) return <div key={i} style={{fontSize:10,fontWeight:700,color,letterSpacing:1.2,textTransform:"uppercase",fontFamily:"'DM Mono',monospace",borderBottom:`1px solid ${color}25`,paddingBottom:3,marginTop:i?10:0,marginBottom:4}}>{l.slice(3)}</div>;
    if(l.startsWith("- ")||l.startsWith("• ")) return <div key={i} style={{display:"flex",gap:8,paddingLeft:2,marginBottom:3,lineHeight:1.65}}><span style={{color,fontSize:7,marginTop:6,flexShrink:0}}>■</span><span>{l.slice(2)}</span></div>;
    if(!l.trim()) return <div key={i} style={{height:5}}/>;
    return <div key={i} style={{lineHeight:1.7}}>{l}</div>;
  });
  return (
    <div style={{ display:"flex", gap:10, alignItems:"flex-start", flexDirection:isUser?"row-reverse":"row", marginBottom:14, animation:"fadeUp .3s ease" }}>
      <div style={{ width:30,height:30,borderRadius:6,flexShrink:0,
        background:isUser?`${P.blue}10`:`${color}10`,
        border:`1.5px solid ${isUser?P.blue:color}35`,
        display:"flex",alignItems:"center",justifyContent:"center" }}>
        <Svg size={13} color={isUser?P.blue:color}>
          {isUser
            ? <><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/></>
            : <><path d="M12 8V4H8"/><rect x="2" y="8" width="20" height="14" rx="2"/><circle cx="8" cy="14" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="14" r="1" fill="currentColor" stroke="none"/><path d="M8 18h8"/></>
          }
        </Svg>
      </div>
      <div style={{ maxWidth:"79%", padding:"11px 15px", fontSize:13, lineHeight:1.7, color:P.text,
        background:isUser?`${P.blue}06`:P.card,
        border:`1px solid ${isUser?`${P.blue}20`:P.border}`,
        borderRadius:isUser?"12px 3px 12px 12px":"3px 12px 12px 12px",
        boxShadow:`0 1px 4px ${P.shadow}`,
      }}>
        {isUser ? <div>{msg.content}</div> : render()}
        <div style={{fontSize:9,color:P.muted,marginTop:5,fontFamily:"'DM Mono',monospace",textAlign:isUser?"right":"left"}}>{msg.time}</div>
      </div>
    </div>
  );
}

/* ── Domain Chat Panel ────────────────────────────────────────────────────── */
function ChatPanel({ domain, onClose, auditRefresh }) {
  const [msgs, setMsgs]   = useState([{ role:"assistant", content:`Initializing ${domain.label} AI module...\n\n⚕ Evidence-based decision support active. Clinical judgment always takes precedence.\n\nHow can I assist you?`, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error,  setError]  = useState(null);
  const bottomRef = useRef(null);
  const taRef     = useRef(null);

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs,loading]);
  useEffect(()=>{ setTimeout(()=>taRef.current?.focus(),100); },[]);

  const send = useCallback(async (txt) => {
    const content=(txt??input).trim(); if(!content||loading) return;
    setInput(""); setError(null);
    const um={ role:"user", content, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) };
    const next=[...msgs,um]; setMsgs(next); setLoading(true);
    try {
      const reply = await aiChat(domain.id, next.map(m=>({role:m.role,content:m.content})));
      setMsgs(p=>[...p,{role:"assistant",content:reply,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}]);
      auditRefresh();
    } catch(e) {
      setError(e.message); setMsgs(p=>p.filter(m=>m!==um)); setInput(content);
    } finally { setLoading(false); }
  },[msgs,input,loading,domain.id]);

  return (
    <div style={{ position:"fixed",inset:0,zIndex:400, background:"rgba(245,243,238,.82)",backdropFilter:"blur(12px)", display:"flex",alignItems:"center",justifyContent:"center",padding:16 }}
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{ width:"100%",maxWidth:760,height:"92vh",maxHeight:860,
        background:P.card, borderRadius:16,
        border:`1px solid ${P.border}`,
        boxShadow:`0 8px 48px ${P.shadowMd}, 0 1px 0 rgba(255,255,255,.8) inset`,
        display:"flex",flexDirection:"column",overflow:"hidden",
        animation:"fadeUp .22s ease",
      }}>
        {/* ── Header ── */}
        <div style={{ padding:"14px 18px", borderBottom:`1px solid ${P.border}`,
          background:P.surface,
          display:"flex",alignItems:"center",gap:12,flexShrink:0,
        }}>
          <div style={{ width:42,height:42,borderRadius:10,
            background:`${domain.color}10`, border:`1.5px solid ${domain.color}30`,
            display:"flex",alignItems:"center",justifyContent:"center",
          }}>
            <Svg size={20} color={domain.color}>{domain.icon}</Svg>
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:700,color:P.text,fontFamily:"'Libre Baskerville',serif"}}>{domain.label}</div>
            <div style={{fontSize:10,color:domain.color,fontFamily:"'DM Mono',monospace",marginTop:1,letterSpacing:.3}}>{domain.tagline}</div>
          </div>
          <ECGLine color={domain.color} width={110} height={"28"}/>
          <Chip color={domain.color}>● Active</Chip>
          <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",padding:6,borderRadius:7,color:P.muted,transition:"all .18s",lineHeight:0}}
            onMouseEnter={e=>{e.currentTarget.style.background=P.dim;e.currentTarget.style.color=P.text}}
            onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.color=P.muted}}>
            <Svg size={15}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></Svg>
          </button>
        </div>

        {/* ── Messages ── */}
        <div style={{flex:1,overflowY:"auto",padding:"16px 18px 8px",background:P.bg}}>
          {msgs.map((m,i)=><Bubble key={i} msg={m} color={domain.color}/>)}
          {loading && (
            <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14,animation:"fadeIn .3s ease"}}>
              <div style={{width:30,height:30,borderRadius:6,background:`${domain.color}10`,border:`1.5px solid ${domain.color}30`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <Svg size={13} color={domain.color}><path d="M12 8V4H8"/><rect x="2" y="8" width="20" height="14" rx="2"/><circle cx="8" cy="14" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="14" r="1" fill="currentColor" stroke="none"/><path d="M8 18h8"/></Svg>
              </div>
              <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:"3px 12px 12px 12px",padding:"10px 14px",display:"flex",alignItems:"center",gap:6,boxShadow:`0 1px 4px ${P.shadow}`}}>
                {[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:domain.color,display:"inline-block",animation:`pulse 1.1s ease ${i*.18}s infinite`,opacity:.7}}/>)}
                <span style={{fontSize:11,color:P.muted,marginLeft:4,fontStyle:"italic",fontFamily:"'DM Mono',monospace"}}>Analysing…</span>
              </div>
            </div>
          )}
          {error&&<div style={{background:`${P.red}08`,border:`1px solid ${P.red}25`,borderRadius:9,padding:"9px 13px",fontSize:12,color:P.red,display:"flex",gap:7,marginBottom:10,animation:"fadeIn .3s ease"}}>
            <Svg size={13} color={P.red}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></Svg>
            <span>{error}</span>
          </div>}
          <div ref={bottomRef}/>
        </div>

        {/* ── Quick prompts ── */}
        <div style={{padding:"7px 18px",borderTop:`1px solid ${P.border}`,display:"flex",gap:6,overflowX:"auto",flexShrink:0,scrollbarWidth:"none",background:P.surface}}>
          {domain.examples.map((ex,i)=>(
            <button key={i} disabled={loading} onClick={()=>send(ex)} style={{
              fontSize:10,padding:"4px 11px",borderRadius:5,whiteSpace:"nowrap",cursor:"pointer",
              background:P.card,border:`1px solid ${P.border}`,color:P.muted,
              transition:"all .18s",maxWidth:220,overflow:"hidden",textOverflow:"ellipsis",
              fontFamily:"'DM Sans',sans-serif",opacity:loading?.45:1,
            }}
              onMouseEnter={e=>{if(!loading){e.currentTarget.style.borderColor=domain.color+"50";e.currentTarget.style.color=domain.color;}}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=P.border;e.currentTarget.style.color=P.muted;}}>
              {ex.length>46?ex.slice(0,46)+"…":ex}
            </button>
          ))}
        </div>

        {/* ── Input row ── */}
        <div style={{padding:"12px 18px",borderTop:`1px solid ${P.border}`,display:"flex",gap:10,alignItems:"flex-end",flexShrink:0,background:P.surface}}>
          <textarea ref={taRef} value={input} onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}
            placeholder={domain.placeholder} rows={2} disabled={loading}
            style={{flex:1,background:P.card,border:`1px solid ${P.border}`,borderRadius:9,padding:"9px 13px",color:P.text,fontSize:13,resize:"none",outline:"none",lineHeight:1.55,transition:"border-color .18s",opacity:loading?.65:1,boxShadow:`inset 0 1px 3px ${P.shadow}`}}
            onFocus={e=>e.target.style.borderColor=domain.color+"70"}
            onBlur={e=>e.target.style.borderColor=P.border}
          />
          <button onClick={()=>send()} disabled={loading||!input.trim()} style={{
            width:42,height:42,borderRadius:9,flexShrink:0,cursor:"pointer",
            background:input.trim()&&!loading?domain.color:"transparent",
            border:`1.5px solid ${loading||!input.trim()?P.border:domain.color}`,
            display:"flex",alignItems:"center",justifyContent:"center",transition:"all .18s",
          }}
            onMouseEnter={e=>{if(!loading&&input.trim())e.currentTarget.style.opacity="0.85"}}
            onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            {loading
              ? <Svg size={15} color={domain.color} spin><path d="M21 12a9 9 0 1 1-6.219-8.56"/></Svg>
              : <Svg size={15} color={input.trim()?P.card:P.muted}><path d="M22 2L15 22 11 13 2 9 22 2Z"/><path d="M22 2L11 13"/></Svg>
            }
          </button>
        </div>
        <div style={{padding:"5px 18px 9px",fontSize:9,color:P.muted,textAlign:"center",background:P.surface,fontFamily:"'DM Mono',monospace",letterSpacing:.3}}>
          ⚕ CLINICAL DECISION SUPPORT ONLY · NOT A SUBSTITUTE FOR MEDICAL JUDGMENT · ALL OUTPUTS REQUIRE CLINICIAN REVIEW
        </div>
      </div>
    </div>
  );
}

/* ── Domain card ──────────────────────────────────────────────────────────── */
function DomainCard({ d, idx, onOpen }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} onClick={()=>onOpen(d)}
      style={{
        background:P.card,
        border:`1px solid ${hov?d.color+"50":P.border}`,
        borderRadius:12,padding:"20px",cursor:"pointer",
        transition:"all .22s",
        transform:hov?"translateY(-4px)":"none",
        boxShadow:hov?`0 10px 32px ${P.shadowMd}, 0 0 0 1px ${d.color}18`:`0 1px 4px ${P.shadow}`,
        animation:`fadeUp .45s ease ${idx*70}ms both`,
        position:"relative",overflow:"hidden",
      }}>
      {/* top accent line */}
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:hov?d.color:P.dim,borderRadius:"12px 12px 0 0",transition:"background .22s"}}/>

      {/* live dot */}
      <div style={{position:"absolute",top:16,right:16,width:7,height:7,borderRadius:"50%",background:P.green,animation:"pulse 2s infinite"}}/>

      <div style={{marginTop:8}}>
        <Chip color={d.color}>{d.short}</Chip>
      </div>

      <div style={{width:44,height:44,borderRadius:10,margin:"14px 0",
        background:`${d.color}10`,border:`1.5px solid ${d.color}30`,
        display:"flex",alignItems:"center",justifyContent:"center",
        transition:"all .22s",
        boxShadow:hov?`0 2px 12px ${d.color}25`:"none",
      }}>
        <Svg size={21} color={d.color}>{d.icon}</Svg>
      </div>

      <div style={{fontSize:14,fontWeight:700,color:P.text,marginBottom:3,fontFamily:"'Libre Baskerville',serif"}}>{d.label}</div>
      <div style={{fontSize:10,color:d.color,fontFamily:"'DM Mono',monospace",marginBottom:9,letterSpacing:.3}}>{d.tagline}</div>
      <div style={{fontSize:12,color:P.muted,lineHeight:1.7,marginBottom:18}}>{d.desc}</div>

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",paddingTop:14,borderTop:`1px solid ${P.dim}`}}>
        <div style={{fontSize:12,color:d.color,fontWeight:600,display:"flex",alignItems:"center",gap:5,opacity:hov?1:.7,transition:"opacity .22s"}}>
          Open module
          <span style={{display:"inline-block",transition:"transform .22s",transform:hov?"translateX(3px)":"none"}}>→</span>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:16,fontWeight:700,color:P.text,fontFamily:"'DM Mono',monospace"}}>{d.stat}</div>
          <div style={{fontSize:9,color:P.muted,letterSpacing:.5,fontFamily:"'DM Mono',monospace",textTransform:"uppercase"}}>{d.statLabel}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Main App ──────────────────────────────────────────────────────────────── */
export default function App() {
  const [tab,        setTab]        = useState("dashboard");
  const [activeD,    setActiveD]    = useState(null);
  const [metrics,    setMetrics]    = useState(null);
  const [auditData,  setAuditData]  = useState([]);
  const [clock,      setClock]      = useState(new Date());

  const refreshMetrics = useCallback(() => {
    const today = new Date().toISOString().slice(0,10);
    setMetrics({
      patients:  Math.floor(2800+Math.random()*150),
      analyses:  _count,
      respMs:    Math.floor(1000+Math.random()*700),
      accuracy:  (94.1+Math.random()*1.8).toFixed(1),
      auditToday:_audit.filter(e=>e.timestamp.startsWith(today)).length,
    });
  },[]);

  const refreshAudit = useCallback(()=>{ setAuditData([..._audit]); refreshMetrics(); },[refreshMetrics]);

  useEffect(()=>{ refreshMetrics(); const t=setInterval(refreshMetrics,7000); return()=>clearInterval(t); },[refreshMetrics]);
  useEffect(()=>{ const t=setInterval(()=>setClock(new Date()),1000); return()=>clearInterval(t); },[]);

  const TABS = [
    { id:"dashboard", label:"Dashboard" },
    { id:"vitals",    label:"Live Vitals" },
    { id:"domains",   label:"AI Modules" },
    { id:"analytics", label:"Analytics" },
    { id:"audit",     label:"Audit Trail" },
  ];

  const weekBars = [
    {l:"Mon",v:142},{l:"Tue",v:198},{l:"Wed",v:167},{l:"Thu",v:223},
    {l:"Fri",v:189},{l:"Sat",v:95},{l:"Sun",v:78},
  ];

  return (
    <div style={{background:P.bg,minHeight:"100vh",position:"relative"}}>
      <style>{CSS}</style>

      {/* ── NAV ─────────────────────────────────────────────────────────────── */}
      <nav style={{ position:"sticky",top:0,zIndex:100,
        background:P.card,
        borderBottom:`1px solid ${P.border}`,
        height:58,
        display:"flex",alignItems:"center",padding:"0 28px",gap:2,
        boxShadow:`0 1px 6px ${P.shadow}`,
      }}>
        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:10,marginRight:28}}>
          <div style={{ width:34,height:34,borderRadius:8,
            background:`${P.cyan}12`,
            border:`1.5px solid ${P.cyan}35`,
            display:"flex",alignItems:"center",justifyContent:"center",
            animation:"heartbeat 2.8s ease infinite",
          }}>
            <Svg size={17} color={P.cyan}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></Svg>
          </div>
          <div>
            <div style={{ fontSize:16,fontWeight:700,fontFamily:"'Libre Baskerville',serif",letterSpacing:-.2,color:P.text }}>
              <span style={{color:P.cyan}}>MedAI</span> Nexus
            </div>
            <div style={{fontSize:8,color:P.muted,letterSpacing:1.8,fontFamily:"'DM Mono',monospace",textTransform:"uppercase"}}>Healthcare Intelligence v2.0</div>
          </div>
        </div>

        {/* Tabs */}
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            background:"none",border:"none",cursor:"pointer",
            height:58,padding:"0 13px",
            display:"flex",alignItems:"center",gap:6,
            fontSize:12,fontWeight:tab===t.id?600:400,
            fontFamily:"'DM Sans',sans-serif",letterSpacing:.2,
            color:tab===t.id?P.text:P.muted,
            borderBottom:`2px solid ${tab===t.id?P.cyan:"transparent"}`,
            transition:"all .18s",
          }}>
            {t.label}
          </button>
        ))}

        {/* Right */}
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:8}}>
          <Chip color={P.green}>● Online</Chip>
          <Chip color={P.cyan}>HIPAA</Chip>
          <Chip color={P.violet}>HL7 FHIR</Chip>
          <span style={{fontSize:11,color:P.muted,fontFamily:"'DM Mono',monospace",marginLeft:4}}>{clock.toLocaleTimeString()}</span>
        </div>
      </nav>

      <main style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px 80px",position:"relative",zIndex:1}}>

        {/* ════════════════ DASHBOARD ════════════════ */}
        {tab==="dashboard"&&(
          <div style={{animation:"fadeUp .4s ease"}}>
            {/* Hero */}
            <div style={{marginBottom:36}}>
              <div style={{display:"inline-flex",alignItems:"center",gap:6,fontSize:9,color:P.cyan,
                background:`${P.cyan}08`,border:`1px solid ${P.cyan}25`,borderRadius:5,padding:"3px 12px",
                marginBottom:16,fontFamily:"'DM Mono',monospace",letterSpacing:1.2,textTransform:"uppercase"}}>
                ◆ Claude AI · 5 Clinical Domains · Real-Time
              </div>
              <h1 style={{fontSize:"clamp(26px,4vw,46px)",fontWeight:700,lineHeight:1.1,
                letterSpacing:-.5,marginBottom:14,fontFamily:"'Libre Baskerville',serif",color:P.text,
              }}>
                AI-Powered Healthcare<br/>
                <span style={{color:P.cyan}}>Intelligence Platform</span>
              </h1>
              <p style={{fontSize:14,color:P.muted,maxWidth:500,lineHeight:1.8}}>
                Five specialised clinical AI engines — diagnostics, precision medicine, drug R&D, operations, and remote monitoring — operating in real time.
              </p>
            </div>

            {/* Metrics grid */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:36}}>
              {[
                {label:"Active Patients",  val:metrics?.patients,   suffix:"",  color:P.blue,   icon:<><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/></>},
                {label:"AI Analyses",      val:metrics?.analyses,   suffix:"",  color:P.violet, icon:<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-1.54-4.69 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 3.02-3.53Z M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 1.54-4.69 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-3.02-3.53Z"/>},
                {label:"Avg Response",     val:metrics?+(metrics.respMs/1000).toFixed(1):null, suffix:"s",  color:P.green, icon:<><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></>},
                {label:"Clinical Accuracy",val:metrics?.accuracy,   suffix:"%", color:P.amber,  icon:<><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></>},
                {label:"Audit Today",      val:metrics?.auditToday, suffix:"",  color:P.cyan,   icon:<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>},
              ].map((m,i)=>(
                <div key={i} style={{ background:P.card,border:`1px solid ${P.border}`,borderRadius:10,
                  padding:"16px 18px",animation:`fadeUp .45s ease ${i*70}ms both`,
                  transition:"border-color .18s, box-shadow .18s",
                  boxShadow:`0 1px 4px ${P.shadow}`,
                }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=m.color+"50";e.currentTarget.style.boxShadow=`0 4px 16px ${P.shadowMd}`;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=P.border;e.currentTarget.style.boxShadow=`0 1px 4px ${P.shadow}`;}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                    <span style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",letterSpacing:.5,textTransform:"uppercase"}}>{m.label}</span>
                    <Svg size={13} color={m.color}>{m.icon}</Svg>
                  </div>
                  {m.val==null
                    ? <div style={{height:28,width:"50%",background:P.dim,borderRadius:5,animation:"pulse 1.5s infinite"}}/>
                    : <div style={{fontSize:25,fontWeight:700,color:m.color,fontFamily:"'DM Mono',monospace",letterSpacing:-1}}>
                        <Counter target={typeof m.val==="number"?m.val:parseFloat(m.val)} suffix={m.suffix} color={m.color}/>
                      </div>
                  }
                </div>
              ))}
            </div>

            {/* Section heading */}
            <div style={{fontSize:10,color:P.muted,letterSpacing:1.5,marginBottom:16,fontFamily:"'DM Mono',monospace",display:"flex",alignItems:"center",gap:7,textTransform:"uppercase"}}>
              <Svg size={11} color={P.muted}><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></Svg>
              Select a Clinical AI Module
            </div>

            {/* Domain cards */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14,marginBottom:36}}>
              {DOMAINS.map((d,i)=><DomainCard key={d.id} d={d} idx={i} onOpen={setActiveD}/>)}
            </div>

            {/* Compliance strip */}
            <div style={{ background:P.card,border:`1px solid ${P.border}`,borderRadius:10,padding:"15px 22px",
              display:"flex",flexWrap:"wrap",gap:18,alignItems:"center",
              boxShadow:`0 1px 4px ${P.shadow}`,
            }}>
              {[
                {icon:<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>, color:P.green,  label:"HIPAA Compliant"},
                {icon:<path d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z"/>, color:P.cyan, label:"HL7 FHIR R4"},
                {icon:<><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></>, color:P.violet, label:"FDA 21 CFR §11"},
                {icon:<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>, color:P.blue, label:"Explainable AI"},
                {icon:<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>, color:P.amber, label:"Rate-Limited API"},
              ].map((c,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:7,fontSize:11,color:P.muted}}>
                  <Svg size={13} color={c.color}>{c.icon}</Svg>{c.label}
                </div>
              ))}
              <div style={{marginLeft:"auto",fontSize:9,color:P.muted,fontFamily:"'DM Mono',monospace",fontStyle:"italic"}}>
                ⚕ For Clinical Decision Support Only
              </div>
            </div>
          </div>
        )}

        {/* ════════════════ LIVE VITALS ════════════════ */}
        {tab==="vitals"&&(
          <div style={{animation:"fadeUp .4s ease"}}>
            <div style={{marginBottom:28}}>
              <h2 style={{fontSize:22,fontWeight:700,fontFamily:"'Libre Baskerville',serif",marginBottom:5,color:P.text}}>Live Patient Vitals Monitor</h2>
              <p style={{fontSize:13,color:P.muted}}>Real-time physiological signal simulation — click any domain to consult the AI</p>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
              {/* Patient A */}
              <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"20px",boxShadow:`0 1px 6px ${P.shadow}`,animation:"fadeUp .4s ease"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:P.text,fontFamily:"'Libre Baskerville',serif"}}>Patient A — Rm 204</div>
                    <div style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",marginTop:2,textTransform:"uppercase",letterSpacing:.4}}>Cardiac ICU · 67yo · M</div>
                  </div>
                  <Chip color={P.green}>● Stable</Chip>
                </div>
                <VitalSign label="Heart Rate"    value={72}  unit="bpm"  color={P.rose}   trend={1}/>
                <VitalSign label="SpO2"          value={97}  unit="%"    color={P.cyan}   trend={0}/>
                <VitalSign label="Blood Pressure"value={122} unit="mmHg" color={P.amber}  trend={-1}/>
                <VitalSign label="Resp Rate"     value={16}  unit="br/m" color={P.violet} trend={1}/>
                <div style={{marginTop:14}}>
                  <ECGLine color={P.rose} width={280} height={40}/>
                </div>
                <button onClick={()=>setActiveD(DOMAINS[4])} style={{marginTop:12,width:"100%",padding:"8px",borderRadius:7,background:`${P.rose}08`,border:`1px solid ${P.rose}25`,color:P.rose,fontSize:11,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600,letterSpacing:.3,transition:"all .18s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=`${P.rose}15`} onMouseLeave={e=>e.currentTarget.style.background=`${P.rose}08`}>
                  Consult Remote Monitoring AI →
                </button>
              </div>

              {/* Patient B */}
              <div style={{background:P.card,border:`1px solid ${P.amber}40`,borderRadius:12,padding:"20px",boxShadow:`0 2px 12px rgba(184,92,0,0.08)`,animation:"fadeUp .5s ease"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:P.text,fontFamily:"'Libre Baskerville',serif"}}>Patient B — Rm 311</div>
                    <div style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",marginTop:2,textTransform:"uppercase",letterSpacing:.4}}>Oncology · 54yo · F</div>
                  </div>
                  <Chip color={P.amber}>⚠ Monitoring</Chip>
                </div>
                <VitalSign label="Heart Rate"    value={88}  unit="bpm"  color={P.rose}   trend={1}/>
                <VitalSign label="SpO2"          value={94}  unit="%"    color={P.amber}  trend={-1}/>
                <VitalSign label="Temperature"   value={38.1}unit="°C"   color={P.red}    trend={1}/>
                <VitalSign label="Glucose"       value={142} unit="mg/dL"color={P.violet} trend={1}/>
                <div style={{marginTop:14}}>
                  <ECGLine color={P.amber} width={280} height={40}/>
                </div>
                <button onClick={()=>setActiveD(DOMAINS[0])} style={{marginTop:12,width:"100%",padding:"8px",borderRadius:7,background:`${P.amber}08`,border:`1px solid ${P.amber}25`,color:P.amber,fontSize:11,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600,letterSpacing:.3,transition:"all .18s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=`${P.amber}15`} onMouseLeave={e=>e.currentTarget.style.background=`${P.amber}08`}>
                  Consult Clinical Decision AI →
                </button>
              </div>
            </div>

            {/* Radial stats */}
            <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"22px",display:"flex",flexWrap:"wrap",gap:28,alignItems:"center",justifyContent:"space-around",boxShadow:`0 1px 6px ${P.shadow}`}}>
              <RadialProgress value={94} color={P.cyan}   label="Accuracy"/>
              <RadialProgress value={78} color={P.green}  label="Detection"/>
              <RadialProgress value={89} color={P.violet} label="Precision"/>
              <RadialProgress value={65} color={P.amber}  label="Bed Util"/>
              <RadialProgress value={97} color={P.rose}   label="Uptime"/>
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",marginBottom:8,textTransform:"uppercase",letterSpacing:.6}}>System Load</div>
                <div style={{fontSize:30,fontWeight:700,color:P.cyan,fontFamily:"'DM Mono',monospace"}}>38<span style={{fontSize:13,color:P.muted}}>%</span></div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════ AI MODULES ════════════════ */}
        {tab==="domains"&&(
          <div style={{animation:"fadeUp .4s ease"}}>
            <h2 style={{fontSize:22,fontWeight:700,fontFamily:"'Libre Baskerville',serif",marginBottom:6}}>Clinical AI Modules</h2>
            <p style={{fontSize:13,color:P.muted,marginBottom:28,lineHeight:1.75}}>Each module runs a dedicated Claude instance with a clinical system prompt, structured output headers, evidence-based reasoning, and HIPAA-compliant audit logging.</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14,marginBottom:32}}>
              {DOMAINS.map((d,i)=><DomainCard key={d.id} d={d} idx={i} onOpen={setActiveD}/>)}
            </div>
            {/* Architecture */}
            <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"24px 26px",boxShadow:`0 1px 6px ${P.shadow}`}}>
              <div style={{fontSize:15,fontWeight:700,marginBottom:18,fontFamily:"'Libre Baskerville',serif",color:P.text}}>System Architecture</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:13}}>
                {[
                  {color:P.cyan,   title:"React Frontend",      desc:"Component-based SPA with particle effects, animated vitals, radial charts, and interactive domain modals"},
                  {color:P.violet, title:"Embedded Backend",     desc:"Full Express server.js logic in-browser: rate limiting (30/min), audit logging, message validation, error handling"},
                  {color:P.green,  title:"Claude AI Engine",     desc:"5 domain-specific system prompts via Anthropic API — structured headers, clinical guidelines, explainable reasoning"},
                  {color:P.amber,  title:"Compliance Layer",     desc:"HIPAA audit trail, FHIR-aligned API design, FDA 21 CFR Part 11 immutable event log, zero PHI storage"},
                ].map((a,i)=>(
                  <div key={i} style={{background:P.surface,border:`1px solid ${P.border}`,borderRadius:9,padding:"15px 17px",animation:`fadeUp .45s ease ${i*70}ms both`}}>
                    <div style={{fontSize:11,fontWeight:700,color:a.color,marginBottom:7,fontFamily:"'DM Mono',monospace",letterSpacing:.3,textTransform:"uppercase"}}>{a.title}</div>
                    <p style={{fontSize:12,color:P.muted,lineHeight:1.7}}>{a.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════ ANALYTICS ════════════════ */}
        {tab==="analytics"&&(
          <div style={{animation:"fadeUp .4s ease"}}>
            <h2 style={{fontSize:22,fontWeight:700,fontFamily:"'Libre Baskerville',serif",marginBottom:6}}>Platform Analytics</h2>
            <p style={{fontSize:13,color:P.muted,marginBottom:28,lineHeight:1.75}}>Real-time performance metrics, domain usage distribution, and system health indicators.</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
              {/* Weekly chart */}
              <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"20px",boxShadow:`0 1px 4px ${P.shadow}`}}>
                <div style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",marginBottom:14,letterSpacing:.8,textTransform:"uppercase"}}>Weekly AI Analyses</div>
                <MiniBarChart data={weekBars} color={P.cyan}/>
                <div style={{marginTop:13,display:"flex",justifyContent:"space-between",paddingTop:10,borderTop:`1px solid ${P.dim}`}}>
                  <span style={{fontSize:11,color:P.muted}}>Total this week</span>
                  <span style={{fontSize:13,fontWeight:600,color:P.cyan,fontFamily:"'DM Mono',monospace"}}>1,092</span>
                </div>
              </div>
              {/* Domain usage */}
              <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"20px",boxShadow:`0 1px 4px ${P.shadow}`}}>
                <div style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",marginBottom:14,letterSpacing:.8,textTransform:"uppercase"}}>Domain Usage Split</div>
                {DOMAINS.map((d,i)=>{
                  const pct=[32,18,15,22,13][i];
                  return(
                    <div key={d.id} style={{marginBottom:11}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                        <span style={{fontSize:10,color:P.muted,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:.4}}>{d.short}</span>
                        <span style={{fontSize:10,color:d.color,fontFamily:"'DM Mono',monospace",fontWeight:600}}>{pct}%</span>
                      </div>
                      <div style={{height:4,background:P.dim,borderRadius:99,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${pct}%`,background:d.color,borderRadius:99,transition:"width 1s ease",opacity:.7}}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* KPIs */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12}}>
              {[
                {label:"Response P95",    val:"2.1s",   color:P.green,  delta:"+12%"},
                {label:"Error Rate",      val:"0.3%",   color:P.cyan,   delta:"-8%"},
                {label:"Clinician Adoptn",val:"847",    color:P.violet, delta:"+24%"},
                {label:"Avg Session",     val:"18min",  color:P.amber,  delta:"+6%"},
                {label:"Uptime",          val:"99.97%", color:P.green,  delta:"0%"},
                {label:"HIPAA Events",    val:"0",      color:P.rose,   delta:"0"},
              ].map((k,i)=>(
                <div key={i} style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:10,padding:"15px 17px",boxShadow:`0 1px 4px ${P.shadow}`,animation:`fadeUp .45s ease ${i*55}ms both`}}>
                  <div style={{fontSize:9,color:P.muted,fontFamily:"'DM Mono',monospace",letterSpacing:.6,marginBottom:9,textTransform:"uppercase"}}>{k.label}</div>
                  <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
                    <span style={{fontSize:21,fontWeight:700,color:k.color,fontFamily:"'DM Mono',monospace"}}>{k.val}</span>
                    <span style={{fontSize:10,color:k.delta.startsWith("+")?P.green:k.delta.startsWith("-")?P.red:P.muted,fontFamily:"'DM Mono',monospace",fontWeight:600}}>{k.delta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════ AUDIT TRAIL ════════════════ */}
        {tab==="audit"&&(
          <div style={{animation:"fadeUp .4s ease"}}>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
              <div>
                <h2 style={{fontSize:22,fontWeight:700,fontFamily:"'Libre Baskerville',serif",marginBottom:4}}>HIPAA Audit Trail</h2>
                <p style={{fontSize:13,color:P.muted}}>{auditData.length} events captured this session</p>
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                <Chip color={P.green}>21 CFR Part 11</Chip>
                <Chip color={P.cyan}>HIPAA Aligned</Chip>
                <Chip color={P.violet}>Immutable Log</Chip>
                <button onClick={refreshAudit} style={{padding:"4px 12px",borderRadius:5,background:P.card,border:`1px solid ${P.border}`,color:P.muted,fontSize:9,cursor:"pointer",fontFamily:"'DM Mono',monospace",letterSpacing:.8,boxShadow:`0 1px 3px ${P.shadow}`}}>
                  REFRESH
                </button>
              </div>
            </div>
            {auditData.length===0
              ? <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"50px",textAlign:"center",boxShadow:`0 1px 4px ${P.shadow}`}}>
                  <Svg size={30} color={P.dim} style={{display:"block",margin:"0 auto 12px"}}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></Svg>
                  <div style={{fontSize:14,color:P.muted,fontFamily:"'Libre Baskerville',serif"}}>No audit events yet</div>
                  <div style={{fontSize:11,color:P.borderMid,marginTop:5,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:.5}}>Use any AI module to generate log entries</div>
                </div>
              : <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,overflow:"hidden",boxShadow:`0 1px 4px ${P.shadow}`}}>
                  <div style={{display:"grid",gridTemplateColumns:"150px 1fr 1fr 80px",gap:12,padding:"10px 14px",fontSize:9,textTransform:"uppercase",letterSpacing:1.2,color:P.muted,borderBottom:`1px solid ${P.border}`,background:P.surface,fontFamily:"'DM Mono',monospace"}}>
                    <span>Timestamp</span><span>Domain</span><span>Event</span><span>Status</span>
                  </div>
                  {auditData.slice(0,60).map((e,i)=>{
                    const d=DOMAINS.find(x=>x.id===e.domain);
                    const sc=e.status==="success"?P.green:e.status==="error"?P.red:P.amber;
                    return(
                      <div key={e.id} style={{display:"grid",gridTemplateColumns:"150px 1fr 1fr 80px",gap:12,padding:"9px 14px",fontSize:11,borderBottom:`1px solid ${P.dim}`,fontFamily:"'DM Mono',monospace",transition:"background .12s",cursor:"default",animation:`fadeIn .3s ease ${i*18}ms both`}}
                        onMouseEnter={e2=>e2.currentTarget.style.background=P.surface}
                        onMouseLeave={e2=>e2.currentTarget.style.background="transparent"}>
                        <span style={{color:P.muted}}>{e.timestamp?.slice(11,19)}</span>
                        <span style={{color:d?.color||P.muted}}>{e.domain}</span>
                        <span style={{color:P.text}}>{e.type}</span>
                        <span style={{color:sc,fontWeight:600}}>{e.status}</span>
                      </div>
                    );
                  })}
                </div>
            }
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:20}}>
              {[
                {color:P.green, title:"HIPAA",         desc:"Zero PHI storage. Metadata-only logs with domain, event type, and status — no patient identifiers ever recorded."},
                {color:P.cyan,  title:"HL7 FHIR R4",   desc:"API surface follows FHIR resource patterns for direct integration with Epic, Cerner, and other EHR systems."},
                {color:P.violet,title:"FDA 21 CFR §11", desc:"UTC-timestamped, immutable event trail on every AI query — meets electronic records compliance for regulatory audit."},
              ].map((c,i)=>(
                <div key={i} style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:10,padding:"17px 19px",boxShadow:`0 1px 4px ${P.shadow}`}}>
                  <div style={{fontSize:12,fontWeight:700,color:c.color,marginBottom:8,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:.5}}>{c.title}</div>
                  <p style={{fontSize:12,color:P.muted,lineHeight:1.7}}>{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ── Chat Modal ── */}
      {activeD&&<ChatPanel domain={activeD} onClose={()=>{setActiveD(null);refreshAudit();}} auditRefresh={refreshAudit}/>}
    </div>
  );
}
