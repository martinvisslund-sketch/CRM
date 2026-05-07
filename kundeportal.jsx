import { useState, useEffect, useRef } from "react";

// ── MOCK DATA ──────────────────────────────────────────────────────────────
const MOCK_USER = {
  name: "Gjensidige Forsikring AS",
  email: "partner@gjensidige.no",
  category: "Forsikring",
  avatar: "GF",
  plan: "Pro",
  memberSince: "2022-03-15",
  creditsLeft: 38,
};

const now = new Date();
const daysAgo = (d) => new Date(now - d * 86400000).toISOString().slice(0, 10);

const LEADS = [
  { id: 1001, name: "Kari Nordmann", phone: "99 11 22 33", email: "kari@example.no", zip: "0150", message: "Trenger tilbud på bilforsikring for Toyota 2022 RAV4.", received: daysAgo(0), status: "ny", replied: false, won: null, value: 4800, source: "Tilbudstorget", tags: ["bil", "prioritert"] },
  { id: 1002, name: "Per Hansen", phone: "98 77 66 55", email: "per.h@gmail.com", zip: "5003", message: "Ønsker fullkasko på BMW X5 2021 + innboforsikring.", received: daysAgo(1), status: "kontaktet", replied: true, won: null, value: 9200, source: "Tilbudstorget", tags: ["bil", "innbo"] },
  { id: 1003, name: "Maja Eriksen", phone: "47 55 66 77", email: "maja@firma.no", zip: "7010", message: "Skal sammenligne forsikring for næringsbygg 600 kvm.", received: daysAgo(2), status: "tilbud_sendt", replied: true, won: null, value: 22000, source: "Tilbudstorget", tags: ["næring"] },
  { id: 1004, name: "Thomas Berg", phone: "91 23 45 67", email: "t.berg@outlook.com", zip: "0580", message: "Reiseforsikring for familien, 2 voksne 2 barn.", received: daysAgo(3), status: "vunnet", replied: true, won: true, value: 3200, source: "Tilbudstorget", tags: ["reise"] },
  { id: 1005, name: "Ine Sørensen", phone: "93 00 11 22", email: "ine.s@icloud.com", zip: "4006", message: "Helseforsikring for meg og ektefelle.", received: daysAgo(4), status: "tapt", replied: true, won: false, value: 6400, source: "Tilbudstorget", tags: ["helse"] },
  { id: 1006, name: "Lars Dahl", phone: "90 44 55 66", email: "lars@dahl.no", zip: "1337", message: "Innboforsikring for leilighet 65 kvm i Oslo.", received: daysAgo(5), status: "vunnet", replied: true, won: true, value: 2800, source: "Tilbudstorget", tags: ["innbo"] },
  { id: 1007, name: "Siri Moe", phone: "46 78 90 12", email: "siri.moe@hotmail.com", zip: "9008", message: "Kombinert bilforsikring + reiseforsikring for enslig.", received: daysAgo(6), status: "tapt", replied: true, won: false, value: 5100, source: "Tilbudstorget", tags: ["bil", "reise"] },
  { id: 1008, name: "Erik Paulsen", phone: "95 67 12 34", email: "erik@paulsen.as", zip: "3110", message: "Forsikring for varebil + 3 ansatte.", received: daysAgo(7), status: "vunnet", replied: true, won: true, value: 14500, source: "Tilbudstorget", tags: ["næring", "prioritert"] },
  { id: 1009, name: "Nina Vik", phone: "92 34 56 78", email: "nina.vik@yahoo.no", zip: "2317", message: "Trenger villa-forsikring for bolig bygget 1989.", received: daysAgo(8), status: "kontaktet", replied: true, won: null, value: 7600, source: "Tilbudstorget", tags: ["innbo"] },
  { id: 1010, name: "Ole Mørk", phone: "48 11 22 33", email: "ole@mork.no", zip: "6002", message: "MC-forsikring for Harley-Davidson 2020.", received: daysAgo(9), status: "ny", replied: false, won: null, value: 3900, source: "Tilbudstorget", tags: ["bil"] },
];

const ACTIVITY_LOG = {
  1001: [{ time: "09:14", text: "Lead mottatt fra Tilbudstorget" }],
  1002: [
    { time: "08:02", text: "Lead mottatt" },
    { time: "10:30", text: "Kontaktet per telefon" },
    { time: "11:15", text: "Tilbud diskutert" },
  ],
  1004: [
    { time: "12:00", text: "Lead mottatt" },
    { time: "13:45", text: "E-post sendt med tilbud" },
    { time: "15:30", text: "Kunde aksepterte tilbud — Vunnet ✓" },
  ],
};

const INVOICES = [
  { id: "INV-2026-04", date: "2026-04-01", amount: 1490, status: "betalt", leads: 12 },
  { id: "INV-2026-03", date: "2026-03-01", amount: 1490, status: "betalt", leads: 15 },
  { id: "INV-2026-02", date: "2026-02-01", amount: 1490, status: "betalt", leads: 11 },
  { id: "INV-2026-01", date: "2026-01-01", amount: 990, status: "betalt", leads: 8 },
];

const NOTIFICATIONS = [
  { id: 1, type: "lead", text: "Nytt lead mottatt: Kari Nordmann (Bilforsikring)", time: "9 min siden", read: false },
  { id: 2, type: "lead", text: "Nytt lead mottatt: Ole Mørk (MC-forsikring)", time: "2 timer siden", read: false },
  { id: 3, type: "info", text: "Månedlig rapport for april er klar", time: "1 dag siden", read: true },
  { id: 4, type: "warning", text: "Du har 38 credits igjen denne måneden", time: "2 dager siden", read: true },
];

// ── CSS ────────────────────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Lora:wght@400;600;700&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#f4f6fb;
  --sidebar:#0d1b2e;
  --sidebar-hover:rgba(255,255,255,0.06);
  --sidebar-active:rgba(56,139,255,0.2);
  --blue:#2563eb;
  --blue-light:#3b82f6;
  --blue-pale:#eff6ff;
  --green:#10b981;
  --green-pale:#ecfdf5;
  --red:#ef4444;
  --red-pale:#fef2f2;
  --orange:#f59e0b;
  --orange-pale:#fffbeb;
  --navy:#0d1b2e;
  --white:#ffffff;
  --gray-50:#f8fafc;
  --gray-100:#f1f5f9;
  --gray-200:#e2e8f0;
  --gray-300:#cbd5e1;
  --gray-400:#94a3b8;
  --gray-500:#64748b;
  --gray-600:#475569;
  --gray-800:#1e293b;
  --radius:14px;
  --shadow:0 2px 16px rgba(0,0,0,0.07);
  --shadow-lg:0 8px 40px rgba(0,0,0,0.12);
}
body{font-family:'Sora',sans-serif;background:var(--bg);color:var(--gray-800);min-height:100vh}

/* LOGIN */
.login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0d1b2e 0%,#1a3060 50%,#0f2240 100%);position:relative;overflow:hidden;padding:24px}
.login-bg-circle{position:absolute;border-radius:50%;pointer-events:none}
.login-card{background:white;border-radius:24px;padding:44px 40px;width:100%;max-width:420px;box-shadow:0 32px 80px rgba(0,0,0,0.35);position:relative;z-index:2;animation:popIn .35s cubic-bezier(.34,1.56,.64,1)}
@keyframes popIn{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}
.login-logo{font-family:'Lora',serif;font-size:24px;font-weight:700;color:var(--navy);margin-bottom:6px;display:flex;align-items:center;gap:8px}
.login-logo span{color:var(--blue)}
.login-badge{display:inline-flex;align-items:center;background:var(--blue-pale);color:var(--blue);font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:4px 10px;border-radius:100px;margin-bottom:28px}
.login-title{font-family:'Lora',serif;font-size:26px;font-weight:700;color:var(--navy);margin-bottom:6px}
.login-sub{font-size:13px;color:var(--gray-500);margin-bottom:28px;line-height:1.6}
.field{margin-bottom:18px}
.field label{display:block;font-size:12px;font-weight:700;color:var(--gray-600);letter-spacing:.4px;text-transform:uppercase;margin-bottom:7px}
.field input{width:100%;padding:13px 15px;border:2px solid var(--gray-200);border-radius:11px;font-size:15px;font-family:'Sora',sans-serif;outline:none;transition:border-color .15s,box-shadow .15s}
.field input:focus{border-color:var(--blue-light);box-shadow:0 0 0 3px rgba(59,130,246,0.1)}
.login-btn{width:100%;padding:14px;background:var(--navy);color:white;border:none;border-radius:12px;font-size:15px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;transition:background .2s,transform .1s;margin-top:6px}
.login-btn:hover{background:var(--blue);transform:translateY(-1px)}
.login-hint{font-size:12px;color:var(--gray-400);text-align:center;margin-top:16px}

/* SHELL */
.shell{display:flex;min-height:100vh}
.sidebar{width:252px;flex-shrink:0;background:var(--sidebar);display:flex;flex-direction:column;position:fixed;top:0;left:0;height:100vh;z-index:100;overflow-y:auto}
.sidebar-top{padding:24px 18px;border-bottom:1px solid rgba(255,255,255,0.06)}
.sidebar-logo{font-family:'Lora',serif;font-size:17px;font-weight:700;color:white;display:flex;align-items:center;gap:8px}
.sidebar-logo span{color:#60a5fa}
.sidebar-logo small{display:block;font-size:10px;color:rgba(255,255,255,.35);font-family:'Sora',sans-serif;font-weight:400;margin-top:2px}
.user-chip{display:flex;align-items:center;gap:10px;margin-top:16px;padding:10px 12px;background:rgba(255,255,255,.05);border-radius:10px}
.user-av{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--blue),#7c3aed);color:white;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.user-name{font-size:12px;font-weight:600;color:white;line-height:1.3}
.user-cat{font-size:11px;color:rgba(255,255,255,.4)}
.sidebar-nav{flex:1;padding:14px 10px}
.nav-section-label{font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.25);padding:10px 10px 6px}
.nav-item{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:10px;cursor:pointer;color:rgba(255,255,255,.55);font-size:13px;font-weight:500;transition:all .15s;margin-bottom:1px;position:relative}
.nav-item:hover{background:var(--sidebar-hover);color:rgba(255,255,255,.85)}
.nav-item.active{background:var(--sidebar-active);color:white}
.nav-item .n-icon{font-size:17px;width:22px;flex-shrink:0}
.nav-badge{margin-left:auto;background:#ef4444;color:white;font-size:10px;font-weight:700;padding:2px 7px;border-radius:100px}
.sidebar-bottom{padding:14px 10px;border-top:1px solid rgba(255,255,255,.06)}

/* TOPBAR */
.main{margin-left:252px;min-height:100vh;display:flex;flex-direction:column}
.topbar{background:white;border-bottom:1px solid var(--gray-200);padding:0 28px;height:60px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:50}
.topbar-title{font-family:'Lora',serif;font-size:19px;font-weight:700;color:var(--navy)}
.topbar-right{display:flex;align-items:center;gap:14px}
.notif-btn{position:relative;background:var(--gray-100);border:none;width:38px;height:38px;border-radius:50%;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;transition:background .15s}
.notif-btn:hover{background:var(--gray-200)}
.notif-dot{position:absolute;top:6px;right:6px;width:9px;height:9px;border-radius:50%;background:#ef4444;border:2px solid white}
.content{flex:1;padding:28px}

/* CARDS / GRID */
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px;margin-bottom:24px}
.stat-card{background:white;border-radius:var(--radius);padding:22px;box-shadow:var(--shadow);position:relative;overflow:hidden;transition:transform .2s,box-shadow .2s}
.stat-card:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg)}
.stat-card::after{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:var(--accent,var(--blue))}
.stat-lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--gray-400);margin-bottom:12px}
.stat-val{font-family:'Lora',serif;font-size:36px;font-weight:700;color:var(--navy);line-height:1}
.stat-sub{font-size:12px;margin-top:6px;font-weight:500}
.stat-sub.up{color:var(--green)}
.stat-sub.down{color:var(--red)}
.stat-sub.neutral{color:var(--gray-400)}

/* PANEL */
.panel{background:white;border-radius:var(--radius);box-shadow:var(--shadow);overflow:hidden;margin-bottom:22px}
.panel-header{padding:18px 22px;border-bottom:1px solid var(--gray-100);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.panel-title{font-size:15px;font-weight:700;color:var(--navy)}
.panel-sub{font-size:12px;color:var(--gray-400);margin-top:2px}

/* TABLE */
table{width:100%;border-collapse:collapse}
thead tr{background:var(--gray-50)}
th{text-align:left;padding:11px 18px;font-size:10px;font-weight:700;letter-spacing:.9px;text-transform:uppercase;color:var(--gray-400);border-bottom:1px solid var(--gray-200)}
td{padding:13px 18px;border-bottom:1px solid var(--gray-100);font-size:13px;vertical-align:middle}
tbody tr:last-child td{border-bottom:none}
tbody tr:hover td{background:#fafbff}
tbody tr{cursor:pointer;transition:background .1s}

/* BADGES */
.badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:100px;font-size:11px;font-weight:700;white-space:nowrap}
.badge::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.7}
.b-ny{background:#eff6ff;color:#1d4ed8}
.b-kontaktet{background:#fefce8;color:#a16207}
.b-tilbud{background:#f0f9ff;color:#0369a1}
.b-vunnet{background:var(--green-pale);color:#065f46}
.b-tapt{background:var(--red-pale);color:#991b1b}

/* REPLIED */
.rep-yes{color:var(--green);font-weight:700;font-size:13px}
.rep-no{color:var(--red);font-weight:700;font-size:13px}

/* TAG */
.tag{display:inline-flex;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:600;background:var(--gray-100);color:var(--gray-600);margin-right:4px;text-transform:lowercase}
.tag.prioritert{background:#fef3c7;color:#92400e}

/* BUTTONS */
.btn{padding:8px 16px;border-radius:9px;font-size:13px;font-weight:600;cursor:pointer;border:none;font-family:'Sora',sans-serif;transition:all .15s}
.btn-primary{background:var(--navy);color:white}
.btn-primary:hover{background:var(--blue)}
.btn-sm{padding:5px 12px;font-size:12px;border-radius:7px}
.btn-outline{background:transparent;border:1.5px solid var(--gray-200);color:var(--gray-600)}
.btn-outline:hover{border-color:var(--gray-400);color:var(--gray-800)}
.btn-green{background:var(--green);color:white}
.btn-green:hover{background:#059669}
.btn-red{background:var(--red);color:white}
.btn-red:hover{background:#dc2626}
.btn-orange{background:var(--orange);color:white}
.btn-orange:hover{background:#d97706}

/* FILTER ROW */
.filter-row{display:flex;gap:8px;align-items:center;padding:14px 22px;border-bottom:1px solid var(--gray-100);flex-wrap:wrap}
.filter-chip{padding:6px 14px;border-radius:8px;border:1.5px solid var(--gray-200);background:white;font-size:12px;font-weight:600;cursor:pointer;font-family:'Sora',sans-serif;color:var(--gray-500);transition:all .12s}
.filter-chip.active{border-color:var(--navy);background:var(--navy);color:white}
.filter-chip:hover:not(.active){border-color:var(--gray-400);color:var(--gray-800)}
.search-box{padding:7px 13px;border-radius:8px;border:1.5px solid var(--gray-200);font-size:12px;font-family:'Sora',sans-serif;outline:none;min-width:180px;transition:border-color .15s}
.search-box:focus{border-color:var(--blue-light)}

/* LEAD DETAIL DRAWER */
.drawer-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:200;display:flex;justify-content:flex-end}
.drawer{width:100%;max-width:480px;background:white;height:100%;overflow-y:auto;box-shadow:-8px 0 60px rgba(0,0,0,0.2);animation:slideLeft .22s cubic-bezier(.34,1.2,.64,1)}
@keyframes slideLeft{from{transform:translateX(100%)}to{transform:none}}
.drawer-header{padding:24px;background:var(--navy);color:white;position:sticky;top:0;z-index:5}
.drawer-name{font-family:'Lora',serif;font-size:22px;font-weight:700;margin-bottom:4px}
.drawer-meta{font-size:12px;color:rgba(255,255,255,.5)}
.drawer-body{padding:22px}
.info-row{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px;font-size:13px}
.info-key{font-weight:700;color:var(--gray-500);width:110px;flex-shrink:0;padding-top:1px}
.info-val{color:var(--gray-800)}
.msg-box{background:var(--gray-50);border-radius:10px;padding:14px;font-size:13px;line-height:1.7;color:var(--gray-700);border-left:3px solid var(--blue-light)}
.section-title-sm{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--gray-400);margin:20px 0 10px}
.activity-item{display:flex;gap:12px;margin-bottom:12px;font-size:13px}
.activity-time{color:var(--gray-400);font-size:11px;flex-shrink:0;padding-top:2px;width:45px}
.activity-text{color:var(--gray-700);line-height:1.5}
.activity-dot{width:8px;height:8px;border-radius:50%;background:var(--blue-light);flex-shrink:0;margin-top:4px}
.status-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:16px;border-top:1px solid var(--gray-100)}
.note-area{width:100%;padding:10px 12px;border:1.5px solid var(--gray-200);border-radius:10px;font-size:13px;font-family:'Sora',sans-serif;resize:vertical;min-height:80px;outline:none;transition:border-color .15s}
.note-area:focus{border-color:var(--blue-light)}

/* HITRATE CHART */
.hbar-wrap{margin-top:8px}
.hbar-row{display:flex;align-items:center;gap:12px;margin-bottom:10px;font-size:13px}
.hbar-label{width:90px;color:var(--gray-600);font-weight:600;flex-shrink:0}
.hbar-track{flex:1;height:10px;background:var(--gray-100);border-radius:100px;overflow:hidden}
.hbar-fill{height:100%;border-radius:100px;transition:width .8s cubic-bezier(.34,1,.64,1)}
.hbar-num{width:36px;text-align:right;font-weight:700;color:var(--gray-800)}

/* DONUT */
.donut-wrap{display:flex;align-items:center;gap:24px;padding:16px 22px}
.donut-svg{flex-shrink:0}
.donut-legend{display:flex;flex-direction:column;gap:10px}
.legend-item{display:flex;align-items:center;gap:8px;font-size:13px}
.legend-dot{width:12px;height:12px;border-radius:50%;flex-shrink:0}

/* NOTIF PANEL */
.notif-item{display:flex;align-items:flex-start;gap:14px;padding:14px 20px;border-bottom:1px solid var(--gray-100);transition:background .1s}
.notif-item:last-child{border-bottom:none}
.notif-item.unread{background:#fafcff}
.notif-icon{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}
.notif-text{font-size:13px;color:var(--gray-700);line-height:1.5}
.notif-time{font-size:11px;color:var(--gray-400);margin-top:3px}
.unread-dot{width:8px;height:8px;border-radius:50%;background:var(--blue);margin-top:5px;flex-shrink:0;margin-left:auto}

/* INVOICE */
.inv-row{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-bottom:1px solid var(--gray-100);font-size:13px}
.inv-row:last-child{border-bottom:none}

/* PROFILE */
.profile-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.profile-field{background:var(--gray-50);border-radius:10px;padding:14px 16px}
.pf-label{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--gray-400);margin-bottom:5px}
.pf-val{font-size:14px;font-weight:600;color:var(--navy)}

/* CREDITS */
.credits-bar{background:var(--gray-100);border-radius:100px;height:12px;overflow:hidden;margin:10px 0}
.credits-fill{height:100%;border-radius:100px;background:linear-gradient(90deg,var(--blue),#60a5fa);transition:width 1s}

/* EMPTY */
.empty{padding:60px;text-align:center;color:var(--gray-400)}
.empty-icon{font-size:40px;margin-bottom:10px}

@media(max-width:768px){
  .sidebar{width:200px}
  .main{margin-left:200px}
  .content{padding:16px}
  .stats-grid{grid-template-columns:1fr 1fr}
  .profile-grid{grid-template-columns:1fr}
}
`;

// ── HELPERS ────────────────────────────────────────────────────────────────
const statusLabel = (s) => ({ ny: "Ny", kontaktet: "Kontaktet", tilbud_sendt: "Tilbud sendt", vunnet: "Vunnet", tapt: "Tapt" }[s] || s);
const statusClass = (s) => ({ ny: "b-ny", kontaktet: "b-kontaktet", tilbud_sendt: "b-tilbud", vunnet: "b-vunnet", tapt: "b-tapt" }[s] || "b-ny");

// ── DONUT CHART ────────────────────────────────────────────────────────────
function Donut({ won, lost, open }) {
  const total = won + lost + open;
  const pct = (v) => (v / total) * 100;
  const circumference = 2 * Math.PI * 52;
  const segments = [
    { v: won, color: "#10b981", label: "Vunnet", pct: pct(won) },
    { v: lost, color: "#ef4444", label: "Tapt", pct: pct(lost) },
    { v: open, color: "#3b82f6", label: "Åpne", pct: pct(open) },
  ];
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg className="donut-svg" width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r="52" fill="none" stroke="#f1f5f9" strokeWidth="18" />
        {segments.map((seg, i) => {
          const dash = (seg.pct / 100) * circumference;
          const gap = circumference - dash;
          const el = (
            <circle key={i} cx="65" cy="65" r="52" fill="none"
              stroke={seg.color} strokeWidth="18"
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-offset * circumference / 100}
              strokeLinecap="butt"
              style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dasharray 1s" }}
            />
          );
          offset += seg.pct;
          return el;
        })}
        <text x="65" y="60" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0d1b2e" fontFamily="Lora,serif">{Math.round(pct(won))}%</text>
        <text x="65" y="76" textAnchor="middle" fontSize="10" fill="#94a3b8" fontFamily="Sora,sans-serif">hitrate</text>
      </svg>
      <div className="donut-legend">
        {segments.map((s) => (
          <div key={s.label} className="legend-item">
            <div className="legend-dot" style={{ background: s.color }} />
            <span style={{ color: "#475569" }}>{s.label}</span>
            <strong style={{ marginLeft: "auto", paddingLeft: 8 }}>{s.v}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [leads, setLeads] = useState(LEADS);
  const [selectedLead, setSelectedLead] = useState(null);
  const [filter, setFilter] = useState("alle");
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState({});
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [showNotif, setShowNotif] = useState(false);
  const [loginErr, setLoginErr] = useState("");

  useEffect(() => {
    const s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
    return () => document.head.removeChild(s);
  }, []);

  // ── STATS ──
  const total = leads.length;
  const won = leads.filter((l) => l.won === true).length;
  const lost = leads.filter((l) => l.won === false).length;
  const open = leads.filter((l) => l.won === null).length;
  const replied = leads.filter((l) => l.replied).length;
  const hitrate = total > 0 ? Math.round((won / total) * 100) : 0;
  const replyRate = total > 0 ? Math.round((replied / total) * 100) : 0;
  const totalValue = leads.filter((l) => l.won).reduce((s, l) => s + l.value, 0);
  const unreadNotif = notifications.filter((n) => !n.read).length;

  // ── FILTERED LEADS ──
  const filteredLeads = leads.filter((l) => {
    const mf = filter === "alle" || l.status === filter || (filter === "ikke_svart" && !l.replied);
    const ms = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.email.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  // ── ACTIONS ──
  const updateStatus = (id, status) => {
    setLeads((prev) => prev.map((l) => {
      if (l.id !== id) return l;
      const won = status === "vunnet" ? true : status === "tapt" ? false : l.won;
      const replied = ["kontaktet", "tilbud_sendt", "vunnet", "tapt"].includes(status) ? true : l.replied;
      return { ...l, status, won, replied };
    }));
    setSelectedLead((prev) => {
      if (!prev || prev.id !== id) return prev;
      return leads.find((l) => l.id === id) || prev;
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (fd.get("email") && fd.get("password")) {
      setLoggedIn(true);
    } else {
      setLoginErr("Fyll inn e-post og passord");
    }
  };

  // ── LOGIN ──────────────────────────────────────────────────────────────
  if (!loggedIn) {
    return (
      <div className="login-wrap">
        <div className="login-bg-circle" style={{ width: 500, height: 500, background: "rgba(37,99,235,0.12)", top: -120, right: -150 }} />
        <div className="login-bg-circle" style={{ width: 300, height: 300, background: "rgba(245,158,11,0.06)", bottom: -80, left: -80 }} />
        <div className="login-card">
          <div className="login-logo">Tilbuds<span>torget</span></div>
          <div className="login-badge">🔒 Leverandørportal</div>
          <div className="login-title">Logg inn</div>
          <div className="login-sub">Administrer dine leads, se hitrate og følg opp kunder — alt på ett sted.</div>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label>E-postadresse</label>
              <input name="email" type="email" placeholder="partner@firma.no" defaultValue="partner@gjensidige.no" />
            </div>
            <div className="field">
              <label>Passord</label>
              <input name="password" type="password" placeholder="••••••••" defaultValue="demo1234" />
            </div>
            {loginErr && <p style={{ color: "var(--red)", fontSize: 13, marginBottom: 10 }}>{loginErr}</p>}
            <button type="submit" className="login-btn">Logg inn →</button>
          </form>
          <div className="login-hint">Demo: partner@gjensidige.no / demo1234</div>
        </div>
      </div>
    );
  }

  // ── PORTAL ─────────────────────────────────────────────────────────────
  const navItems = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "leads", icon: "📋", label: "Mine leads", badge: leads.filter(l => !l.replied).length || null },
    { id: "stats", icon: "📈", label: "Statistikk" },
    { id: "notifications", icon: "🔔", label: "Varsler", badge: unreadNotif || null },
    { id: "invoices", icon: "🧾", label: "Fakturaer" },
    { id: "profile", icon: "⚙️", label: "Innstillinger" },
  ];

  return (
    <div className="shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-logo">Tilbuds<span>torget</span><small>Leverandørportal</small></div>
          <div className="user-chip">
            <div className="user-av">{MOCK_USER.avatar}</div>
            <div>
              <div className="user-name">{MOCK_USER.name.length > 22 ? MOCK_USER.name.slice(0, 22) + "…" : MOCK_USER.name}</div>
              <div className="user-cat">{MOCK_USER.category} · {MOCK_USER.plan}</div>
            </div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigasjon</div>
          {navItems.map((item) => (
            <div key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => setTab(item.id)}>
              <span className="n-icon">{item.icon}</span>
              {item.label}
              {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-item" onClick={() => setLoggedIn(false)} style={{ color: "rgba(255,255,255,.35)" }}>
            <span className="n-icon">🚪</span> Logg ut
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="main">
        <div className="topbar">
          <div className="topbar-title">
            {navItems.find((n) => n.id === tab)?.icon} {navItems.find((n) => n.id === tab)?.label}
          </div>
          <div className="topbar-right">
            <button className="notif-btn" onClick={() => { setTab("notifications"); setNotifications(n => n.map(x => ({ ...x, read: true }))); }}>
              🔔{unreadNotif > 0 && <span className="notif-dot" />}
            </button>
            <div className="user-chip" style={{ background: "#f1f5f9", borderRadius: 100, padding: "6px 12px 6px 6px", gap: 8 }}>
              <div className="user-av" style={{ width: 30, height: 30, fontSize: 11 }}>{MOCK_USER.avatar}</div>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--navy)" }}>{MOCK_USER.name.split(" ")[0]}</span>
            </div>
          </div>
        </div>

        <div className="content">

          {/* ── DASHBOARD ── */}
          {tab === "dashboard" && (
            <>
              <div style={{ marginBottom: 22 }}>
                <h2 style={{ fontFamily: "Lora,serif", fontSize: 22, fontWeight: 700, color: "var(--navy)" }}>
                  Velkommen tilbake, {MOCK_USER.name.split(" ")[0]}! 👋
                </h2>
                <p style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 4 }}>Her er en oversikt over dine leads og resultater.</p>
              </div>

              <div className="stats-grid">
                {[
                  { lbl: "Totale leads", val: total, sub: "Alle kategorier", cls: "neutral", accent: "#2563eb" },
                  { lbl: "Hitrate", val: `${hitrate}%`, sub: `${won} av ${total} vunnet`, cls: hitrate >= 40 ? "up" : "down", accent: "#10b981" },
                  { lbl: "Svarprosent", val: `${replyRate}%`, sub: `${replied} av ${total} besvart`, cls: replyRate >= 70 ? "up" : "down", accent: "#f59e0b" },
                  { lbl: "Ikke svart", val: leads.filter(l => !l.replied).length, sub: "Krever oppfølging", cls: "down", accent: "#ef4444" },
                  { lbl: "Vunnet verdi", val: `${totalValue.toLocaleString("no")} kr`, sub: "Estimert kontraktsverdi", cls: "up", accent: "#7c3aed" },
                  { lbl: "Credits igjen", val: MOCK_USER.creditsLeft, sub: "Av 50 denne måneden", cls: "neutral", accent: "#0891b2" },
                ].map((s) => (
                  <div className="stat-card" key={s.lbl} style={{ "--accent": s.accent }}>
                    <div className="stat-lbl">{s.lbl}</div>
                    <div className="stat-val">{s.val}</div>
                    <div className={`stat-sub ${s.cls}`}>{s.sub}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="panel">
                  <div className="panel-header"><div><div className="panel-title">Resultatfordeling</div><div className="panel-sub">Basert på alle leads</div></div></div>
                  <Donut won={won} lost={lost} open={open} />
                </div>
                <div className="panel">
                  <div className="panel-header"><div><div className="panel-title">Hitrate per kategori</div><div className="panel-sub">Sammenligning</div></div></div>
                  <div style={{ padding: "16px 22px" }}>
                    <div className="hbar-wrap">
                      {[
                        { label: "Bil", pct: 58, color: "#2563eb" },
                        { label: "Innbo", pct: 72, color: "#10b981" },
                        { label: "Reise", pct: 33, color: "#f59e0b" },
                        { label: "Næring", pct: 80, color: "#7c3aed" },
                        { label: "Helse", pct: 45, color: "#0891b2" },
                      ].map((r) => (
                        <div className="hbar-row" key={r.label}>
                          <span className="hbar-label">{r.label}</span>
                          <div className="hbar-track"><div className="hbar-fill" style={{ width: `${r.pct}%`, background: r.color }} /></div>
                          <span className="hbar-num">{r.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <div><div className="panel-title">Siste leads</div><div className="panel-sub">De 5 nyeste</div></div>
                  <button className="btn btn-primary btn-sm" onClick={() => setTab("leads")}>Se alle</button>
                </div>
                <table>
                  <thead><tr><th>Navn</th><th>Status</th><th>Svart</th><th>Mottatt</th><th>Estimert verdi</th></tr></thead>
                  <tbody>
                    {leads.slice(0, 5).map((l) => (
                      <tr key={l.id} onClick={() => { setTab("leads"); setSelectedLead(l); }}>
                        <td><strong>{l.name}</strong><br /><span style={{ fontSize: 11, color: "var(--gray-400)" }}>{l.email}</span></td>
                        <td><span className={`badge ${statusClass(l.status)}`}>{statusLabel(l.status)}</span></td>
                        <td className={l.replied ? "rep-yes" : "rep-no"}>{l.replied ? "✓ Ja" : "✗ Nei"}</td>
                        <td style={{ color: "var(--gray-500)" }}>{l.received}</td>
                        <td><strong>{l.value.toLocaleString("no")} kr</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ── LEADS ── */}
          {tab === "leads" && (
            <>
              <div className="panel">
                <div className="filter-row">
                  {["alle", "ny", "kontaktet", "tilbud_sendt", "vunnet", "tapt", "ikke_svart"].map((f) => (
                    <button key={f} className={`filter-chip ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                      {f === "alle" ? "Alle" : f === "ikke_svart" ? "🔴 Ikke svart" : statusLabel(f)}
                    </button>
                  ))}
                  <input className="search-box" placeholder="Søk navn eller e-post..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                {filteredLeads.length === 0 ? (
                  <div className="empty"><div className="empty-icon">📭</div><p>Ingen leads funnet</p></div>
                ) : (
                  <table>
                    <thead><tr><th>ID</th><th>Navn</th><th>Melding</th><th>Tags</th><th>Status</th><th>Svart</th><th>Verdi</th><th>Dato</th></tr></thead>
                    <tbody>
                      {filteredLeads.map((l) => (
                        <tr key={l.id} onClick={() => setSelectedLead(l)}>
                          <td style={{ color: "var(--gray-400)", fontSize: 12 }}>#{l.id}</td>
                          <td>
                            <strong>{l.name}</strong><br />
                            <span style={{ fontSize: 11, color: "var(--gray-400)" }}>{l.phone}</span>
                          </td>
                          <td style={{ maxWidth: 200 }}>
                            <span style={{ color: "var(--gray-600)", fontSize: 12 }}>{l.message.slice(0, 60)}…</span>
                          </td>
                          <td>{l.tags.map((t) => <span key={t} className={`tag ${t}`}>{t}</span>)}</td>
                          <td><span className={`badge ${statusClass(l.status)}`}>{statusLabel(l.status)}</span></td>
                          <td className={l.replied ? "rep-yes" : "rep-no"}>{l.replied ? "✓" : "✗"}</td>
                          <td><strong style={{ fontSize: 13 }}>{l.value.toLocaleString("no")} kr</strong></td>
                          <td style={{ color: "var(--gray-400)", fontSize: 12 }}>{l.received}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {/* ── STATS ── */}
          {tab === "stats" && (
            <>
              <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                {[
                  { lbl: "Totale leads (mai)", val: total, accent: "#2563eb" },
                  { lbl: "Hitrate", val: `${hitrate}%`, accent: "#10b981" },
                  { lbl: "Gj.snitt verdi vunnet", val: won ? `${Math.round(totalValue / won).toLocaleString("no")} kr` : "–", accent: "#7c3aed" },
                ].map((s) => (
                  <div className="stat-card" key={s.lbl} style={{ "--accent": s.accent }}>
                    <div className="stat-lbl">{s.lbl}</div>
                    <div className="stat-val">{s.val}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="panel">
                  <div className="panel-header"><div className="panel-title">Resultatfordeling</div></div>
                  <Donut won={won} lost={lost} open={open} />
                </div>
                <div className="panel">
                  <div className="panel-header"><div className="panel-title">Hitrate per kategori</div></div>
                  <div style={{ padding: "16px 22px" }}>
                    <div className="hbar-wrap">
                      {[
                        { label: "Bil", pct: 58, color: "#2563eb" },
                        { label: "Innbo", pct: 72, color: "#10b981" },
                        { label: "Reise", pct: 33, color: "#f59e0b" },
                        { label: "Næring", pct: 80, color: "#7c3aed" },
                        { label: "Helse", pct: 45, color: "#0891b2" },
                      ].map((r) => (
                        <div className="hbar-row" key={r.label}>
                          <span className="hbar-label">{r.label}</span>
                          <div className="hbar-track"><div className="hbar-fill" style={{ width: `${r.pct}%`, background: r.color }} /></div>
                          <span className="hbar-num">{r.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div className="panel-header"><div className="panel-title">Svarstatus oversikt</div></div>
                <div style={{ padding: "20px 22px" }}>
                  {[
                    { label: "Svart på lead", count: replied, total, color: "#10b981" },
                    { label: "Ikke svart", count: total - replied, total, color: "#ef4444" },
                    { label: "Vunnet", count: won, total, color: "#7c3aed" },
                    { label: "Åpne saker", count: open, total, color: "#3b82f6" },
                  ].map((r) => (
                    <div className="hbar-row" key={r.label} style={{ marginBottom: 14 }}>
                      <span className="hbar-label" style={{ width: 120 }}>{r.label}</span>
                      <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.round((r.count / r.total) * 100)}%`, background: r.color }} /></div>
                      <span className="hbar-num" style={{ width: 60 }}>{r.count} / {r.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── NOTIFICATIONS ── */}
          {tab === "notifications" && (
            <div className="panel">
              <div className="panel-header"><div className="panel-title">Varsler</div><span style={{ fontSize: 13, color: "var(--gray-400)" }}>{unreadNotif} uleste</span></div>
              {notifications.map((n) => (
                <div key={n.id} className={`notif-item ${!n.read ? "unread" : ""}`}>
                  <div className="notif-icon" style={{ background: n.type === "lead" ? "#eff6ff" : n.type === "warning" ? "#fffbeb" : "#f0fdf4" }}>
                    {n.type === "lead" ? "📋" : n.type === "warning" ? "⚠️" : "ℹ️"}
                  </div>
                  <div>
                    <div className="notif-text">{n.text}</div>
                    <div className="notif-time">{n.time}</div>
                  </div>
                  {!n.read && <div className="unread-dot" />}
                </div>
              ))}
            </div>
          )}

          {/* ── INVOICES ── */}
          {tab === "invoices" && (
            <div className="panel">
              <div className="panel-header"><div className="panel-title">Fakturaer</div><div className="panel-sub">Ditt abonnement og betalingshistorikk</div></div>
              <div style={{ padding: "16px 22px", borderBottom: "1px solid var(--gray-100)" }}>
                <div style={{ fontSize: 13, color: "var(--gray-500)" }}>Nåværende plan</div>
                <div style={{ fontFamily: "Lora,serif", fontSize: 20, fontWeight: 700, color: "var(--navy)", marginTop: 4 }}>Pro — 1 490 kr/mnd</div>
                <div style={{ fontSize: 12, color: "var(--gray-400)", marginTop: 4 }}>50 leads/mnd · Prioritert støtte · Statistikk</div>
                <div className="credits-bar"><div className="credits-fill" style={{ width: `${(MOCK_USER.creditsLeft / 50) * 100}%` }} /></div>
                <div style={{ fontSize: 12, color: "var(--gray-500)" }}>{MOCK_USER.creditsLeft} av 50 credits igjen denne måneden</div>
              </div>
              {INVOICES.map((inv) => (
                <div key={inv.id} className="inv-row">
                  <div>
                    <strong style={{ fontSize: 13 }}>{inv.id}</strong>
                    <div style={{ fontSize: 11, color: "var(--gray-400)" }}>{inv.date} · {inv.leads} leads</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{inv.amount.toLocaleString("no")} kr</div>
                    <span className={`badge ${inv.status === "betalt" ? "b-vunnet" : "b-ny"}`} style={{ marginTop: 4 }}>{inv.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── PROFILE ── */}
          {tab === "profile" && (
            <>
              <div className="panel">
                <div className="panel-header"><div className="panel-title">Firmaopplysninger</div></div>
                <div style={{ padding: 22 }}>
                  <div className="profile-grid">
                    {[
                      { l: "Firmanavn", v: MOCK_USER.name },
                      { l: "Kategori", v: MOCK_USER.category },
                      { l: "E-post", v: MOCK_USER.email },
                      { l: "Plan", v: `${MOCK_USER.plan} — 1 490 kr/mnd` },
                      { l: "Kunde siden", v: MOCK_USER.memberSince },
                      { l: "Credits igjen", v: `${MOCK_USER.creditsLeft} / 50` },
                    ].map((f) => (
                      <div key={f.l} className="profile-field">
                        <div className="pf-label">{f.l}</div>
                        <div className="pf-val">{f.v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
                    <button className="btn btn-primary">Lagre endringer</button>
                    <button className="btn btn-outline">Endre passord</button>
                  </div>
                </div>
              </div>
              <div className="panel">
                <div className="panel-header"><div className="panel-title">Varslingsinnstillinger</div></div>
                <div style={{ padding: 22 }}>
                  {[
                    { label: "E-postvarsling ved nytt lead", default: true },
                    { label: "SMS ved nytt lead", default: false },
                    { label: "Ukentlig rapport på e-post", default: true },
                    { label: "Varsling ved lav credits-saldo", default: true },
                  ].map((s) => (
                    <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--gray-100)", fontSize: 14 }}>
                      <span style={{ color: "var(--gray-700)" }}>{s.label}</span>
                      <div style={{ width: 44, height: 24, borderRadius: 100, background: s.default ? "var(--blue)" : "var(--gray-200)", cursor: "pointer", position: "relative", transition: "background .2s" }}>
                        <div style={{ position: "absolute", top: 3, left: s.default ? 22 : 3, width: 18, height: 18, borderRadius: 50%, background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left .2s" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* LEAD DETAIL DRAWER */}
      {selectedLead && (
        <div className="drawer-overlay" onClick={() => setSelectedLead(null)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="drawer-name">{selectedLead.name}</div>
                  <div className="drawer-meta">#{selectedLead.id} · Mottatt {selectedLead.received}</div>
                </div>
                <button onClick={() => setSelectedLead(null)} style={{ background: "rgba(255,255,255,.1)", border: "none", color: "white", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <span className={`badge ${statusClass(selectedLead.status)}`}>{statusLabel(selectedLead.status)}</span>
                <span className={selectedLead.replied ? "rep-yes" : "rep-no"} style={{ fontSize: 12, paddingTop: 4 }}>{selectedLead.replied ? "✓ Svart" : "✗ Ikke svart"}</span>
              </div>
            </div>
            <div className="drawer-body">
              <div className="section-title-sm">Kontaktinfo</div>
              {[
                { k: "Navn", v: selectedLead.name },
                { k: "E-post", v: selectedLead.email },
                { k: "Telefon", v: selectedLead.phone },
                { k: "Postnummer", v: selectedLead.zip },
                { k: "Estimert verdi", v: `${selectedLead.value.toLocaleString("no")} kr` },
              ].map((r) => (
                <div key={r.k} className="info-row">
                  <span className="info-key">{r.k}</span>
                  <span className="info-val">{r.v}</span>
                </div>
              ))}
              <div className="section-title-sm">Melding fra kunde</div>
              <div className="msg-box">{selectedLead.message}</div>

              <div className="section-title-sm">Tags</div>
              <div>{selectedLead.tags.map((t) => <span key={t} className={`tag ${t}`}>{t}</span>)}</div>

              <div className="section-title-sm">Aktivitetslogg</div>
              {(ACTIVITY_LOG[selectedLead.id] || [{ time: "–", text: "Ingen aktivitet registrert ennå" }]).map((a, i) => (
                <div key={i} className="activity-item">
                  <div className="activity-dot" />
                  <div className="activity-time">{a.time}</div>
                  <div className="activity-text">{a.text}</div>
                </div>
              ))}

              <div className="section-title-sm">Legg til notat</div>
              <textarea className="note-area" placeholder="Skriv et internt notat om dette leadet..." value={notes[selectedLead.id] || ""} onChange={(e) => setNotes((n) => ({ ...n, [selectedLead.id]: e.target.value }))} />

              <div className="section-title-sm">Oppdater status</div>
              <div className="status-actions">
                <button className="btn btn-orange btn-sm" onClick={() => updateStatus(selectedLead.id, "kontaktet")}>📞 Kontaktet</button>
                <button className="btn btn-primary btn-sm" onClick={() => updateStatus(selectedLead.id, "tilbud_sendt")}>📤 Tilbud sendt</button>
                <button className="btn btn-green btn-sm" onClick={() => updateStatus(selectedLead.id, "vunnet")}>✅ Vunnet</button>
                <button className="btn btn-red btn-sm" onClick={() => updateStatus(selectedLead.id, "tapt")}>❌ Tapt</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
