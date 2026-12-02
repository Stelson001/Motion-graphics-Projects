import React from "react";
import { staticFile } from "remotion";
import ICONS from "../icons.json";

const I = ICONS as Record<string, string>;

export const ic = (n: string, s = 20, c = "currentColor", sw?: number) =>
  `<span class="ic" style="width:${s}px;height:${s}px;color:${c}">${(I[n] || "").replace(
    'stroke-width="2"',
    `stroke-width="${sw || 2}"`,
  )}</span>`;
export const flagUrl = (c: string) => staticFile(`flags/${c}.svg`);
const fl = (c: string, w = 22, h = 16) =>
  `<img class="flag" style="width:${w}px;height:${h}px" src="${flagUrl(c)}">`;

export const CSS = `
.lv{font-family:Roboto,system-ui,sans-serif;color:#1d1d22;-webkit-font-smoothing:antialiased}
.lv *{box-sizing:border-box;margin:0;padding:0}
.lv .ic svg{width:100%;height:100%;display:block}
.lv .ic{display:inline-block;flex:none}
.lv .scr{width:360px;height:800px;position:relative;overflow:hidden;background:#F7F6FB}
.lv .sb{height:36px;display:flex;align-items:center;justify-content:space-between;padding:0 18px 0 22px;font-size:13px;font-weight:500;color:#fff;position:relative;z-index:3}
.lv .sb.dk{color:#111}
.lv .sb .r{display:flex;gap:5px;align-items:center}
.lv .flag{border-radius:3px;object-fit:cover;display:inline-block}
.lv .hdr{background:linear-gradient(160deg,#5E1FE0 0%,#4C0FD6 70%,#5214DA 100%);border-radius:0 0 28px 28px;padding-bottom:22px;position:relative;box-shadow:0 10px 30px rgba(76,15,214,.25)}
.lv .toprow{display:flex;align-items:center;padding:10px 18px 0;gap:10px}
.lv .av{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.35);color:#fff;font-weight:500;font-size:14px;display:grid;place-items:center}
.lv .pill{height:44px;border-radius:22px;background:rgba(255,255,255,.16);display:flex;align-items:center;gap:8px;padding:0 14px;color:#fff;font-weight:500;font-size:15px}
.lv .circ{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center;color:#fff;position:relative}
.lv .badge{position:absolute;top:-3px;right:-2px;width:18px;height:18px;border-radius:50%;background:#EF4444;color:#fff;font-size:10px;display:grid;place-items:center;border:2px solid #5a1ce0}
.lv .bal{margin:18px 30px 0;height:150px;border-radius:24px;background:linear-gradient(135deg,rgba(255,255,255,.13),rgba(255,255,255,.04));position:relative;overflow:hidden;padding:18px 22px;color:#fff}
.lv .bal:before{content:"";position:absolute;width:190px;height:190px;border-radius:50%;background:rgba(255,255,255,.08);right:-50px;top:-60px}
.lv .bal .t{display:flex;justify-content:space-between;align-items:center;position:relative;z-index:1}
.lv .chip{height:26px;border-radius:13px;padding:0 10px;font-size:12px;font-weight:500;display:flex;align-items:center;gap:4px}
.lv .amt{font-size:31px;font-weight:700;margin-top:20px;letter-spacing:-.3px;position:relative;z-index:1;white-space:nowrap}
.lv .bal .b{display:flex;justify-content:space-between;align-items:center;margin-top:16px;position:relative;z-index:1}
.lv .ghost{height:30px;border-radius:15px;background:rgba(255,255,255,.14);padding:0 12px;font-size:13px;display:flex;align-items:center;gap:5px}
.lv .card{margin:16px 14px 0;background:#fff;border-radius:20px;box-shadow:0 4px 24px rgba(30,10,80,.07);padding:16px 14px}
.lv .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}
.lv .tile{height:74px;border-radius:14px;background:#fff;box-shadow:0 2px 10px rgba(30,10,80,.06);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;font-size:10.5px;font-weight:500;color:#222}
.lv .tile .ib{width:32px;height:32px;border-radius:50%;background:#EDE6FF;display:grid;place-items:center;color:#5B21D6}
.lv .nav{position:absolute;bottom:0;left:0;right:0;height:62px;background:#fff;border-top:1px solid #eee;display:flex;justify-content:space-around;align-items:center;color:#aaa;z-index:4}
.lv .nav .home{width:58px;height:58px;border-radius:50%;background:#3F3DB8;color:#fff;display:grid;place-items:center;margin-top:-34px;border:5px solid #fff}
.lv .txrow{display:flex;align-items:center;gap:12px;padding:10px 0}
.lv .txic{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex:none}
.lv .txrow .m{flex:1;min-width:0}
.lv .txrow .n{font-size:14px;font-weight:500}
.lv .txrow .s{font-size:11.5px;color:#7d7d86;margin-top:2px}
.lv .txrow .v{font-size:14px;font-weight:600;text-align:right;white-space:nowrap}
.lv .txrow .v small{display:block;font-size:10.5px;color:#7d7d86;font-weight:400;margin-top:2px}
.lv .dim{position:absolute;inset:0;background:rgba(20,8,50,.55);z-index:5}
.lv .sheet{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:28px 28px 0 0;z-index:6;padding:12px 18px 20px}
.lv .grab{width:36px;height:4px;border-radius:2px;background:#ddd;margin:0 auto 14px}
.lv .btn{height:50px;border-radius:14px;display:grid;place-items:center;font-size:16px;font-weight:500}
.lv .btn.p{background:#4A0FD0;color:#fff}
.lv .btn.o{border:1.5px solid #e3e3e3;color:#555}
.lv .dk-card{background:#1E1D24;border:1px solid #2b2a33;border-radius:16px}
.lv .cap{font-size:11px;color:#9b9ba6}
`;

export const UIStyle: React.FC = () => <style>{CSS}</style>;

const sb = (dk = false) =>
  `<div class="sb ${dk ? "dk" : ""}"><span>9:41</span><span class="r">${ic("signal", 14)}${ic("wifi", 14)}${ic("battery-full", 18)}</span></div>`;

export const CUR: Record<string, { c: string; code: string; sym: string; val: number; name: string; chg: string; color: string }> = {
  ng: { c: "NG", code: "NGN", sym: "₦", val: 248350, name: "Nigerian Naira", chg: "+12.4%", color: "#0E9F55" },
  us: { c: "US", code: "USD", sym: "$", val: 320.5, name: "US Dollar", chg: "+3.1%", color: "#2B59C3" },
  gb: { c: "GB", code: "GBP", sym: "£", val: 185.2, name: "British Pound", chg: "+1.8%", color: "#1F3A93" },
  gh: { c: "GH", code: "GHS", sym: "GH₵", val: 1450, name: "Ghanaian Cedi", chg: "+4.6%", color: "#E0A100" },
  ke: { c: "KE", code: "KES", sym: "KSh", val: 12800, name: "Kenyan Shilling", chg: "+2.2%", color: "#C8102E" },
  za: { c: "ZA", code: "ZAR", sym: "R", val: 2150, name: "South African Rand", chg: "+2.9%", color: "#007A4D" },
};
export const ORDER = ["ng", "us", "gb", "gh", "ke", "za"];
export const money = (v: number, sym: string) =>
  sym + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const balanceCard = (cc: string, amount?: string) => {
  const k = CUR[cc];
  return `<div class="bal" style="margin:0"><div class="t"><span style="font-size:17px;font-weight:500">Personal</span><span style="display:flex;gap:8px">
   <span class="chip" style="background:rgba(16,185,129,.22);color:#7CF0C5">${k.chg} ${ic("chevron-down", 12)}</span>
   <span class="chip" style="background:rgba(255,255,255,.16);color:#fff">${ic("info", 13)} Details</span></span></div>
  <div class="amt">${amount ?? money(k.val, k.sym)}</div>
  <div class="b"><span style="opacity:.7;font-size:14px">••••••4721</span><span style="display:flex;gap:8px">
   <span class="ghost">${ic("plus", 14)} Deposit</span><span class="ghost">${ic("minus", 14)} Withdraw</span></span></div></div>`;
};

const header = (cc: string, amount?: string, hideCard = false) => {
  const k = CUR[cc];
  return `<div class="hdr">${sb()}
 <div class="toprow"><div class="av">CO</div><div style="flex:1"></div>
  <div class="pill">${fl(cc)} ${k.c} ${ic("chevron-down", 16)}</div>
  <div class="circ">${ic("bell", 19)}<span class="badge">1</span></div>
  <div class="circ" style="background:rgba(255,255,255,.24)">${ic("mic", 19)}</div>
  <div class="circ">${ic("settings", 19)}</div></div>
 <div style="margin:18px 30px 0;height:150px;${hideCard ? "opacity:0" : ""}">${balanceCard(cc, amount).replace('style="margin:0"', 'style="margin:0;height:150px"')}</div>
 <div style="display:flex;gap:6px;justify-content:center;margin-top:14px"><i style="width:28px;height:7px;border-radius:4px;background:#fff"></i><i style="width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.4)"></i><i style="width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.4)"></i></div>
</div>`;
};

const TILES = [["send", "Send Funds"], ["smartphone", "Airtime"], ["wifi", "Data"], ["receipt", "Bills Hub"], ["arrow-left-right", "Exchange"], ["gift", "Gift Cards"], ["file-text", "Invoices"], ["bitcoin", "Crypto"], ["users", "Batch Transfer"], ["hash", "Tag Pay"], ["split", "Split Bills"], ["ticket", "Events"]];
const nav = () =>
  `<div class="nav"><div style="width:58px;position:relative"><div class="home">${ic("layout-grid", 24)}</div></div>${ic("chart-column", 22)}${ic("bot", 22)}${ic("arrow-left-right", 22)}${ic("sprout", 22)}<span style="position:absolute;bottom:4px;left:22px;font-size:10px;color:#222">Dashboard</span></div>`;

export const TX = [
  ["arrow-down-left", "#E7F8F1", "#10B981", "Payment from Tunde B.", "London · GBP → NGN", "+£120.00", "Today, 10:24", "#10B981"],
  ["send", "#EDE6FF", "#5B21D6", "Sent to Adaeze Nwosu", "Access Bank · ••••0193", "−₦45,000.00", "Today, 09:12", "#1d1d22"],
  ["arrow-left-right", "#FFF1E3", "#FF7A00", "Converted NGN → USD", "Rate ₦1,506 / $1", "+$99.60", "Yesterday", "#1d1d22"],
  ["users", "#EDE6FF", "#5B21D6", "Sent to Mum · Accra", "Ghana · GHS", "−GH₵600.00", "Yesterday", "#1d1d22"],
  ["smartphone", "#EEF2FF", "#3F3DB8", "Airtime · MTN", "0803 ••• 5521", "−₦2,000.00", "28 Nov", "#1d1d22"],
];
export const txRow = (t: string[], o = 1, y = 0) =>
  `<div class="txrow" style="opacity:${o};transform:translateY(${y}px)"><div class="txic" style="background:${t[1]};color:${t[2]}">${ic(t[0], 18)}</div><div class="m"><div class="n">${t[3]}</div><div class="s">${t[4]}</div></div><div class="v" style="color:${t[7]}">${t[5]}<small>${t[6]}</small></div></div>`;

const stag = (p: number, i: number, n: number, span = 0.5) => {
  const a = (i / n) * (1 - span);
  const v = Math.max(0, Math.min(1, (p - a) / span));
  return 1 - Math.pow(1 - v, 3);
};

export type DashProps = { cc?: string; amount?: string; tiles?: number; tx?: number; hideCard?: boolean; tap?: string };
export const dashboard = ({ cc = "ng", amount, tiles = 1, tx = 1, hideCard = false }: DashProps) => `<div class="scr">${header(cc, amount, hideCard)}
 <div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><span style="color:#5B21D6;font-weight:700;font-size:19px">Hi Chidinma 👋</span><span class="chip" style="background:#EDE6FF;color:#5B21D6;height:30px;font-size:13px;padding:0 12px">View All ${ic("arrow-up-right", 14)}</span></div>
  <div class="grid">${TILES.map((t, i) => { const v = stag(tiles, i, 12); return `<div class="tile" style="opacity:${v};transform:translateY(${(1 - v) * 14}px) scale(${0.9 + 0.1 * v})"><span class="ib">${ic(t[0], 16)}</span>${t[1]}</div>`; }).join("")}</div></div>
 <div style="margin:16px 14px 0;font-weight:600;font-size:16px;display:flex;justify-content:space-between">Recent Transactions<span style="color:#5B21D6;font-weight:500;font-size:14px">See all</span></div>
 <div style="margin:4px 14px 0">${TX.slice(0, 2).map((t, i) => txRow(t, stag(tx, i, 2), (1 - stag(tx, i, 2)) * 10)).join("")}</div>
 ${nav()}</div>`;

export const txScreen = (p = 1, highlight = -1) => `<div class="scr">${header("ng")}
 <div style="margin:18px 18px 0;font-weight:600;font-size:17px;display:flex;justify-content:space-between">Recent Transactions<span style="color:#5B21D6;font-weight:500;font-size:14px">See all</span></div>
 <div class="card" style="padding:6px 14px">${TX.map((t, i) => { const v = stag(p, i, 5, 0.4); return `<div style="${i === highlight ? "background:#F3EEFF;border-radius:12px;margin:0 -8px;padding:0 8px" : ""}">${txRow(t, v, (1 - v) * 16)}</div>`; }).join("")}</div>${nav()}</div>`;

export const countrySheet = (sheet = 1, rows = 1, hideRows = false) => `<div class="scr">${header("ng")}<div class="dim" style="opacity:${sheet}"></div>
 <div class="sheet" style="top:150px;transform:translateY(${(1 - sheet) * 680}px)"><div class="grab"></div>
 <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:22px;font-weight:700">Select Currency</span><span class="circ" style="background:#f1f1f3;color:#555;width:38px;height:38px">${ic("x", 18)}</span></div>
 <div style="margin-top:14px;height:44px;border-radius:14px;background:#f3f3f5;display:flex;align-items:center;gap:10px;padding:0 14px;color:#aaa;font-size:14px">${ic("search", 18, "#5B21D6")} Search country, code, or locale…</div>
 <div style="font-size:12px;color:#888;margin:14px 0 8px">6 currencies · one account</div>
 ${ORDER.map((c, i) => { const v = stag(rows, i, 6); return `<div style="height:64px;margin-bottom:7px;opacity:${hideRows ? 0 : v};transform:translateY(${(1 - v) * 18}px)">${currencyRow(c, i === 0)}</div>`; }).join("")}
 </div></div>`;

export const currencyRow = (c: string, sel: boolean) =>
  `<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;height:64px;background:${sel ? "#EDE6FF" : "#fafafa"};font-family:Roboto,sans-serif;color:#1d1d22">
  <span style="width:44px;height:44px;border-radius:12px;background:#fff;display:grid;place-items:center"><img src="${flagUrl(c)}" style="width:28px;height:28px;border-radius:50%;object-fit:cover"></span>
  <div style="flex:1"><div style="font-size:15px;font-weight:500">${CUR[c].name}</div><div style="font-size:12px;color:#777;margin-top:2px">${CUR[c].code} · ${money(CUR[c].val, CUR[c].sym)}</div></div>
  ${sel ? `<span style="width:28px;height:28px;border-radius:50%;background:#4A0FD0;color:#fff;display:grid;place-items:center">${ic("check", 15)}</span>` : ""}</div>`;

const recipHead = () => `<div style="background:linear-gradient(160deg,#5E1FE0,#4C0FD6);height:180px;position:relative">${sb()}
 <div style="display:flex;align-items:center;padding:14px 16px;color:#fff"><span style="width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center">${ic("arrow-left", 20)}</span>
 <span style="flex:1;text-align:center;font-size:19px;font-weight:500">Send Money</span><span class="circ" style="width:40px;height:40px;border:1.5px solid rgba(255,255,255,.4)">${ic("message-square", 17)}</span></div></div>
 <div style="background:#fff;border-radius:26px 26px 0 0;margin-top:-50px;position:relative;padding:18px 16px 0;height:700px">
 <div style="display:flex;justify-content:space-between">${[["qr-code", "Scan QR"], ["history", "Scan History"], ["users", "Split Bills"], ["calendar-clock", "Scheduled"], ["history", "History"]].map((x) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;color:#333;width:60px"><span style="width:44px;height:44px;border-radius:50%;background:#EDE6FF;display:grid;place-items:center;color:#5B21D6">${ic(x[0], 19)}</span>${x[1]}</div>`).join("")}</div>
 <div style="display:flex;gap:8px;margin-top:20px"><div style="flex:1;height:46px;border-radius:12px;background:#4A0FD0;color:#fff;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:500">${ic("landmark", 18)} Bank</div><div style="flex:1;height:46px;border-radius:12px;background:#f3f3f5;color:#333;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:500">${ic("user", 18, "#5B21D6")} Lazervault user</div></div>
 <div style="font-size:12.5px;color:#555;margin-top:12px">Enter the account number, we'll suggest the bank automatically</div>
 <div style="font-size:13px;margin-top:16px;color:#222">Account Number</div>`;

export const BANKS = [["AB", "#F58220", "Adaeze Nwosu", "Access Bank"], ["GT", "#DD4F05", "Adaeze C. Nwosu", "GTBank"], ["KB", "#3B82F6", "Adaeze Nwosu", "Kuda Bank"]];

export const recipient = (typed: string, caret: boolean, verified = false) => `<div class="scr" style="background:#fff">${recipHead()}
 <div style="display:flex;gap:8px;margin-top:6px"><div style="flex:1;height:48px;border-radius:12px;border:2px solid ${typed ? "#4A0FD0" : "#e5e5ea"};display:flex;align-items:center;gap:10px;padding:0 12px;font-size:15px;letter-spacing:.5px">${ic("wallet", 18, "#5B21D6")}${typed || '<span style="color:#aaa;letter-spacing:0">Account or phone number</span>'}${caret ? '<span style="width:1.5px;height:20px;background:#222"></span>' : ""}${verified ? `<span style="margin-left:auto">${ic("circle-check", 20, "#10B981")}</span>` : ""}</div>
 <div style="width:64px;height:48px;border-radius:12px;background:#EDE6FF;border:1px solid #cdbff5;color:#5B21D6;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:10px">${ic("scan-line", 18)}Scan</div></div>
 <div style="margin-top:14px;height:50px;border-radius:14px;background:#4A0FD0;color:#fff;display:grid;place-items:center;font-weight:500;font-size:16px">Verify Recipient</div>
 </div></div>`;

export const suggestions = (p = 1, sel = -1) =>
  `<div style="width:300px;border:1.5px solid #d9cff7;border-radius:16px;background:#fff;box-shadow:0 30px 60px rgba(60,20,150,.28),0 6px 16px rgba(60,20,150,.12);padding:12px 14px;font-family:Roboto,sans-serif;color:#1d1d22">
  <div style="display:flex;gap:6px;align-items:center;font-size:12.5px;color:#444">${ic("sparkles", 15, "#5B21D6")} Suggested destinations</div>
  ${BANKS.map((b, i) => { const v = stag(p, i, 3); return `<div style="display:flex;align-items:center;gap:10px;padding:10px 6px;margin:0 -6px;border-radius:10px;${i ? "border-top:1px solid #eee;" : ""}opacity:${v};transform:translateY(${(1 - v) * 10}px);${sel === i ? "background:#F3EEFF;" : ""}"><span style="width:38px;height:38px;border-radius:10px;background:${b[1]};color:#fff;font-weight:700;font-size:12px;display:grid;place-items:center">${b[0]}</span><div style="flex:1"><div style="font-size:13.5px;font-weight:600">${b[2].toUpperCase()}</div><div style="font-size:11px;color:#777">${b[3]} · •••• 0193</div></div>${ic("chevron-right", 16, "#5B21D6")}</div>`; }).join("")}
 </div>`;

export const verifiedCard = () => `<div style="width:330px;border-radius:20px;background:linear-gradient(135deg,#5B21D6,#7B3BF0);color:#fff;padding:20px;font-family:Roboto,sans-serif;box-shadow:0 30px 60px rgba(76,15,214,.4)">
   <div style="display:flex;align-items:center;gap:10px;justify-content:space-between"><span style="display:flex;align-items:center;gap:10px"><span style="width:38px;height:38px;border-radius:10px;background:#fff;color:#F58220;font-weight:700;font-size:13px;display:grid;place-items:center">AB</span>Access Bank</span><span style="display:flex;align-items:center;gap:6px;font-size:12px;background:rgba(16,185,129,.25);color:#B9F5DC;padding:5px 10px;border-radius:20px">${ic("circle-check", 14)} Verified</span></div>
   <div style="font-size:11px;opacity:.75;margin-top:16px">Account Holder</div><div style="font-size:21px;font-weight:700;margin-top:3px">ADAEZE NWOSU</div>
   <div style="font-size:11px;opacity:.75;margin-top:10px">Account No.</div><div style="font-size:18px;font-weight:500;margin-top:3px;letter-spacing:.6px">0123450193</div></div>`;

export const receipt = (check = 1) => `<div class="scr" style="background:#0B0B0F;color:#fff">${sb()}
 <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 16px"><span class="circ" style="background:#1E1D24">${ic("arrow-left", 20)}</span><span style="display:flex;gap:8px;align-items:center;font-weight:500;font-size:14px"><img src="${staticFile("logo.png")}" style="width:26px;height:26px;object-fit:contain">Lazervault</span></div>
 <div style="height:90px"></div>
 <div style="text-align:center;margin-top:12px;font-size:30px;font-weight:700;opacity:${check}">₦45,000.00</div>
 <div style="text-align:center;font-size:12px;color:#9b9ba6;margin-top:4px">+ ₦13.00 fee · ₦45,013.00 total</div>
 <div style="text-align:center;font-size:15px;margin-top:8px;color:#10B981;font-weight:500">Transfer Successful</div>
 <div style="text-align:center;font-size:12px;color:#777;margin-top:4px">Completed · Today, 09:12</div>
 <div class="dk-card" style="margin:18px 16px 0;padding:16px">
  <div style="font-weight:600;margin-bottom:8px">Details</div>
  ${[["Recipient", "ADAEZE NWOSU"], ["Bank", "Access Bank"], ["Account", "•••• 0193"], ["From", "Chidinma Okafor (•••• 4721)"], ["Type", "Domestic Transfer"], ["Fee", "₦13.00"]].map((r) => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0"><span style="color:#8b8b96">${r[0]}</span><span>${r[1]}</span></div>`).join("")}
 </div>
 <div style="position:absolute;bottom:18px;left:16px;right:16px;display:flex;gap:10px"><div class="btn" style="flex:1;background:#1E1D24;display:flex;gap:8px;align-items:center;justify-content:center">${ic("download", 18)} Download</div><div class="btn" style="flex:1;background:#1E1D24;display:flex;gap:8px;align-items:center;justify-content:center">${ic("share-2", 18)} Share</div></div></div>`;

export const exchange = (send: string, recv: string, swapRot = 0, active = true) => `<div class="scr" style="background:linear-gradient(#1a1033,#0B0B0F 40%);color:#fff">${sb()}
 <div style="display:flex;align-items:center;padding:8px 16px"><span>${ic("arrow-left", 22)}</span><span style="flex:1;text-align:center;font-size:18px;font-weight:500">Currency Exchange</span><span class="circ" style="width:40px;height:40px;border:1.5px solid #5B21D6;background:transparent">${ic("message-square", 17, "#7C3AED")}</span></div>
 <div style="display:flex;gap:8px;align-items:center;margin:16px 14px 0">
  <div class="dk-card" style="flex:1;padding:12px"><div class="cap">From</div><div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:18px;font-weight:600">${fl("ng")} NGN</div><div class="cap" style="margin-top:4px">Nigerian Naira</div></div>
  <span style="width:42px;height:42px;border-radius:50%;background:#4A0FD0;display:grid;place-items:center;flex:none;box-shadow:0 0 20px rgba(91,33,214,.6);transform:rotate(${swapRot}deg)">${ic("arrow-left-right", 18, "#fff")}</span>
  <div class="dk-card" style="flex:1;padding:12px"><div class="cap">To</div><div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:18px;font-weight:600">${fl("us")} USD</div><div class="cap" style="margin-top:4px">US Dollar</div></div></div>
 <div style="display:flex;justify-content:space-between;margin:8px 14px 0;font-size:11px;color:#9b9ba6"><span>Your NGN balance<br><b style="color:#8B5CF6;font-size:13px">₦248,350.00</b></span><span style="text-align:right">Your USD balance<br><b style="color:#8B5CF6;font-size:13px">$320.50</b></span></div>
 <div class="dk-card" style="margin:12px 14px 0;padding:14px;border-color:${active ? "#6d45d9" : "#2b2a33"}"><div class="cap">You send</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span style="color:#9b9ba6;font-size:17px">NGN</span><span style="font-size:30px;font-weight:500">${send || '<span style="color:#55546a">0.00</span>'}</span>${active ? '<span style="width:2px;height:26px;background:#8B5CF6;align-self:center"></span>' : ""}</div></div>
 <div style="display:flex;gap:8px;margin:10px 14px 0">${["50,000", "100,000", "150,000", "MAX"].map((x) => `<div class="dk-card" style="flex:1;height:38px;display:grid;place-items:center;font-size:13px;font-weight:500;${x === "150,000" && send === "150,000" ? "border-color:#5B21D6;background:#2a1a55" : ""}">${x}</div>`).join("")}</div>
 <div class="dk-card" style="margin:10px 14px 0;padding:14px"><div class="cap">You receive</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span style="color:#9b9ba6;font-size:17px">USD</span><span style="font-size:30px;font-weight:500;color:#10B981">${recv}</span></div></div>
 <div style="margin:12px auto 0;width:max-content;border-radius:20px;border:1px solid #333;background:#16151c;padding:8px 14px;font-size:12px;display:flex;gap:8px;align-items:center">${ic("info", 14, "#7C3AED")} <b>1 USD ≈ ₦1,506</b><span style="color:#888;font-size:11px">Final rate locked at transfer</span></div>
 <div class="btn p" style="position:absolute;left:14px;right:14px;bottom:18px;height:54px">Convert Now</div>
 </div>`;

export const pinSheet = (n: number) => `<div style="width:340px;background:#fff;border-radius:26px;padding:20px 20px 22px;font-family:Roboto,sans-serif;color:#111;box-shadow:0 40px 80px rgba(20,8,60,.35)">
  <div style="display:grid;place-items:center"><span style="width:58px;height:58px;border-radius:50%;background:#EDE6FF;display:grid;place-items:center">${ic("lock", 26, "#5B21D6")}</span></div>
  <div style="text-align:center;font-size:20px;font-weight:700;margin-top:10px">Confirm Exchange</div>
  <div style="text-align:center;font-size:13px;color:#666;margin-top:4px">Convert ₦150,000.00 to $99.60</div>
  <div style="display:flex;gap:12px;justify-content:center;margin-top:16px">${[0, 1, 2, 3].map((i) => `<span style="width:54px;height:56px;border-radius:12px;border:${i === n ? "2px solid #4A0FD0" : "1px solid #ddd"};background:#fafafa;display:grid;place-items:center">${i < n ? '<i style="width:12px;height:12px;border-radius:50%;background:#111"></i>' : ""}</span>`).join("")}</div></div>`;

export const splash = () =>
  `<div class="scr" style="background:radial-gradient(circle at 50% 42%,#7b45f0,#4c12d4 55%,#3a0bb0);display:grid;place-items:center"><div style="text-align:center"><img src="${staticFile("logo.png")}" style="width:150px;filter:drop-shadow(0 10px 30px rgba(0,0,0,.3))"><div style="color:#fff;font-size:28px;font-weight:700;margin-top:14px;font-family:Roboto">Lazervault</div></div></div>`;

export const Html: React.FC<{ html: string; style?: React.CSSProperties }> = ({ html, style }) => (
  <div className="lv" style={style} dangerouslySetInnerHTML={{ __html: html }} />
);
