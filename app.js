'use strict';
/* ========= ابزارها: تاریخ شمسی، ارقام، پول ========= */
const FA='۰۱۲۳۴۵۶۷۸۹';
const fa=s=>String(s).replace(/\d/g,d=>FA[d]);
const en=s=>String(s).replace(/[۰-۹]/g,d=>FA.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,،]/g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function g2j(gy,gm,gd){const g=[0,31,59,90,120,151,181,212,243,273,304,334];let jy=gy<=1600?0:979;gy-=gy<=1600?621:1600;const gy2=gm>2?gy+1:gy;let days=365*gy+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+g[gm-1];jy+=33*Math.floor(days/12053);days%=12053;jy+=4*Math.floor(days/1461);days%=1461;if(days>365){jy+=Math.floor((days-1)/365);days=(days-1)%365}const jm=days<186?1+Math.floor(days/31):7+Math.floor((days-186)/30);const jd=1+(days<186?days%31:(days-186)%30);return[jy,jm,jd]}
function j2g(jy,jm,jd){let gy=jy<=979?621:1600;jy-=jy<=979?0:979;let days=365*jy+Math.floor(jy/33)*8+Math.floor((jy%33+3)/4)+78+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);gy+=400*Math.floor(days/146097);days%=146097;if(days>36524){gy+=100*Math.floor(--days/36524);days%=36524;if(days>=365)days++}gy+=4*Math.floor(days/1461);days%=1461;if(days>365){gy+=Math.floor((days-1)/365);days=(days-1)%365}let gd=days+1;const sa=[0,31,(gy%4==0&&gy%100!=0)||gy%400==0?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=0;gm<13;gm++){if(gd<=sa[gm])break;gd-=sa[gm]}return[gy,gm,gd]}
const JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const WD=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
const jparts=ts=>{const d=new Date(ts);return g2j(d.getFullYear(),d.getMonth()+1,d.getDate())};
const jdate=ts=>{const[y,m,d]=jparts(ts);return fa(`${y}/${m}/${d}`)};
const jtime=ts=>{const d=new Date(ts);return fa(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'))};
const jlong=ts=>{const[y,m,d]=jparts(ts);return fa(d)+' '+JM[m-1]+' '+fa(y)};
const jdim=(y,m)=>m<=6?31:m<=11?30:(g2j(...j2g(y,12,30))[2]===30&&g2j(...j2g(y,12,30))[1]===12?30:29);
const mk=(jy,jm,jd,h=0,mi=0)=>{const[a,b,c]=j2g(jy,jm,jd);return new Date(a,b-1,c,h,mi).getTime()};
const startOfDay=ts=>{const d=new Date(ts);d.setHours(0,0,0,0);return d.getTime()};
const dayLabel=ts=>{const t=startOfDay(Date.now()),d=startOfDay(ts);if(d===t)return'امروز';if(d===t-864e5)return'دیروز';return WD[new Date(ts).getDay()]+' '+jdate(ts)};
/* پول: همه‌چیز به ریال ذخیره می‌شود، معادل تومان زیر آن نمایش داده می‌شود */
const num=n=>fa(Math.round(n).toLocaleString('en'));
const tomanN=r=>{const t=r/10;return Number.isInteger(t)?t.toLocaleString('en'):t.toLocaleString('en',{maximumFractionDigits:1})};
const rial=r=>num(r)+' ریال';
const toman=r=>fa(tomanN(Math.abs(r)))+' تومان';
const money=(r,cls='')=>`<span class="m ${cls}">${num(Math.abs(r))} ریال</span><span class="tm">معادل ${toman(r)}</span>`;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ========= ذخیره‌سازی (IndexedDB) ========= */
const IDB={db:null,open(){return new Promise((res,rej)=>{const r=indexedDB.open('ledger',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>rej(r.error)})},
get(k){return new Promise(res=>{const q=this.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res()})},
set(k,v){return new Promise(res=>{const t=this.db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=res})}};
const DEFCATS=[['هزینه حمل و نقل','expense','🚚'],['هزینه غذا و مصرفی','expense','🍔'],['سایر هزینه‌ها','expense','💸'],['باشگاه','expense','🏋️'],['هزینه اجاره پرداختی','expense','🏢'],['هزینه حقوق و دستمزد','expense','👥'],['هزینه قبوض','expense','🧾'],['درآمد خدمات','income','🛠️'],['درآمد جانبی','income','➕'],['درآمد سود و سرمایه‌گذاری','income','📈']];
const fresh=()=>({parties:[],products:[],accounts:[{id:uid(),name:'وجه نقد',opening:0},{id:uid()+'b',name:'کارت',opening:0}],cats:DEFCATS.map(c=>({id:uid(),name:c[0],kind:c[1],icon:c[2]})),txs:[],invoices:[],invSeq:0,settings:{clientId:'',driveFile:'',autoBackup:true,sign:'دفتر حساب',lastBackup:0}});
let S=fresh(),saveT=null;
function save(){clearTimeout(saveT);saveT=setTimeout(async()=>{await IDB.set('db',S)},300)}

/* ========= محاسبات ========= */
const partyEffect=e=>e.kind==='sale'?e.total:e.kind==='buy'?-e.total:e.type==='recv'?-e.amount:e.type==='paid'?e.amount:0;
const invTotal=i=>i.items.reduce((a,x)=>a+itemTotal(x),0);
const itemTotal=x=>Math.max(0,x.qty*x.fee-(x.discAmt||0));
function entries(){ // همه رویدادها (تراکنش + فاکتور) مرتب بر اساس زمان
  const a=S.txs.map(t=>({...t,kind:'tx',ts:t.date}));
  const b=S.invoices.map(i=>({...i,kind:i.type,ts:i.date,total:invTotal(i)}));
  return a.concat(b).sort((x,y)=>y.ts-x.ts)}
function stockMap(){ // موجودی و میانگین قیمت خرید + سود هر فاکتور فروش
  const m={},profit={};S.products.forEach(p=>m[p.id]={q:0,cost:0});
  [...S.invoices].sort((a,b)=>a.date-b.date).forEach(inv=>{let pr=0;inv.items.forEach(it=>{const s=m[it.pid]||(m[it.pid]={q:0,cost:0});
    if(inv.type==='buy'){const v=s.q*s.cost+itemTotal(it);s.q+=it.qty;s.cost=s.q>0?v/s.q:it.fee}
    else{pr+=itemTotal(it)-it.qty*s.cost;s.q-=it.qty}});if(inv.type==='sale')profit[inv.id]=pr});
  return{m,profit}}
function partyBalance(pid,list=entries()){return list.filter(e=>e.partyId===pid).reduce((a,e)=>a+partyEffect(e),0)}
function accountBalance(a){let b=a.opening||0;S.txs.forEach(t=>{if(t.accountId!==a.id)return;if(t.method==='cheque'&&t.cheque?.status!=='passed')return;
  b+=(t.type==='recv'||t.type==='income')?t.amount:-t.amount});return b}
const inPeriod=(ts,p)=>{if(!p||p.k==='all')return true;if(p.k==='today')return startOfDay(ts)===startOfDay(Date.now());
  if(p.k==='month'){const a=jparts(ts),b=jparts(Date.now());return a[0]===b[0]&&a[1]===b[1]}
  if(p.k==='7')return ts>=Date.now()-7*864e5;if(p.k==='30')return ts>=Date.now()-30*864e5;
  if(p.k==='range')return ts>=p.from&&ts<=p.to+864e5-1;return true};
const normName=s=>en(s||'').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').trim();
const TXN={recv:['پول گرفتم','g'],paid:['پول دادم','r'],income:['درآمد','g'],expense:['هزینه','r']};

/* ========= رابط: ناوبری ========= */
const $=s=>document.querySelector(s);
const view=$('#view'),nav=$('#nav'),overlay=$('#overlay');
let tab='ledger',stack=[],ui={ledgerTab:'parties',period:{k:'all'},sub:'bal',q:'',sort:'name',showArch:false,stockQ:'',cheqF:'all',ieSub:'net'};
const ICON={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-8 9 8v10H3z"/><path d="M9 21v-7h6v7"/></svg>',
 box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8M10 12h4"/></svg>',
 bank:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-6 9 6H3zM5 11v8M10 11v8M14 11v8M19 11v8M3 21h18"/></svg>',
 chq:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 10h6M6 14h4M14 15l4-5"/></svg>',
 wal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h14a2 2 0 012 2v10H4a1 1 0 01-1-1V6a2 2 0 012-2h11"/><circle cx="16" cy="13" r="1.5"/></svg>'};
const TABS=[['ledger','دفتر','home'],['stock','انبار','box'],['accounts','حساب‌ها','bank'],['cheques','چک‌ها','chq'],['ie','درآمدوهزینه','wal']];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)}
function go(name,p={}){stack.push({name,p});history.pushState({n:stack.length},'');render()}
function back(){if(stack.length){stack.pop();render()}}
window.addEventListener('popstate',()=>{if(overlay.firstChild){overlay.innerHTML='';history.pushState({n:stack.length},'');return}if(stack.length){stack.pop();render()}});
function render(){
  const top=stack[stack.length-1];const keep=view.scrollTop;
  nav.style.display=top?'none':'flex';
  nav.innerHTML=TABS.map(t=>`<button class="${tab===t[0]?'on':''}" data-act="tab" data-v="${t[0]}">${ICON[t[2]]}${t[1]}</button>`).join('');
  if(top)view.innerHTML=SCREENS[top.name](top.p);else view.innerHTML=TABVIEW[tab]();
  if(!render.same){view.scrollTop=0}render.same=false;
  afterRender&&afterRender()}
let afterRender=null;
const rerender=()=>{render.same=true;const k=view.scrollTop;render();view.scrollTop=k};
function sheet(html,{mid=false}={}){overlay.innerHTML=`<div class="sheet-bg ${mid?'mid':''}" data-act="sheetbg"><div class="sheet">${html}</div></div>`;}
const closeSheet=()=>{overlay.innerHTML=''};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;
  if(el.dataset.act==='sheetbg'&&e.target!==el)return;
  const a=ACT[el.dataset.act];if(a){a(el.dataset,el,e)}});
document.addEventListener('input',e=>{const el=e.target.closest('[data-in]');if(el&&INP[el.dataset.in])INP[el.dataset.in](el.value,el,e)});
const ACT={},INP={},SCREENS={},TABVIEW={};
ACT.sheetbg=()=>closeSheet();
ACT.tab=d=>{tab=d.v;ui.q='';render()};
ACT.back=()=>{history.back()};
ACT.close=()=>closeSheet();

/* ========= آیکن‌ها ========= */
const P={
arrR:'<path d="M5 12h14M13 5l7 7-7 7"/>',arrL:'<path d="M19 12H5M11 5l-7 7 7 7"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
userF:'<circle cx="12" cy="8" r="4.5" fill="currentColor"/><path d="M3 22v-2a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v2z" fill="currentColor"/>',
msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.2a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.2a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.2a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.2a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/>',
chD:'<path d="M6 9l6 6 6-6"/>',chL:'<path d="M15 18l-6-6 6-6"/>',
phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" fill="currentColor"/>',
filePlus:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="currentColor" stroke="none"/><path d="M12 18v-6M9 15h6" stroke="#2a44a6"/>',
bellPlus:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9z" fill="currentColor"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/><path d="M12 6v4M10 8h4" stroke="#2a44a6"/>',
share:'<circle cx="18" cy="5" r="3" fill="currentColor"/><circle cx="6" cy="12" r="3" fill="currentColor"/><circle cx="18" cy="19" r="3" fill="currentColor"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
sort:'<path d="M3 7h10M3 12h7M3 17h4"/><path d="M14 11l4 5 4-5z"/><path d="M14 11h8"/>',
print:'<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
archive:'<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M12 11v5M9.5 14l2.5 2.5 2.5-2.5"/>',
plus:'<path d="M12 5v14M5 12h14"/>',pen:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
back:'<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" fill="currentColor"/><path d="M18 9l-6 6M12 9l6 6" stroke="#dde0e8"/>',
calc:'<rect x="4" y="2" width="16" height="20" rx="2" fill="currentColor" stroke="none"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01" stroke="#c5cae0" stroke-width="2.4"/>',
kbd:'<rect x="2" y="5" width="20" height="12" rx="2" fill="currentColor"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 13h10" stroke="#dde0e8" stroke-width="2"/><path d="M9 20l3 2 3-2" />',
camOff:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><path d="M2 2l20 20"/>',
camPlus:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" fill="currentColor" stroke="none"/><circle cx="12" cy="13" r="3.6" stroke="#e7e9f6" fill="none" stroke-width="2"/>',
store:'<path d="M3 9l1.5-5h15L21 9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v8h14v-8"/>',
headset:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M3 14h3v5H4a1 1 0 0 1-1-1zM21 14h-3v5h2a1 1 0 0 0 1-1z"/>',
tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/>',
box:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
scale:'<path d="M6 3h12l3 6a9 9 0 0 1-18 0z" transform="translate(0 4) scale(1 .7)"/><path d="M12 16l3-5"/>',
lines:'<path d="M3 6h14M3 11h14M3 16h8"/><path d="M15 21l1-4 6-6 2 2-6 6z"/>',
clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9zM9 11h6M9 15h6"/>',
cal:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M9 14l2 2 4-4"/>',
excl:'<path d="M4 3h16v13l-8 5-8-5z" fill="#e5110f" stroke="none"/><path d="M12 7v5M12 14.5v.01" stroke="#fff" stroke-width="2.4"/>',
receipt:'<path d="M5 2v20l2.5-1.5L10 22l2-1.5 2 1.5 2.5-1.5L19 22V2l-2.5 1.5L14 2l-2 1.5L10 2 7.5 3.5z" fill="currentColor" stroke="none"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff"/>',
upDown:'<path d="M8 20V5M8 5L4 9M8 5l4 4M16 4v15M16 19l-4-4M16 19l4-4" stroke-width="2.4"/>',
aDown:'<path d="M12 4v15M6 13l6 6 6-6" stroke-width="2.2"/>',aUp:'<path d="M12 20V5M6 11l6-6 6 6" stroke-width="2.2"/>',
truck:'<path d="M1 4h14v12H1zM15 8h4l3 4v4h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
bag:'<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
coin:'<path d="M3 14h5l6-2 4 1c1 .3 1 1.7 0 2l-6 1H8l-5 1z"/><path d="M12 8h6M15 5v6"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
bld:'<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M8 6h2M14 6h2M8 10h2M14 10h2M8 14h2M14 14h2M10 22v-4h4v4"/>',
bill:'<path d="M5 2v20l2.5-1.5L10 22l2-1.5 2 1.5 2.5-1.5L19 22V2z"/><path d="M12 6v8M14.5 8h-4a1.5 1.5 0 0 0 0 3h3a1.5 1.5 0 0 1 0 3h-4"/>',
tools:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
trend:'<path d="M23 6l-9.5 9.5-5-5L1 18M17 6h6v6"/>',
folder:'<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
cloud:'<path d="M25 55a20 20 0 0 1-2-40 25 25 0 0 1 47 6 17 17 0 0 1-3 34z" fill="#3dbb5c" stroke="none"/><path d="M33 32l10 10 18-20" stroke="#fff" stroke-width="6" fill="none"/>'};
const IC=(n,s=22,sw=1.8)=>n==='cloud'?`<svg class="ic" width="${s}" height="${s*.67}" viewBox="0 0 90 60" fill="none" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`:`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const CATIC={'🚚':'truck','🍔':'bag','💸':'coin','🏋️':'users','🏢':'bld','👥':'users','🧾':'bill','🛠️':'tools','➕':'plus','📈':'trend','💰':'coin','📁':'folder'};

/* ========= هدرها و اجزای مشترک ========= */
const hdr=(t,{white=false,extra='',back=true}={})=>`<div class="${white?'hw':'hb'}">${back?`<button class="bk" data-act="back" aria-label="بازگشت">${IC('arrR',24)}</button>`:''}<h1>${t}</h1>${extra}</div>`;
const chips=(arr,cur,act,cls='')=>`<div class="ch ${cls}">${arr.map(a=>`<span class="${cur===a[0]?'on':''}" data-act="${act}" data-v="${a[0]}">${a[1]}</span>`).join('')}</div>`;
const periodChips=()=>{const p=ui.period;return chips([['all','کل'],['month','ماه جاری'],['today','امروز'],['range',p.k==='range'?jdate(p.from)+' تا '+jdate(p.to):'انتخاب بازه زمانی']],p.k,'period')};
ACT.period=d=>{if(d.v==='range'){rangeSheet();return}ui.period={k:d.v};rerender()};
function dateFields(ts,id){const[y,m,d]=jparts(ts||Date.now());const cy=jparts(Date.now())[0];
  const st='style="width:100%;border:1.5px solid #c4c7d3;border-radius:10px;padding:12px;font:inherit;background:#fff"';
  return`<div class="g2" style="grid-template-columns:1fr 1.5fr 1.1fr;gap:8px"><select ${st} id="${id}d">${Array.from({length:31},(_,i)=>`<option value="${i+1}" ${i+1===d?'selected':''}>${fa(i+1)}</option>`).join('')}</select>
  <select ${st} id="${id}m">${JM.map((n,i)=>`<option value="${i+1}" ${i+1===m?'selected':''}>${n}</option>`).join('')}</select>
  <select ${st} id="${id}y">${Array.from({length:14},(_,i)=>cy-8+i).map(v=>`<option value="${v}" ${v===y?'selected':''}>${fa(v)}</option>`).join('')}</select></div>`}
const readDate=id=>{const y=+$('#'+id+'y').value,m=+$('#'+id+'m').value,d=Math.min(+$('#'+id+'d').value,jdim(y,m));return[y,m,d]};
function rangeSheet(){sheet(`<h3>انتخاب بازه زمانی</h3><p class="mut">از تاریخ</p>${dateFields(Date.now()-30*864e5,'f')}<p class="mut">تا تاریخ</p>${dateFields(Date.now(),'t')}<br><button class="btn" data-act="rangeOk">اعمال</button>`)}
ACT.rangeOk=()=>{const a=readDate('f'),b=readDate('t');ui.period={k:'range',from:startOfDay(mk(...a)),to:startOfDay(mk(...b))};closeSheet();rerender()};
function dateTimeSheet(ts,cb){sheet(`<h3>تاریخ و ساعت</h3>${dateFields(ts,'x')}<div class="fld"><label>ساعت</label><input type="time" id="xtime" value="${new Date(ts).toTimeString().slice(0,5)}"></div><br><button class="btn" data-act="dtOk">تأیید</button>`);ACT.dtOk=()=>{const[y,m,d]=readDate('x');const[h,mi]=($('#xtime').value||'00:00').split(':').map(Number);closeSheet();cb(mk(y,m,d,h,mi))}}
const sortOpts=[['name','نام (الفبا)'],['hi','بیشترین طلب'],['lo','بیشترین بدهی'],['new','آخرین تراکنش']];
ACT.sort=()=>sheet(`<h3>مرتب‌سازی</h3>${sortOpts.map(o=>`<div class="srow" data-act="sortSet" data-v="${o[0]}"><span class="grow">${o[1]}</span>${ui.sort===o[0]?'✔':''}</div>`).join('')}`);
ACT.sortSet=d=>{ui.sort=d.v;closeSheet();rerender()};
ACT.arch=()=>{ui.showArch=!ui.showArch;toast(ui.showArch?'نمایش بایگانی‌شده‌ها':'نمایش موارد فعال');rerender()};
const tl=(ic,label,act,extra='')=>`<button class="tl" data-act="${act}" ${extra}><i>${IC(ic,20)}</i>${label}</button>`;
const toolbar=(ph,key,tools)=>`<div class="tb"><div class="sr">${IC('search',22)}<input data-in="q" data-k="${key}" placeholder="${ph}" value="${esc(ui[key]||'')}"></div>${tools}</div>`;
INP.q=(v,el)=>{ui[el.dataset.k]=v;const pos=el.selectionStart;rerender();const n=view.querySelector('[data-in=q]');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}};
const balLabel=b=>b>0?'طلبکار هستم':b<0?'بدهکارم':'تسویه';
const balCls=b=>b>0?'neg':b<0?'pos':'';
const amtBlock=(r,cls)=>`<div class="a ${cls}">${num(Math.abs(r))} <u>ریال</u></div><div class="eq">معادل ${toman(r)}</div>`;
const fabs=(a,label)=>`<div class="fb"><div class="fi"><button class="pill" data-act="${a}">${label}</button><button class="round" data-act="${a}">${IC('plus',34,2.2)}</button></div></div>`;

/* ========= دفتر ========= */
const periodEntries=()=>{const q=normName(ui.q);return entries().filter(e=>inPeriod(e.ts,ui.period)).filter(e=>{if(!q)return true;const p=S.parties.find(x=>x.id===e.partyId);return normName((p?.name||'')+' '+(e.desc||'')+' '+(e.no||'')+' '+Math.round((e.total||e.amount||0)/10)).includes(q)})};
function summaryCard(list){const sub=ui.sub;let body;
  if(sub==='bal'){const net=list.reduce((a,e)=>a+partyEffect(e),0);body=`<small>وضعیت</small><div class="am"><b class="n">${num(Math.abs(net))}</b><u>ریال</u><i class="${balCls(net)}">${balLabel(net)}</i></div><div class="eq">معادل ${toman(net)}</div>`}
  else if(sub==='split'){const bs=S.parties.map(p=>partyBalance(p.id)),pos=bs.filter(x=>x>0).reduce((a,b)=>a+b,0),neg=bs.filter(x=>x<0).reduce((a,b)=>a+b,0);body=`<small>تفکیکی</small><div style="display:flex;justify-content:space-between;margin-top:6px"><div><i class="neg" style="font-style:normal;font-size:12px">طلبکارم</i><div><b class="n" style="font-size:16px;color:#17308f">${num(pos)}</b> <u style="font-size:10px">ریال</u></div><div class="eq">معادل ${toman(pos)}</div></div><div><i class="pos" style="font-style:normal;font-size:12px">بدهکارم</i><div><b style="font-size:16px;color:#17308f">${num(Math.abs(neg))}</b> <u style="font-size:10px">ریال</u></div><div class="eq">معادل ${toman(neg)}</div></div></div>`}
  else{const sm=stockMap();const sales=list.filter(e=>e.kind==='sale');const t=sales.reduce((a,e)=>a+e.total,0),p=sales.reduce((a,e)=>a+(sm.profit[e.id]||0),0);body=`<small>فروش و سود</small><div style="display:flex;justify-content:space-between;margin-top:6px"><div><small>مجموع فروش</small><b style="font-size:16px;color:#17308f">${num(t)}</b> <u style="font-size:10px">ریال</u><div class="eq">معادل ${toman(t)}</div></div><div><small>سود</small><b style="font-size:16px;color:${p>=0?'#1b8f26':'#d9364b'}">${num(Math.abs(p))}</b> <u style="font-size:10px">ریال</u><div class="eq">معادل ${toman(p)}</div></div></div>`}
  return`<div class="sc">${body}</div><div class="sub">${[['bal','مانده'],['split','تفکیکی'],['profit','فروش و سود']].map(a=>`<span class="${sub===a[0]?'on':''}" data-act="sub" data-v="${a[0]}">${a[1]}</span>`).join('')}</div>`}
ACT.sub=d=>{ui.sub=d.v;rerender()};
TABVIEW.ledger=()=>{
  const lt=ui.ledgerTab,list=periodEntries();let body='';
  if(lt==='parties'){const q=normName(ui.q);const ent=entries();
    let ps=S.parties.filter(p=>!!p.archived===ui.showArch).filter(p=>!q||normName(p.name+' '+p.mobile).includes(q)).map(p=>({p,b:partyBalance(p.id,ent),last:Math.max(0,...ent.filter(e=>e.partyId===p.id).map(e=>e.ts))}));
    ps.sort((a,b)=>ui.sort==='hi'?b.b-a.b:ui.sort==='lo'?a.b-b.b:ui.sort==='new'?b.last-a.last:a.p.name.localeCompare(b.p.name,'fa'));
    const live=S.parties.filter(p=>p.remind&&p.remind.date<=Date.now()+864e5).length;
    body=`<div class="live"><div class="l" data-act="remind"><b>مشاهده یادآورها</b><small>${live?fa(live)+' یادآور سررسید دارید':'یادآور فعالی ندارید'}</small></div><div class="s" data-act="settings">${IC('headset',26)}تنظیمات</div></div>`+
    toolbar('جستجوی نام و شماره همراه','q',tl('sort','مرتب‌سازی','sort')+tl('print','گزارش','report','data-v="parties"')+tl('archive','بایگانی','arch'))+`<div class="cnt">${fa(ps.length)} طرف‌حساب</div>`+
    (ps.length?ps.map(({p,b})=>`<div class="pr" data-act="party" data-id="${p.id}"><div class="av">${IC('userF',40)}</div><div class="mid"><div class="nm" dir="auto" style="text-align:right">${esc(p.name)}</div></div><div class="end">${b?amtBlock(b,balCls(b)):''}<div class="l">${balLabel(b)}</div></div></div>`).join(''):`<div class="empty"><p>هنوز طرف‌حسابی ثبت نشده.<br>با دکمه «طرف‌حساب جدید» شروع کنید یا در تنظیمات داده نمونه بارگذاری کنید.</p></div>`);
  }else{
    const byDay={};list.forEach(e=>{(byDay[startOfDay(e.ts)]??=[]).push(e)});
    body=toolbar('جستجوی شرح، مبلغ و شماره فاکتور','q',tl('print','گزارش','report','data-v="txs"'))+`<div class="cnt">${fa(list.length)} مورد</div>`+
    (list.length?Object.keys(byDay).sort((a,b)=>b-a).map(k=>`<div class="dy">${dayLabel(+k)}</div>${byDay[k].map(e=>entryRow(e,true)).join('')}`).join(''):`<div class="empty"><p>تراکنشی در این بازه نیست.</p></div>`);
  }
  return`<div class="hero"><div class="mainhd"><button class="ibn" data-act="settings">${IC('user',34,1.6)}</button><button class="ibn" data-act="remind">${IC('msg',34,1.6)}</button><div class="box"><div class="t"><b>دفتر حساب و کتاب</b><small>همه مبالغ ریال، با معادل تومان</small></div><button class="gear" data-act="settings">${IC('gear',20)}</button><span style="color:#cfd6f5">${IC('chD',20)}</span><span style="font-size:12px;color:#cfd6f5">(ریال)</span></div></div>
  <div class="tabs2"><div class="${lt==='parties'?'on':''}" data-act="ltab" data-v="parties">طرف حساب ها</div><div class="${lt==='txs'?'on':''}" data-act="ltab" data-v="txs">تراکنش ها</div></div>${periodChips()}${summaryCard(list)}</div>${body}<div style="height:90px"></div>${lt==='parties'?fabs('newParty','طرف‌حساب جدید'):fabs('txMenu','تراکنش جدید')}`};
ACT.ltab=d=>{ui.ledgerTab=d.v;rerender()};
function entryRow(e,showParty){
  const p=S.parties.find(x=>x.id===e.partyId);const sm=stockMap();let ic,cls,l1,l2='';
  const amt=e.kind==='tx'?e.amount:e.total;const c=e.kind==='tx'&&S.cats.find(x=>x.id===e.catId);
  if(e.kind==='sale'){ic='receipt';cls='r';l1=`${IC('aUp',16)} ${num(amt)} ریال فروش ${e.paidNow?'نقدی':'نسیه'}`;l2=`${num(sm.profit[e.id]||0)} ریال سود`}
  else if(e.kind==='buy'){ic='receipt';cls='g';l1=`${IC('aDown',16)} ${num(amt)} ریال خرید`;l2='فاکتور خرید'}
  else{const t=e.type,pos=t==='recv'||t==='income';ic=(t==='recv'||t==='paid')?'upDown':pos?'aDown':'aUp';cls=pos?'g':'r';
    l1=`${IC(pos?'aDown':'aUp',16)} ${num(amt)} ریال ${t==='recv'?'دریافت کردم':t==='paid'?'پرداخت کردم':c?.name||TXN[t][0]}`;l2=(t==='recv'?'':'')+(e.method==='cheque'?'چک '+fa(e.cheque?.no||'')+(e.cheque?' · سررسید '+jdate(e.cheque.due):'')+' ':'')+(e.desc||'')}
  return`<div class="er" data-act="entry" data-id="${e.id}"><div class="ci ${cls}">${IC(ic,26,1.8)}</div><div style="flex:1;min-width:0"><div class="t1 ${cls}">${l1}</div>${showParty&&p?`<div class="t2" dir="auto" style="text-align:right">${esc(p.name)}</div>`:''}${l2?`<div class="t2">${esc(l2)}</div>`:''}<div class="t3">معادل ${toman(amt)} · ${jtime(e.ts)}</div></div>${e.no?`<span class="no">#${fa(e.no)}</span>`:''}</div>`}
ACT.entry=d=>{const e=entries().find(x=>x.id===d.id);if(!e)return;
  const p=S.parties.find(x=>x.id===e.partyId);let det='';
  if(e.kind==='tx'){det=`<p>نوع: <b>${TXN[e.type][0]}</b></p>${p?`<p>طرف‌حساب: <b>${esc(p.name)}</b></p>`:''}<p>مبلغ: <b>${num(e.amount)} ریال</b> <span class="mut">(معادل ${toman(e.amount)})</span></p><p>تاریخ: ${jdate(e.ts)} ${jtime(e.ts)}</p><p>روش: ${e.method==='cheque'?'چک '+fa(e.cheque?.no||'')+' سررسید '+(e.cheque?jdate(e.cheque.due):''):(S.accounts.find(a=>a.id===e.accountId)?.name||'')}</p>${e.desc?`<p>توضیحات: ${esc(e.desc)}</p>`:''}${(e.images||[]).map(i=>`<img src="${i}" style="width:100%;border-radius:10px;margin:4px 0">`).join('')}`}
  else{det=`<p>فاکتور ${e.kind==='sale'?'فروش':'خرید'} شماره ${fa(e.no)}</p><p>طرف‌حساب: <b>${esc(p?.name||'')}</b></p><p>تاریخ: ${jdate(e.ts)} ${jtime(e.ts)}</p><table style="width:100%;font-size:13px">${e.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${fa(i.qty)} ${esc(i.unit||'')} × ${num(i.fee)}</td><td>${num(itemTotal(i))}</td></tr>`).join('')}</table><p>جمع: <b>${num(e.total)} ریال</b> <span class="mut">(معادل ${toman(e.total)})</span></p>`}
  sheet(`<h3>جزئیات</h3>${det}<div class="g2"><button class="btn" data-act="shareEntry" data-id="${e.id}">ارسال رسید / لینک</button><button class="btn red" data-act="delEntry" data-id="${e.id}" data-k="${e.kind}">حذف</button></div><div class="g2" style="margin-top:8px"><button class="btn ghost" data-act="entryEdit" data-id="${e.id}" data-k="${e.kind==='tx'?'tx':'inv'}">✏️ ویرایش</button><button class="btn ghost" data-act="editDate" data-id="${e.id}" data-k="${e.kind}">📅 تاریخ و ساعت</button></div>`)};
ACT.entryEdit=d=>{closeSheet();
  if(d.k==='tx'){const t=S.txs.find(x=>x.id===d.id);if(!t)return;
    F={editId:t.id,type:t.type,partyId:t.partyId||'',date:t.date,expr:String(t.amount),amount:t.amount,method:t.method||'cash',accountId:t.accountId||'',chno:t.cheque?String(t.cheque.no||''):'',chbank:t.cheque?(t.cheque.bank||''):'',chdue:t.cheque?t.cheque.due:Date.now()+30*864e5,desc:t.desc||'',images:[...(t.images||[])],catId:t.catId||'',kb:false};
    rerenderForm=()=>rerender();go('tx',{})}
  else{const v=S.invoices.find(x=>x.id===d.id);if(!v)return;
    F={editId:v.id,type:v.type,partyId:v.partyId,date:v.date,no:v.no,items:v.items.map(i=>({...i}))};rerenderForm=()=>rerender();go('inv',{})}};
ACT.editDate=d=>{const r=d.k==='tx'?S.txs.find(x=>x.id===d.id):S.invoices.find(x=>x.id===d.id);if(!r)return;dateTimeSheet(r.date,t=>{r.date=t;save();rerender();toast('تاریخ تغییر کرد')})};
ACT.delEntry=d=>{if(!confirm('این مورد حذف شود؟'))return;if(d.k==='tx')S.txs=S.txs.filter(x=>x.id!==d.id);else S.invoices=S.invoices.filter(x=>x.id!==d.id);save();closeSheet();rerender();toast('حذف شد')};
ACT.shareEntry=d=>{closeSheet();const e=entries().find(x=>x.id===d.id);if(e)successSheet(e,true)};
ACT.party=d=>go('party',{id:d.id});
ACT.newParty=()=>{PF={name:'',mobile:'',nid:'',postal:'',address:''};go('partyForm',{})};
ACT.txMenu=()=>sheet(`<div class="g2"><button class="btn red" data-act="txNew" data-t="expense">هزینه</button><button class="btn green" data-act="txNew" data-t="income">درآمد</button><button class="btn red" data-act="txNew" data-t="paid">پول دادم</button><button class="btn green" data-act="txNew" data-t="recv">پول گرفتم</button><button class="btn red" data-act="invNew" data-t="sale">محصول فروختم</button><button class="btn green" data-act="invNew" data-t="buy">محصول خریدم</button></div>`);
ACT.remind=()=>{const due=S.parties.filter(p=>p.remind).sort((a,b)=>a.remind.date-b.remind.date);sheet(`<h3>یادآورها</h3>${due.length?due.map(p=>`<div class="srow" data-act="party" data-id="${p.id}" onclick="closeSheet()"><span class="grow"><b>${esc(p.name)}</b><br><span class="mut">${esc(p.remind.text||'')} · ${jdate(p.remind.date)}</span></span></div>`).join(''):'<p class="mut">یادآوری ثبت نشده. از صفحه هر طرف‌حساب می‌توانید یادآور بگذارید.</p>'}`)};

/* ========= فرم‌ها: کمک‌ها ========= */
let F={},PF={},IT={};
INP.f=(v,el)=>{F[el.dataset.f]=v;if(el.dataset.f==='desc'){const c=$('#cnt'),p=$('#taph');if(c)c.textContent=fa(v.length)+' / ۲۵۵';if(p)p.style.display=v?'none':''}};
INP.pf=(v,el)=>{PF[el.dataset.f]=v;const c=el.closest('.ofld').querySelector('.c0');if(c){const mx=el.dataset.f==='address'?255:el.dataset.f==='postal'?10:11;c.textContent=fa(v.length)+'/'+fa(mx)}const b=$('#pfBtn');if(b)b.disabled=!(PF.name||'').trim()};
INP.nf=(v,el)=>{const n=en(v).replace(/\D/g,'');el.value=n?fa(Number(n).toLocaleString('en')):'';F[el.dataset.f]=n?Number(n):0;const t=el.parentElement.querySelector('.tm2');if(t)t.textContent=n?'معادل '+toman(Number(n)):''};
const calc=expr=>{expr=expr.replace(/[×]/g,'*').replace(/[÷]/g,'/');if(!/^[0-9+\-*/.\s]+$/.test(expr))return 0;try{const v=Function('"use strict";return('+expr.replace(/[+\-*/.]+$/,'')+')')();return isFinite(v)?Math.round(v):0}catch(e){return 0}};
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent);
const smsLink=(m,b)=>`sms:${m}${isIOS?'&':'?'}body=${encodeURIComponent(b)}`;
const downsize=file=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.src=r.result};r.readAsDataURL(file)});
function pickImages(max,cur,cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=max>1;i.onchange=async()=>{const out=[...cur];for(const f of [...i.files]){if(out.length>=max)break;out.push(await downsize(f))}cb(out)};i.click()}
let rerenderForm=()=>rerender();
const hintFix=pid=>{const b=pid?partyBalance(pid):0;if(!pid)return'';return b===0?'<div class="hint2" style="color:#7a8194">حساب این طرف‌حساب تسویه است</div>':`<div class="hint2">تا این مبلغ ${num(Math.abs(b))} ریال (معادل ${toman(b)}) ${b>0?'طلبکار':'بدهکار'} هستم</div>`};
const partyBox=()=>{const p=S.parties.find(x=>x.id===F.partyId);return`<div class="ofld"><label>نام طرف‌حساب<i>*</i></label><div class="in"><div class="v" data-act="partyPick" dir="auto" style="text-align:right;min-height:40px;display:flex;align-items:center">${p?esc(p.name):''}</div><button class="cbtn" data-act="contactPick">${IC('user',26,1.8)}مخاطبین</button></div></div>${hintFix(F.partyId)}`};
ACT.partyPick=()=>{sheet(`<h3>انتخاب طرف‌حساب</h3><div class="fld" style="margin:6px 0 10px"><input placeholder="جستجو…" data-in="pp"></div><div id="pplist"></div><button class="btn ghost" data-act="ppNew" style="margin-top:8px">+ طرف‌حساب جدید</button>`);INP.pp('')};
INP.pp=v=>{const q=normName(v),l=$('#pplist');if(!l)return;l.innerHTML=S.parties.filter(p=>!p.archived&&(!q||normName(p.name+p.mobile).includes(q))).map(p=>`<div class="srow" data-act="ppSet" data-id="${p.id}"><span class="grow" dir="auto" style="text-align:right">${esc(p.name)}</span><span class="mut">${p.mobile?fa(p.mobile):''}</span></div>`).join('')||'<p class="mut">موردی نیست</p>'};
ACT.ppSet=d=>{F.partyId=d.id;closeSheet();rerenderForm()};
ACT.ppNew=()=>{closeSheet();PF={name:'',mobile:'',nid:'',postal:'',address:'',after:true};go('partyForm',{})};
ACT.contactPick=async()=>{if(!('contacts' in navigator&&navigator.contacts.select)){toast('مرورگر شما دسترسی به مخاطبین را پشتیبانی نمی‌کند؛ از لیست انتخاب کنید');ACT.partyPick();return}
  try{const r=await navigator.contacts.select(['name','tel'],{multiple:false});if(!r.length)return;const c=r[0],name=(c.name&&c.name[0])||'بدون نام',tel=((c.tel&&c.tel[0])||'').replace(/\D/g,'').replace(/^98/,'0').replace(/^9/,'09');
    let p=S.parties.find(x=>normName(x.name)===normName(name)||(tel&&x.mobile===tel));if(!p){p={id:uid(),name,mobile:tel,nid:'',postal:'',address:''};S.parties.push(p);save()}F.partyId=p.id;rerenderForm()}catch(e){}};
const dtCards=(withNo)=>`<div class="dts">${withNo?`<div style="flex:.8"><div><small>شماره فاکتور</small><b>${fa(F.no)}</b></div></div>`:''}<div data-act="dtEdit"><div><small>ساعت</small><b>${jtime(F.date)}</b></div><span class="pen">${IC('pen',20)}</span></div><div data-act="dtEdit"><div><small>تاریخ</small><b>${jdate(F.date)}</b></div><span class="pen">${IC('pen',20)}</span></div></div><div class="dthint" data-act="dtEdit">📅 کار در تاریخ دیگری انجام شده؟ برای تغییر تاریخ و ساعت اینجا را بزنید</div>`;
ACT.dtEdit=()=>dateTimeSheet(F.date,t=>{F.date=t;rerender()});

/* ========= صفحه طرف‌حساب ========= */
SCREENS.party=({id})=>{const p=S.parties.find(x=>x.id===id);if(!p){stack.pop();return TABVIEW.ledger()}
  const all=entries().filter(e=>e.partyId===id),list=all.filter(e=>inPeriod(e.ts,ui.period)).filter(e=>{const q=normName(ui.q);return!q||normName((e.desc||'')+' '+(e.no||'')+' '+Math.round((e.total||e.amount)/10)).includes(q)});
  const byDay={};list.forEach(e=>{(byDay[startOfDay(e.ts)]??=[]).push(e)});
  const bt=(ic,l,a)=>`<div class="pb" data-act="${a}" data-id="${id}">${IC(ic,30)}<span>${l}</span></div>`;
  return`<div class="pg"><div class="hero"><div class="hb" style="padding-bottom:10px"><button class="bk" data-act="back">${IC('arrR',24)}</button><h1 dir="auto" style="text-align:right">${esc(p.name)}</h1><span class="hl">${p.mobile?`<a href="tel:${esc(p.mobile)}" style="color:#fff;display:flex">${IC('phone',26)}</a>`:''}<button class="hl" style="color:#fff" data-act="partyGear" data-id="${id}">${IC('gear',26)}</button></span></div>
  <div class="pbs">${bt('share','ارسال مانده','sendBal')}${bt('bellPlus','یادآور','partyRemind')}${bt('filePlus','یادداشت','partyNote')}</div>
  ${p.note?`<div style="margin:0 14px 6px;font-size:12.5px;color:#cfd6f5">📝 ${esc(p.note)}</div>`:''}${periodChips()}${summaryCard(list)}</div>
  <div class="tb"><div class="sr">${IC('search',22)}<input data-in="q" data-k="q" placeholder="جستجوی شرح، مبلغ و شماره فاکتور" value="${esc(ui.q)}"></div>${tl('sort','مرتب‌سازی','sort')}${tl('print','گزارش','report',`data-v="party" data-id="${id}"`)}</div><div class="cnt">${fa(list.length)} مورد</div>
  ${list.length?Object.keys(byDay).sort((a,b)=>b-a).map(k=>`<div class="dy">${dayLabel(+k)}</div>${byDay[k].map(e=>entryRow(e,false)).join('')}`).join(''):'<div class="empty"><p>تراکنشی ثبت نشده</p></div>'}
  <div class="fb2"><button data-act="partyTx" data-id="${id}">${IC('coin',24)}تراکنش جدید</button><button data-act="partyInv" data-id="${id}">${IC('receipt',24)}فاکتور جدید</button></div></div>`};
ACT.partyTx=d=>sheet(`<div class="g2"><button class="btn green" data-act="txNew" data-t="recv" data-pid="${d.id}">پول گرفتم</button><button class="btn red" data-act="txNew" data-t="paid" data-pid="${d.id}">پول دادم</button></div>`);
ACT.partyInv=d=>sheet(`<div class="g2"><button class="btn green" data-act="invNew" data-t="buy" data-pid="${d.id}">محصول خریدم</button><button class="btn red" data-act="invNew" data-t="sale" data-pid="${d.id}">محصول فروختم</button></div>`);
ACT.partyNote=d=>{const p=S.parties.find(x=>x.id===d.id);sheet(`<h3>یادداشت</h3><div class="fld" style="margin:6px 0"><textarea id="noteT">${esc(p.note||'')}</textarea></div><button class="btn" data-act="noteSave" data-id="${d.id}">ذخیره</button>`)};
ACT.noteSave=d=>{S.parties.find(x=>x.id===d.id).note=$('#noteT').value;save();closeSheet();rerender()};
ACT.partyRemind=d=>{const p=S.parties.find(x=>x.id===d.id);sheet(`<h3>یادآور تسویه</h3>${dateFields(p.remind?.date||Date.now()+7*864e5,'r')}<div class="fld"><label>متن یادآور</label><input id="remT" value="${esc(p.remind?.text||'پیگیری تسویه حساب')}"></div><div class="g2"><button class="btn" data-act="remSave" data-id="${d.id}">ذخیره</button><button class="btn ghost" data-act="remDel" data-id="${d.id}">حذف یادآور</button></div>`)};
ACT.remSave=d=>{S.parties.find(x=>x.id===d.id).remind={date:mk(...readDate('r')),text:$('#remT').value};save();closeSheet();rerender();toast('یادآور ثبت شد')};
ACT.remDel=d=>{delete S.parties.find(x=>x.id===d.id).remind;save();closeSheet();rerender()};
ACT.partyGear=d=>{const p=S.parties.find(x=>x.id===d.id);sheet(`<h3 dir="auto">${esc(p.name)}</h3><div class="srow" data-act="partyEdit" data-id="${d.id}">✏️ <span class="grow">ویرایش مشخصات</span></div><div class="srow" data-act="partyArch" data-id="${d.id}">🗄 <span class="grow">${p.archived?'خروج از بایگانی':'بایگانی'}</span></div><div class="srow red" data-act="partyDel" data-id="${d.id}">🗑 <span class="grow">حذف طرف‌حساب و تراکنش‌هایش</span></div>`)};
ACT.partyEdit=d=>{closeSheet();const p=S.parties.find(x=>x.id===d.id);PF={id:d.id,name:p.name,mobile:p.mobile||'',nid:p.nid||'',postal:p.postal||'',address:p.address||''};go('partyForm',{id:d.id})};
ACT.partyArch=d=>{const p=S.parties.find(x=>x.id===d.id);p.archived=!p.archived;save();closeSheet();stack.pop();render()};
ACT.partyDel=d=>{if(!confirm('طرف‌حساب و همه تراکنش‌ها و فاکتورهایش حذف شود؟ این کار برگشت ندارد.'))return;S.parties=S.parties.filter(x=>x.id!==d.id);S.txs=S.txs.filter(x=>x.partyId!==d.id);S.invoices=S.invoices.filter(x=>x.partyId!==d.id);save();closeSheet();stack.pop();render()};
SCREENS.partyForm=({id})=>{const f=(k,ph,max,sample,mode)=>`<div class="ofld pf"><div class="in"><input data-in="pf" data-f="${k}" maxlength="${max}" inputmode="${mode}" placeholder="${ph}" value="${esc(PF[k])}"></div><div class="ct"><span class="c0">${fa((PF[k]||'').length)}/${fa(max)}</span><span>${sample}</span></div></div>`;
  return`<div class="pg" style="background:#fbfbfe">`+hdr(id?'ویرایش طرف‌حساب':'طرف‌حساب جدید')+`<div style="display:flex;align-items:center;gap:10px;margin:0 14px"><div class="ofld pf" style="flex:1;margin:22px 0 6px"><label>نام طرف‌حساب</label><div class="in" style="min-height:62px"><input data-in="pf" data-f="name" placeholder="مثلا آقای اوحدی" value="${esc(PF.name)}"></div></div><button class="cbtn" style="padding:10px 12px;margin-top:16px" data-act="contactFill">${IC('userF',26)}مخاطبین</button></div>
  ${f('mobile','شماره موبایل (اختیاری)',11,'۰۹۱۲۱۲۳۴۵۶۷','numeric')}${f('nid','کد ملی (اختیاری)',10,'','numeric')}${f('postal','کد پستی (اختیاری)',10,'','numeric')}
  <div class="ofld pf"><div class="in big"><textarea data-in="pf" data-f="address" maxlength="255" placeholder="آدرس (اختیاری)">${esc(PF.address)}</textarea></div><div class="ct"><span class="c0">${fa((PF.address||'').length)}/۲۵۵</span></div></div>
  <div class="bottom"><button class="btn" id="pfBtn" data-act="partySave" ${(PF.name||'').trim()?'':'disabled'}>ثبت طرف حساب</button></div></div>`};
ACT.contactFill=async()=>{if(!('contacts' in navigator&&navigator.contacts.select)){toast('مرورگر شما دسترسی به مخاطبین را پشتیبانی نمی‌کند');return}
  try{const r=await navigator.contacts.select(['name','tel']);if(r.length){const c=r[0];PF.name=(c.name&&c.name[0])||'';PF.mobile=((c.tel&&c.tel[0])||'').replace(/\D/g,'').replace(/^98/,'0').replace(/^9/,'09');rerender()}}catch(e){}};
ACT.partySave=()=>{const name=(PF.name||'').trim();if(!name){toast('نام طرف‌حساب را وارد کنید');return}
  const m=en(PF.mobile||'');if(m&&!/^09\d{9}$/.test(m)){toast('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود');return}
  const data={name,mobile:m,nid:en(PF.nid||''),postal:en(PF.postal||''),address:PF.address||''};let p;
  if(PF.id){p=S.parties.find(x=>x.id===PF.id);Object.assign(p,data)}else{p={id:uid(),...data};S.parties.push(p)}
  save();if(PF.after)F.partyId=p.id;stack.pop();render();toast('ثبت شد')};

/* ========= تراکنش ========= */
const TXLAB={recv:['دریافت کردم','g'],paid:['پرداخت کردم','r'],income:['درآمد','g'],expense:['هزینه','r']};
ACT.txNew=d=>{closeSheet();const t=d.t;F={type:t,partyId:d.pid||'',date:Date.now(),expr:'',amount:0,method:'cash',accountId:'',chno:'',chbank:'',chdue:Date.now()+30*864e5,desc:'',images:[],catId:d.cid||(S.cats.find(c=>c.kind===t)||{}).id||'',kb:true};rerenderForm=()=>rerender();go('tx',{})};
const exprDisp=x=>fa(x||'۰').replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−');
const kbHtml=()=>{const b=(v,l,c='')=>`<button class="${c}" data-act="key" data-v="${v}">${l}</button>`;
  return`<div class="kp"><div class="d">${IC('calc',28)}<span id="kdisp" style="flex:1">${exprDisp(F.expr)}</span><button class="kx" data-act="key" data-v="hide">بستن ▾</button></div><div class="w"><div class="gr">${['7','8','9','4','5','6','1','2','3'].map(k=>b(k,fa(k))).join('')}${b('000','۰۰۰')}${b('0','۰')}${b('.','.')}</div><div class="oc">${b('del',IC('back',30))}${b('/','÷')}${b('*','×')}${b('-','−')}${b('+','+','pl')}</div></div><button class="ksave" data-act="txSave">${F.editId?'ذخیره تغییرات':'ثبت'}</button></div>`};
ACT.key=d=>{const v=d.v;if(v==='hide'){F.kb=false;rerender();return}
  if(v==='del')F.expr=F.expr.slice(0,-1);else if('+-*/'.includes(v)){if(!F.expr)return;F.expr=/[+\-*/]$/.test(F.expr)?F.expr.slice(0,-1)+v:F.expr+v}else F.expr+=v;
  F.amount=Math.max(0,calc(F.expr));const k=$('#kdisp');if(k)k.textContent=exprDisp(F.expr);const a=$('#amtVal');if(a)a.innerHTML=amtHtml()};
const amtHtml=()=>`${F.amount?num(F.amount):'۰'}<small>${F.amount?'معادل '+toman(F.amount):'ریال'}</small>`;
ACT.showKb=()=>{F.kb=true;rerender()};
ACT.setMethod=d=>{F.method=d.v;rerender()};
ACT.imgAdd=()=>pickImages(3,F.images,l=>{F.images=l;rerender()});
ACT.imgDel=d=>{F.images.splice(+d.i,1);rerender()};
ACT.chDue=()=>dateTimeSheet(F.chdue,t=>{F.chdue=t;rerender()});
ACT.accPick=()=>sheet(`<h3>انتخاب حساب</h3>${S.accounts.filter(a=>!a.archived).map(a=>`<div class="srow" data-act="accSet" data-id="${a.id}"><span class="grow">${esc(a.name)}</span>${F.accountId===a.id?'✔':''}</div>`).join('')||'<p class="mut">ابتدا از تب حساب‌ها یک حساب بسازید</p>'}`);
ACT.accSet=d=>{F.accountId=d.id;closeSheet();rerender()};
ACT.catPick=()=>sheet(`<h3>انتخاب دسته‌بندی</h3>${S.cats.filter(c=>c.kind===F.type).map(c=>`<div class="srow" data-act="catSet" data-id="${c.id}"><span class="grow">${esc(c.name)}</span>${F.catId===c.id?'✔':''}</div>`).join('')}`);
ACT.catSet=d=>{F.catId=d.id;closeSheet();rerender()};
const dash='style="width:150px;border:0;border-bottom:2px dashed #aab;outline:0;font:inherit;font-size:15px;text-align:right;background:transparent"';
SCREENS.tx=()=>{const t=F.type,pt=t==='recv'||t==='paid',lab=TXLAB[t],acc=S.accounts.find(a=>a.id===F.accountId);
  const accRow=`<div class="r" data-act="accPick"><b>${pt?(t==='recv'?'روش دریافت':'روش پرداخت'):'حساب'}</b><span class="pick">${acc?esc(acc.name):'انتخاب روش '+(t==='recv'?'دریافت':'پرداخت')}${IC('chD',22)}</span></div>`;
  const cat=S.cats.find(c=>c.id===F.catId);
  return`<div class="pg">`+hdr(TXN[t][0],{white:true})+dtCards(false)+(pt?partyBox():`<div class="wc"><div class="r" data-act="catPick"><b>دسته‌بندی</b><span class="pick">${cat?esc(cat.name):'انتخاب دسته‌بندی'}${IC('chD',22)}</span></div></div>`)+
  `<div class="amt ${lab[1]}" data-act="showKb"><b>${lab[0]}</b><div class="val" id="amtVal">${amtHtml()}</div><span class="u">ریال</span></div>`+
  `<div class="wc">${pt?`<div class="r"><b>نحوه تسویه</b><div class="seg"><span class="${F.method==='cash'?'on':''}" data-act="setMethod" data-v="cash">پول</span><span class="${F.method==='cheque'?'on':''}" data-act="setMethod" data-v="cheque">چک</span></div></div>`:''}${accRow}
  ${pt&&F.method==='cheque'?`<div class="r"><b>شماره چک</b><input data-in="f" data-f="chno" inputmode="numeric" value="${esc(F.chno)}" ${dash}></div><div class="r"><b>بانک</b><input data-in="f" data-f="chbank" value="${esc(F.chbank)}" ${dash}></div><div class="r" data-act="chDue"><b>تاریخ سررسید</b><span class="pick">${jdate(F.chdue)} ${IC('pen',18)}</span></div>`:''}</div>
  <div class="ta"><div class="box"><span class="ph" id="taph" style="${F.desc?'display:none':''}">توضیحات</span><textarea data-in="f" data-f="desc" maxlength="255">${esc(F.desc)}</textarea></div><div class="cn" id="cnt">${fa(F.desc.length)} / ۲۵۵</div></div>
  <div class="att"><b>ضمیمه تصویر (${fa(F.images.length)} / ۳)</b><div class="z">${F.images.map((im,i)=>`<div class="th"><img src="${im}"><b data-act="imgDel" data-i="${i}">×</b></div>`).join('')}${F.images.length<3?`<div class="th" data-act="imgAdd"><div class="pl">${IC('plus',26,2.4)}</div></div>`:''}</div></div>`+
  (F.kb?kbHtml():`<div class="bottom"><button class="btn" data-act="txSave">${F.editId?'ذخیره تغییرات':'ثبت'}</button></div>`)+`</div>`};
ACT.txSave=()=>{const t=F.type,pt=t==='recv'||t==='paid';F.amount=Math.max(0,calc(F.expr)||F.amount);
  if(pt&&!F.partyId){toast('طرف‌حساب را انتخاب کنید');return}if(!F.amount){toast('مبلغ را وارد کنید');return}
  if(!F.accountId){toast(S.accounts.length?'روش '+(t==='recv'?'دریافت':'پرداخت')+' را انتخاب کنید':'ابتدا یک حساب بسازید');return}
  if(F.method==='cheque'&&pt&&!F.chno.trim()){toast('شماره چک را وارد کنید');return}
  const tx={id:uid(),type:t,date:F.date,partyId:pt?F.partyId:'',catId:pt?'':F.catId,amount:F.amount,method:pt?F.method:'cash',accountId:F.accountId,desc:F.desc.trim(),images:F.images};
  if(tx.method==='cheque')tx.cheque={no:en(F.chno),bank:F.chbank,due:F.chdue,status:'pending'};
  if(F.editId){const o=S.txs.find(x=>x.id===F.editId);if(o){const st=o.cheque&&o.cheque.status;Object.assign(o,tx,{id:o.id});if(tx.method!=='cheque')delete o.cheque;else o.cheque={...tx.cheque,status:st||'pending'};save();stack.pop();render();toast('ویرایش شد');return}}
  S.txs.push(tx);save();successSheet({...tx,kind:'tx',ts:tx.date},false,()=>{stack.pop();render()},()=>ACT.txNew({t,pid:F.partyId}))};

/* ========= فاکتور و افزودن محصول ========= */
ACT.invNew=d=>{closeSheet();F={type:d.t,partyId:d.pid||'',date:Date.now(),no:S.invSeq+1,items:[]};rerenderForm=()=>rerender();go('inv',{})};
SCREENS.inv=()=>{const buy=F.type==='buy',tot=F.items.reduce((a,x)=>a+itemTotal(x),0);
  return`<div class="pg">`+hdr(buy?'خرید':'فروش',{white:true,extra:`<button class="hl" style="color:#4a4f6a" data-act="settings">${IC('gear',26)}</button>`})+dtCards(true)+partyBox()+
  `<div style="margin:6px 14px"><button class="btn" data-act="itemAdd" style="display:flex;align-items:center;justify-content:center;gap:10px;border-radius:12px;font-size:16px"><span style="border:2px solid #fff;border-radius:50%;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center">${IC('plus',18,2.4)}</span>اضافه کردن محصول</button></div>`+
  (F.items.length?`<div style="margin-top:8px">${F.items.map((x,i)=>`<div class="er"><div style="flex:1" data-act="itemEdit" data-i="${i}"><div class="t1" style="color:#222" dir="auto">${esc(x.name)} ✏️</div><div class="t2">${fa(x.qty)} ${esc(x.unit||'')} × ${num(x.fee)} ریال${x.discAmt?' · تخفیف '+num(x.discAmt):''}</div><div class="t3">جمع ${num(itemTotal(x))} ریال · معادل ${toman(itemTotal(x))}</div></div><button class="bk" style="color:#d9364b" data-act="itemDel" data-i="${i}">🗑</button></div>`).join('')}</div><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><b>مبلغ کل ${buy?'خرید':'فروش'}</b><div style="text-align:left"><b>${num(tot)} ریال</b><div class="mut" style="font-size:11px">معادل ${toman(tot)}</div></div></div></div>`:'')+
  `<div class="bottom"><button class="btn" data-act="invSave">${F.editId?'ذخیره تغییرات':'ثبت'}</button></div></div>`};
ACT.itemDel=d=>{F.items.splice(+d.i,1);rerender()};
INP.nfi=(v,el)=>{const n=en(v).replace(/\D/g,'');el.value=n?fa(Number(n).toLocaleString('en')):'';IT[el.dataset.f]=n?Number(n):0;itCalc(el.dataset.f)};
INP.qi=(v,el)=>{const n=en(v).replace(/[^\d.]/g,'');IT.qty=parseFloat(n)||0;itCalc('qty')};
INP.pcti=(v,el)=>{IT.pct=Math.min(100,parseFloat(en(v).replace(/[^\d.]/g,''))||0);IT.discAmt=Math.round(IT.qty*IT.fee*IT.pct/100);const a=$('#itDa');if(a)a.value=IT.discAmt?fa(IT.discAmt.toLocaleString('en')):'';itCalc('pct')};
INP.itn=v=>{IT.name=v;const p=S.products.find(x=>normName(x.name)===normName(v));if(p){IT.pid=p.id;if(p.unit){IT.unit=p.unit;const u=$('#itU');if(u)u.textContent=p.unit+' ▾'}if(!IT.fee){IT.fee=F.type==='sale'?(p.price||0):(stockMap().m[p.id]?.cost||0);const f=$('#itFee');if(f)f.value=IT.fee?fa(Number(IT.fee).toLocaleString('en')):'';itCalc('fee')}}else IT.pid=null};
function itCalc(from){if(from==='discAmt'){IT.pct=IT.qty*IT.fee?+(IT.discAmt/(IT.qty*IT.fee)*100).toFixed(2):0;const p=$('#itPct');if(p)p.value=IT.pct?fa(IT.pct):''}else if(from==='qty'||from==='fee'){if(IT.pct){IT.discAmt=Math.round(IT.qty*IT.fee*IT.pct/100);const a=$('#itDa');if(a)a.value=IT.discAmt?fa(IT.discAmt.toLocaleString('en')):''}}
  stockLine();const sub=IT.qty*IT.fee,tot=Math.max(0,sub-(IT.discAmt||0));const a=$('#itAmt'),t=$('#itTot');if(a)a.innerHTML=`${num(sub)} ریال<div class="mut" style="font-size:10.5px;font-weight:400">معادل ${toman(sub)}</div>`;if(t)t.innerHTML=`${num(tot)} ریال<div class="mut" style="font-size:10.5px;font-weight:400">معادل ${toman(tot)}</div>`}
function availQty(pid){const sv=S.invoices;S.invoices=F.editId?sv.filter(x=>x.id!==F.editId):sv;const q=stockMap().m[pid]?.q||0;S.invoices=sv;const used=F.items.reduce((a,x,i)=>a+(x.pid===pid&&i!==IT.editIdx?x.qty:0),0);return q-used}
function stockLine(){const el=$('#itStock');if(!el)return;if(!IT.pid){el.innerHTML=F.type==='buy'&&IT.name?'<span style="color:#17308f">محصول جدید: بعد از ثبت خرید در انبار تعریف می‌شود و موجودی‌اش اضافه می‌شود.</span>':'';return}const p=S.products.find(x=>x.id===IT.pid);
  if(F.type==='sale'){const a=availQty(IT.pid),over=IT.qty>a;el.innerHTML=`<span style="color:${over?'#c62828':'#2e7d32'}">موجودی انبار: <b>${fa(+a.toFixed(2))}</b> ${esc(p?.unit||'')}${over?' — مقدار بیشتر از موجودی است':''}</span>`}
  else{const c=stockMap().m[IT.pid];el.innerHTML=`<span class="mut">موجودی فعلی: ${fa(+((c&&c.q)||0).toFixed(2))} ${esc(p?.unit||'')}</span>`}}
ACT.itPick=()=>{const sm=stockMap().m,buy=F.type==='buy',list=S.products.filter(p=>!p.archived);
  sheet(`<h3>انتخاب محصول از انبار</h3>${buy?'<div class="srow" data-act="itNewProd"><span class="grow" style="color:#17308f;font-weight:700">➕ محصول جدید در انبار</span></div>':''}${list.map(p=>{const q=sm[p.id]?.q||0;return`<div class="srow" data-act="itPickSet" data-id="${p.id}"><span class="grow" dir="auto">${esc(p.name)}</span><span class="mut" style="font-size:12px;${q<=0&&!buy?'color:#c62828':''}">موجودی ${fa(+q.toFixed(2))} ${esc(p.unit||'')}</span></div>`}).join('')||'<p class="mut" style="line-height:2">انبار خالی است. '+(buy?'با «محصول جدید» یک محصول تعریف کنید.':'ابتدا از تب انبار محصول را تعریف کنید و با فاکتور خرید موجودی ثبت کنید.')+'</p>'}${buy?'':'<p class="mut" style="font-size:12px;line-height:1.9">محصول تازه را اول در انبار تعریف کنید (تب انبار یا فاکتور خرید).</p>'}`)};
ACT.itPickSet=d=>{const p=S.products.find(x=>x.id===d.id);if(!p)return;IT.pid=p.id;IT.name=p.name;IT.unit=p.unit||IT.unit||'کیلو';
  if(!IT.fee){IT.fee=F.type==='sale'?(p.price||0):(stockMap().m[p.id]?.cost||0)}
  closeSheet();const n=$('#itName');if(n){n.textContent=p.name;n.style.color=''}const u=$('#itU');if(u)u.textContent=IT.unit+' ▾';const f=$('#itFee');if(f)f.value=IT.fee?fa(Number(IT.fee).toLocaleString('en')):'';itCalc('fee')};
ACT.itNewProd=()=>sheet(`<h3>محصول جدید در انبار</h3><datalist id="ulist">${UNITS.map(u=>`<option value="${u}">`).join('')}</datalist><div class="fld" style="margin:8px 0"><label>نام محصول</label><input id="npn"></div><div class="fld"><label>واحد</label><input id="npu" list="ulist" value="کیلو"></div><br><button class="btn" data-act="itNewOk">تعریف و انتخاب</button><p class="mut" style="font-size:12px">جزئیات بیشتر (قیمت فروش، عکس…) را بعداً از تب انبار ویرایش کنید.</p>`);
ACT.itNewOk=()=>{const n=($('#npn').value||'').trim(),u=($('#npu').value||'').trim()||'کیلو';if(!n){toast('نام محصول را بنویسید');return}
  const p=S.products.find(x=>normName(x.name)===normName(n));if(p){ACT.itPickSet({id:p.id});return}
  IT.pid=null;IT.name=n;IT.unit=u;closeSheet();const el=$('#itName');if(el){el.textContent=n+' (جدید)';el.style.color=''}const un=$('#itU');if(un)un.textContent=u+' ▾';itCalc('none')};
ACT.itemEdit=d=>{const x=F.items[+d.i];IT={...x,editIdx:+d.i,pct:x.discAmt&&x.qty*x.fee?+(x.discAmt/(x.qty*x.fee)*100).toFixed(2):0};go('item',{});setTimeout(()=>itCalc('none'),0)};
ACT.itemAdd=()=>{IT={name:'',pid:null,unit:'کیلو',qty:0,fee:0,pct:0,discAmt:0};go('item',{})};
SCREENS.item=()=>{const buy=F.type==='buy';return`<div class="pg">`+hdr('اضافه کردن محصول برای '+(buy?'خرید':'فروش'),{white:true})+`<div style="background:#fcfcfe;padding-bottom:6px"><datalist id="plist">${S.products.filter(p=>!p.archived).map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>
  <div class="ofld" data-act="itPick"><label>محصول (از انبار)<i>*</i></label><div class="in" style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;min-height:48px"><span id="itName" style="${IT.name?'':'color:#999'}" dir="auto">${IT.name?esc(IT.name):'انتخاب محصول از انبار'}</span>${IC('chD',22)}</div></div><div id="itStock" style="padding:0 20px 6px;font-size:13px;min-height:20px"></div>
  <div class="drow" style="background:none"><label>مقدار <i>*</i></label><input inputmode="decimal" data-in="qi" value="${IT.qty?fa(IT.qty):''}"><span class="u" id="itU" data-act="itUnit" style="color:#17308f;font-weight:700;cursor:pointer">${esc(IT.unit||'کیلو')} ▾</span></div>
  <div class="drow" style="background:none"><label>فی <i>*</i></label><input id="itFee" inputmode="numeric" data-in="nfi" data-f="fee" value="${IT.fee?fa(IT.fee.toLocaleString('en')):''}"><span class="u">ریال</span></div>
  <div class="drow" style="background:none;border:0"><label>مبلغ</label><b class="vv" id="itAmt" style="text-align:left">۰ ریال</b></div></div>
  <div class="disc"><div class="o"><b>تخفیف</b><span>درصد</span><input id="itPct" inputmode="decimal" data-in="pcti" value="${IT.pct?fa(IT.pct):''}"><span>ریال</span><input id="itDa" inputmode="numeric" data-in="nfi" data-f="discAmt" value="${IT.discAmt?fa(Number(IT.discAmt).toLocaleString('en')):''}"></div><div class="t"><span>مبلغ کل ${buy?'خرید':'فروش'}</span><b id="itTot" style="text-align:left">۰ ریال</b></div></div>
  <div class="bottom"><button class="btn" data-act="itemOk" data-more="">${IT.editIdx!=null?'ذخیره تغییرات':'افزودن'}</button>${IT.editIdx!=null?'':'<button class="btn ghost" data-act="itemOk" data-more="1">افزودن و جدید</button>'}</div></div>`};
ACT.itemOk=d=>{if(!IT.pid&&!(F.type==='buy'&&(IT.name||'').trim())){toast('ابتدا محصول را از انبار انتخاب کنید');return}if(!IT.qty||!IT.fee){toast('مقدار و فی الزامی است');return}const _it={pid:IT.pid,name:IT.name.trim(),unit:IT.unit||'کیلو',qty:IT.qty,fee:IT.fee,discAmt:IT.discAmt||0};if(IT.editIdx!=null){F.items[IT.editIdx]=_it}else F.items.push(_it);const _u=IT.unit;stack.pop();if(d.more&&IT.editIdx==null){IT={name:'',pid:null,unit:_u||'کیلو',qty:0,fee:0,pct:0,discAmt:0};stack.push({name:'item',p:{}})}render()};
ACT.invSave=()=>{if(!F.partyId){toast('طرف‌حساب را انتخاب کنید');return}if(!F.items.length){toast('حداقل یک محصول اضافه کنید');return}
  if(F.type==='sale'&&!F.editId){const sm=stockMap().m;const need={};F.items.forEach(i=>{if(i.pid)need[i.pid]=(need[i.pid]||0)+i.qty});const bad=Object.keys(need).find(k=>need[k]>(sm[k]?.q||0));if(bad&&!confirm('موجودی انبار برای «'+S.products.find(p=>p.id===bad).name+'» کافی نیست. ادامه می‌دهید؟'))return}
  const _np=S.products.length;
  const items=F.items.map(i=>{if(!i.pid){const ex=S.products.find(p=>normName(p.name)===normName(i.name));if(ex)i.pid=ex.id;else if(F.type==='buy'){const p={id:uid(),name:i.name,unit:i.unit||'کیلو',price:0};S.products.push(p);i.pid=p.id}}return i});
  const _added=S.products.length-_np;
  if(F.editId){const o=S.invoices.find(x=>x.id===F.editId);if(o){o.partyId=F.partyId;o.date=F.date;o.items=items;save();stack.pop();render();toast('ویرایش شد'+(_added?' · '+fa(_added)+' محصول جدید به انبار اضافه شد':''));return}}
  const inv={id:uid(),no:++S.invSeq,type:F.type,date:F.date,partyId:F.partyId,items};S.invoices.push(inv);save();
  successSheet({...inv,kind:inv.type,ts:inv.date,total:invTotal(inv)},false,()=>{stack.pop();render()},()=>ACT.invNew({t:F.type,pid:F.partyId}));if(inv.type==='buy')toast(_added?fa(_added)+' محصول جدید به انبار اضافه شد و موجودی به‌روز شد':'موجودی انبار به‌روز شد')};

/* ========= مودال ثبت موفق ========= */
let M={};
function successSheet(e,reshare,onBack,onNew){M={e,send:false,link:'',onBack,onNew,reshare};drawSuccess()}
const CHK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
function drawSuccess(){const{e,send,link,reshare}=M;const p=S.parties.find(x=>x.id===e.partyId);const body=msgFor(e)+(link?'\n'+link:'');
  sheet(`<div class="ok"><div>${IC('cloud',92)}</div><h3>${reshare?'ارسال رسید':'ثبت موفق!'}</h3>${reshare?'':'<p>تراکنش شما در دفتر ثبت شد</p>'}</div>
  ${p?`<div class="sw"><div class="ck"><span class="cb ${send?'on':''}" data-act="mToggle">${send?CHK:''}</span><span data-act="mToggle" style="flex:1">ارسال پیام اطلاع رسانی</span></div>
  ${send?`<div class="mut2">نمونه پیام ارسالی:</div><div class="msgbox">${esc(body)}</div>
  ${p.mobile?'':`<div class="warn">برای ارسال پیامک، موبایل طرف‌حساب را وارد کنید</div><div class="ofld" style="margin:10px 0"><div class="in"><input id="mMob" inputmode="numeric" placeholder="شماره تلفن طرف‌حساب"></div></div>`}
  <button class="btn" data-act="mSms">ارسال پیامک</button>
  <div class="g2" style="margin-top:10px;gap:8px"><button class="btn ghost sm" data-act="mWa">واتساپ</button><button class="btn ghost sm" data-act="mDrive">${link?'✔ لینک ساخته شد':'ساخت لینک'}</button></div><button class="btn ghost sm" data-act="mShare" style="margin-top:8px">اشتراک‌گذاری…</button>`:''}</div>`:''}
  <div class="g2" style="gap:12px">${reshare?'<button class="btn ghost sm" data-act="mBack" style="grid-column:1/3;padding:14px">بستن</button>':'<button class="btn ghost sm" data-act="mNew" style="padding:14px">تراکنش جدید</button><button class="btn ghost sm" data-act="mBack" style="padding:14px">بازگشت</button>'}</div>`,{mid:true})}

/* ========= انبار ========= */
ui.cat='';ui.stockSub='bal';
const stSub=()=>chips([['bal','مانده'],['split','تفکیکی'],['profit','فروش و سود']],ui.stockSub,'stSub');
ACT.stSub=d=>{ui.stockSub=d.v;rerender()};
const stockChips=()=>`<div class="ch ltr">${[['all','کل'],['30','۳۰ روز اخیر'],['7','۷ روز اخیر'],['today','امروز'],['range',ui.period.k==='range'?jdate(ui.period.from)+' تا '+jdate(ui.period.to):'انتخاب بازه زمانی']].map(a=>`<span class="${ui.period.k===a[0]?'on':''}" data-act="period" data-v="${a[0]}">${a[1]}</span>`).join('')}</div>`;
TABVIEW.stock=()=>{const sm0=stockMap(),sm=sm0.m,q=normName(ui.stockQ);
  const val=S.products.filter(p=>!p.archived).reduce((a,p)=>a+Math.max(0,sm[p.id]?.q||0)*(sm[p.id]?.cost||0),0);
  const sales=S.invoices.filter(i=>i.type==='sale'&&inPeriod(i.date,ui.period));const st=sales.reduce((a,i)=>a+invTotal(i),0),sp=sales.reduce((a,i)=>a+(sm0.profit[i.id]||0),0);
  const cats=[...new Set(S.products.map(p=>p.category).filter(Boolean))];
  let ps=S.products.filter(p=>!!p.archived===ui.showArch).filter(p=>!q||normName(p.name+(p.desc||'')).includes(q)).filter(p=>!ui.cat||p.category===ui.cat);
  ps.sort((a,b)=>a.name.localeCompare(b.name,'fa'));
  const card=ui.stockSub==='bal'?`<small>وضعیت</small><div class="am"><b class="n">${num(val)}</b><u>ریال</u><i class="pos">ارزش انبار</i></div><div class="eq">معادل ${toman(val)}</div>`:ui.stockSub==='split'?`<small>تفکیکی</small><div style="margin-top:6px;font-size:13px">${S.products.filter(p=>!p.archived).slice(0,4).map(p=>`<div style="display:flex;justify-content:space-between"><span>${esc(p.name)}</span><b>${num(Math.max(0,sm[p.id]?.q||0)*(sm[p.id]?.cost||0))} ریال</b></div>`).join('')||'—'}</div>`:`<small>فروش و سود</small><div style="display:flex;justify-content:space-between;margin-top:6px"><div><small>مجموع فروش</small><b style="font-size:16px;color:#17308f">${num(st)}</b> <u style="font-size:10px">ریال</u><div class="eq">معادل ${toman(st)}</div></div><div><small>سود</small><b style="font-size:16px;color:${sp>=0?'#1b8f26':'#d9364b'}">${num(Math.abs(sp))}</b> <u style="font-size:10px">ریال</u><div class="eq">معادل ${toman(sp)}</div></div></div>`;
  return`<div class="hero">${hdr('انبار محصولات',{back:false})}${stockChips()}<div class="sc">${card}</div>${chips([['bal','مانده'],['split','تفکیکی'],['profit','فروش و سود']],ui.stockSub,'stSub').replace('class="ch "','class="sub" ')}</div>
  <div class="cat" data-act="catalog"><b>کاتالوگ فروش محصولات</b><small>لیست محصولات کاتالوگ خود را در این قسمت ببینید</small></div>
  ${toolbar('جستجوی نام و معرفی محصول','stockQ',tl('sort','مرتب‌سازی','sort')+tl('print','گزارش','report','data-v="stock"')+tl('archive','بایگانی','arch'))}
  <div class="cnt">${fa(ps.length)} محصول</div>
  ${cats.length?`<div class="chp"><span class="${!ui.cat?'on':''}" data-act="catF" data-v="">همه</span>${cats.map(c=>`<span class="${ui.cat===c?'on':''}" data-act="catF" data-v="${esc(c)}">${esc(c)}</span>`).join('')}</div>`:''}
  ${ps.length?ps.map(p=>{const s=sm[p.id]?.q||0;return`<div class="sr2" data-act="prodEdit" data-id="${p.id}"><div class="im">${p.image?`<img src="${p.image}">`:IC('camOff',34,1.5)}</div><div class="mid"><div class="nm">${p.catalog?`<span style="color:#2c45a8;display:flex">${IC('store',22)}</span>`:''}<span dir="auto">${esc(p.name)}</span></div>${p.price?`<div class="mut" style="font-size:11.5px;margin-top:4px">${num(p.price)} ریال · معادل ${toman(p.price)}</div>`:''}</div><div class="end">${p.category?`<span class="tag">${esc(p.category)}</span>`:''}<span style="${s>0?'':'color:#666'}">${s>0?fa(+s.toFixed(2))+' '+esc(p.unit):'فاقد موجودی'}</span></div></div>`}).join(''):'<div class="empty"><p>محصولی ثبت نشده است</p></div>'}
  <div style="height:90px"></div>${fabs('prodNew','محصول جدید')}`};
ACT.catF=d=>{ui.cat=d.v;rerender()};
ACT.prodNew=()=>{F={name:'',unit:'کیلو',desc:'',catalog:true,category:'',minOrder:0,price:0,image:''};go('prod',{})};
ACT.prodEdit=d=>{const p=S.products.find(x=>x.id===d.id);F={...p,id:p.id};go('prod',{id:d.id})};
const PFL={name:['نام محصول','text'],unit:['واحد (مثلا کیسه، کیلو، عدد)','text'],desc:['معرفی','text'],category:['دسته بندی','text'],minOrder:['حداقل سفارش','num'],price:['قیمت فروش (ریال)','num']};
let ASKCB=null;
function askText(title,label,val,cb){ASKCB=cb;sheet(`<h3>${title}</h3><div class="fld" style="margin:8px 0"><label>${label}</label><input id="askI" value="${esc(val||'')}"></div><button class="btn" data-act="askOk">ذخیره</button>`)}
ACT.askOk=()=>{const v=($('#askI').value||'').trim();if(!v){toast('نباید خالی باشد');return}closeSheet();ASKCB&&ASKCB(v)};
const UNITS=['کیلو','کیسه','تن','عدد','بسته','کارتن','لیتر','متر'];let UPCB=null;
function unitPick(cur,cb){UPCB=cb;sheet(`<h3>انتخاب واحد</h3><div class="g2" style="gap:8px">${UNITS.map(u=>`<button class="btn ${u===cur?'':'ghost'} sm" data-act="unitSet" data-u="${u}">${u}</button>`).join('')}</div><div class="fld" style="margin:14px 0 8px"><label>واحد دیگر</label><input id="unitOther" placeholder="مثلاً گونی، پالت، سبد" value="${UNITS.includes(cur)?'':esc(cur||'')}"></div><button class="btn" data-act="unitOk">تأیید</button>`)}
ACT.unitSet=d=>{closeSheet();UPCB&&UPCB(d.u)};
ACT.unitOk=()=>{const v=($('#unitOther').value||'').trim();if(!v){toast('واحد را بنویسید یا از لیست انتخاب کنید');return}closeSheet();UPCB&&UPCB(v)};
ACT.itUnit=()=>unitPick(IT.unit,u=>{IT.unit=u;const e=$('#itU');if(e)e.textContent=u+' ▾'});
ACT.pfEdit=d=>{if(d.k==='unit')return unitPick(F.unit,u=>{F.unit=u;rerender()});const[l,t]=PFL[d.k];const v=F[d.k];sheet(`<h3>${l}</h3><div class="fld" style="margin:8px 0"><input id="feI" ${t==='num'?'inputmode="numeric" data-in="fe"':''} value="${t==='num'?(v?fa(Number(v).toLocaleString('en')):''):esc(v||'')}">${d.k==='price'?`<div class="hint"><span id="feT">${v?'معادل '+toman(v):''}</span><span>ریال</span></div>`:''}</div><button class="btn" data-act="pfOk" data-k="${d.k}">تأیید</button>`);setTimeout(()=>$('#feI')?.focus(),50)};
INP.fe=(v,el)=>{const n=en(v).replace(/\D/g,'');el.value=n?fa(Number(n).toLocaleString('en')):'';const t=$('#feT');if(t)t.textContent=n?'معادل '+toman(Number(n)):''};
ACT.pfOk=d=>{const[l,t]=PFL[d.k];const raw=$('#feI').value;F[d.k]=t==='num'?(Number(en(raw).replace(/\D/g,''))||0):raw.trim();closeSheet();rerender()};
const pRow=(ic,label,k,val,sub)=>`<div class="frow"><span class="ico">${IC(ic,26,1.6)}</span><div class="bd"><div class="x"><b>${label}</b>${val?`<small dir="auto" style="text-align:right">${val}</small>`:''}${sub?`<small>${sub}</small>`:''}</div><a data-act="pfEdit" data-k="${k}">ویرایش</a></div></div>`;
SCREENS.prod=({id})=>`<div class="pg" style="background:#fff">${hdr(id?'ویرایش محصول':'محصول جدید')}<div style="text-align:center;padding:16px 0 18px"><div data-act="prodImg" style="width:114px;height:114px;border-radius:16px;background:#e6e8f5;margin:auto;display:flex;align-items:center;justify-content:center;color:#6a70a0;overflow:hidden">${F.image?`<img src="${F.image}" style="width:100%;height:100%;object-fit:cover">`:IC('camPlus',64)}</div><div style="color:#2c45a8;margin-top:12px;font-size:14px" data-act="prodImg">افزودن تصویر</div></div>
  <div style="height:1px;background:#d9dce5;margin:0 0"></div>
  ${pRow('box','نام محصول *','name',esc(F.name))}${pRow('scale','واحد *','unit',esc(F.unit))}${pRow('lines','معرفی','desc',esc(F.desc||''))}
  <div style="height:12px;background:#eceef4"></div>
  <div class="frow"><span class="ico">${IC('store',26,1.6)}</span><div class="bd"><div class="x"><b>در کاتالوگ نمایش داده شود</b></div><div class="toggle ${F.catalog?'on':''}" data-act="catTog"></div></div></div>
  ${pRow('clip','دسته بندی','category',esc(F.category||''))}${pRow('cal','حداقل سفارش','minOrder',F.minOrder?fa(F.minOrder):'')}${pRow('tag','قیمت فروش','price',F.price?num(F.price)+' ریال':'<span style="color:#999">بدون قیمت</span>',F.price?'معادل '+toman(F.price):'')}
  <div class="frow" style="padding-bottom:6px"><span class="ico" style="padding-top:12px">${IC('excl',28)}</span><div class="bd" style="border:0"><div class="x" style="font-size:13.5px;color:#555;line-height:1.9">اگر قیمت فروش ثبت نشود، در کاتالوگ به <b style="color:#b3202b">صورت استعلام</b> نمایش داده خواهد شد.</div></div></div>
  <div style="flex:1;background:#eceef4;min-height:30px"></div>
  <div class="bottom" style="background:#eceef4"><button class="btn" data-act="prodSave" style="border-radius:10px">ثبت</button>${id?`<button class="btn red" style="flex:.35;padding:12px" data-act="prodDel" data-id="${id}">حذف</button>`:''}${id?`<button class="btn ghost" style="flex:.45;padding:12px" data-act="prodArch" data-id="${id}">${F.archived?'فعال':'بایگانی'}</button>`:''}</div></div>`;
ACT.prodImg=()=>pickImages(1,[],l=>{F.image=l[0]||'';rerender()});
ACT.catTog=()=>{F.catalog=!F.catalog;rerender()};
ACT.prodSave=()=>{if(!(F.name||'').trim()||!(F.unit||'').trim()){toast('نام و واحد محصول الزامی است');return}
  const d={name:F.name.trim(),unit:F.unit.trim(),desc:F.desc||'',catalog:!!F.catalog,category:(F.category||'').trim(),minOrder:Number(F.minOrder)||0,price:Number(F.price)||0,image:F.image||''};
  if(F.id)Object.assign(S.products.find(p=>p.id===F.id),d);else S.products.push({id:uid(),...d});save();stack.pop();render();toast('ثبت شد')};
ACT.prodDel=d=>{if(S.invoices.some(v=>v.items.some(i=>i.pid===d.id))){toast('این محصول در فاکتور استفاده شده. به‌جای حذف، آن را بایگانی کنید.');return}if(!confirm('این محصول حذف شود؟'))return;S.products=S.products.filter(x=>x.id!==d.id);save();stack.pop();render();toast('حذف شد')};
ACT.prodArch=d=>{const p=S.products.find(x=>x.id===d.id);p.archived=!p.archived;save();stack.pop();render()};
SCREENS.catalog=()=>{const ps=S.products.filter(p=>!p.archived&&p.catalog);return hdr('کاتالوگ فروش محصولات')+`<div style="padding:12px 14px" class="g2"><button class="btn" data-act="catLink">لینک کاتالوگ (درایو)</button><button class="btn ghost" data-act="catPrint">چاپ</button></div>${ps.map(p=>`<div class="sr2"><div class="im">${p.image?`<img src="${p.image}">`:IC('camOff',34,1.5)}</div><div class="mid"><div class="nm" dir="auto">${esc(p.name)}</div><div class="mut" style="font-size:12px">${esc(p.desc||'')}</div></div><div class="end">${p.price?`<b style="color:#222">${num(p.price)} ریال</b><span style="font-size:11px">معادل ${toman(p.price)}</span>`:'<b style="color:#b3202b">استعلام</b>'}</div></div>`).join('')||'<div class="empty"><p>محصولی در کاتالوگ نیست</p></div>'}`};
const catHtml=()=>docHtml('کاتالوگ محصولات',tbl(['محصول','معرفی','قیمت (ریال)','معادل تومان'],S.products.filter(p=>!p.archived&&p.catalog).map(p=>[esc(p.name),esc(p.desc||''),p.price?num(p.price):'استعلام',p.price?toman(p.price):''])));
ACT.catPrint=()=>{REP=catHtml();ACT.repPrint()};
ACT.catLink=()=>{REP=catHtml();ACT.repDrive()};
ACT.catalog=()=>go('catalog',{});

/* ========= حساب‌ها ========= */
TABVIEW.accounts=()=>{const q=normName(ui.accQ);const list=S.accounts.filter(a=>!!a.archived===ui.showArch).filter(a=>!q||normName(a.name).includes(q)),tot=S.accounts.filter(a=>!a.archived).reduce((a,x)=>a+accountBalance(x),0);
  return`<div class="hero">${hdr('حساب‌ها',{back:false})}<div class="sc" style="margin-top:12px"><small>مجموع نقدینگی</small><div class="am"><b class="n">${num(Math.abs(tot))}</b><u>ریال</u><i class="${tot>=0?'pos':'neg'}">${tot>=0?'نقدینگی دارم':'منفی'}</i></div><div class="eq">معادل ${toman(tot)}</div></div><div style="height:6px"></div></div>
  ${toolbar('جستجوی نام حساب','accQ',tl('sort','مرتب‌سازی','sort')+tl('archive','بایگانی','arch'))}<div class="cnt">${fa(list.length)} مورد</div>
  <div style="background:#fff">${list.map(a=>{const b=accountBalance(a);return`<div class="ar" data-act="acc" data-id="${a.id}"><span class="ic1">${IC('bld',30,1.6)}</span><div class="nm">${esc(a.name)}</div><div class="am"><b class="${b<0?'neg':''}">${num(Math.abs(b))} ریال</b><small>معادل ${toman(b)}</small></div><span class="chv">${IC('chL',22)}</span></div>`}).join('')}</div>
  <div style="height:90px"></div>${fabs('accNew','حساب جدید')}`};
ui.accQ='';
ACT.accNew=()=>{F={name:'',opening:0};sheet(`<h3>حساب جدید</h3><div class="fld" style="margin:8px 0"><label>نام حساب</label><input data-in="f" data-f="name" placeholder="مثلا کارت ملت"></div><div class="fld"><label>موجودی اولیه</label><input inputmode="numeric" data-in="nf" data-f="opening"><div class="hint"><span class="tm2"></span><span>ریال</span></div></div><br><button class="btn" data-act="accSave">ثبت</button>`)};
ACT.accSave=()=>{if(!(F.name||'').trim()){toast('نام حساب را وارد کنید');return}if(F.id){const o=S.accounts.find(x=>x.id===F.id);o.name=F.name.trim();o.opening=F.opening||0}else S.accounts.push({id:uid(),name:F.name.trim(),opening:F.opening||0});save();closeSheet();rerender()};
ACT.acc=d=>go('accDetail',{id:d.id});
SCREENS.accDetail=({id})=>{const a=S.accounts.find(x=>x.id===id);const l=S.txs.filter(t=>t.accountId===id).sort((x,y)=>y.date-x.date);
  return`<div class="hero">${hdr(esc(a.name),{extra:`<button class="hl" style="color:#fff" data-act="accGear" data-id="${id}">${IC('gear',26)}</button>`})}<div class="sc" style="margin-top:8px">${(()=>{const b=accountBalance(a);return`<small>موجودی</small><div class="am"><b class="n">${num(Math.abs(b))}</b><u>ریال</u></div><div class="eq">معادل ${toman(b)}</div>`})()}</div><div style="height:12px"></div></div>${a.opening?`<div class="cnt">موجودی اولیه: ${num(a.opening)} ریال</div>`:''}${l.map(t=>entryRow({...t,kind:'tx',ts:t.date},true)).join('')||'<div class="empty"><p>گردشی ندارد</p></div>'}`};
ACT.accGear=d=>sheet(`<div class="srow" data-act="accEdit" data-id="${d.id}">✏️ <span class="grow">ویرایش نام و موجودی اولیه</span></div><div class="srow" data-act="accDel" data-id="${d.id}">🗑 <span class="grow" style="color:#c33">حذف حساب</span></div><div class="srow" data-act="accArch" data-id="${d.id}">🗄 <span class="grow">بایگانی / فعال‌سازی</span></div>`);
ACT.accEdit=d=>{const a=S.accounts.find(x=>x.id===d.id);F={id:a.id,name:a.name,opening:a.opening||0};sheet(`<h3>ویرایش حساب</h3><div class="fld" style="margin:8px 0"><label>نام حساب</label><input data-in="f" data-f="name" value="${esc(a.name)}"></div><div class="fld"><label>موجودی اولیه</label><input inputmode="numeric" data-in="nf" data-f="opening" value="${a.opening?fa(Number(a.opening).toLocaleString('en')):''}"><div class="hint"><span class="tm2">${a.opening?'معادل '+toman(a.opening):''}</span><span>ریال</span></div></div><br><button class="btn" data-act="accSave">ذخیره</button>`)};
ACT.accDel=d=>{if(S.txs.some(t=>t.accountId===d.id)){toast('این حساب تراکنش دارد. به‌جای حذف، آن را بایگانی کنید.');return}if(!confirm('این حساب حذف شود؟'))return;S.accounts=S.accounts.filter(x=>x.id!==d.id);save();closeSheet();stack.pop();render();toast('حذف شد')};
ACT.accArch=d=>{const a=S.accounts.find(x=>x.id===d.id);a.archived=!a.archived;save();closeSheet();stack.pop();render()};

/* ========= چک‌ها ========= */
const CHS={pending:['در انتظار','#e8923a'],passed:['وصول/پاس شد','#1b8f26'],bounced:['برگشتی','#d62d45']};
const EMPTYSVG=`<svg viewBox="0 0 300 260" width="270" height="234" fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="170" cy="205" rx="105" ry="28" fill="#c9cdea"/><path d="M60 170c-10-50 5-90 40-100 40-10 80 15 100 50 15 30 10 70-30 82-50 14-100 0-110-32z" fill="#dfe2f4"/><rect x="82" y="30" width="140" height="95" rx="6" fill="#fff" stroke="#2a3050" stroke-width="2"/><rect x="82" y="30" width="140" height="14" rx="6" fill="#a0a8dc" stroke="#2a3050" stroke-width="2"/><circle cx="94" cy="37" r="2.5" fill="#2a3050"/><circle cx="103" cy="37" r="2.5" fill="#2a3050"/><circle cx="112" cy="37" r="2.5" fill="#2a3050"/><rect x="92" y="52" width="26" height="26" rx="4" fill="#2c3a95"/><rect x="146" y="52" width="60" height="26" rx="3" fill="#fff" stroke="#2a3050" stroke-width="2"/><path d="M152 72v-8M162 72v-14M172 72v-10M182 72v-18M192 72v-8" stroke="#2c3a95" stroke-width="5"/><path d="M92 108l30-22 20 12 55-52" stroke="#2a3050" stroke-width="3.5"/><path d="M190 52h14v12" stroke="#2a3050" stroke-width="3.5"/><circle cx="238" cy="78" r="24" fill="#8a96d8" stroke="#2a3050" stroke-width="2"/><text x="238" y="88" text-anchor="middle" font-size="28" font-weight="700" fill="#2a3050" stroke="none">$</text><path d="M120 118c-6 14 4 24 16 24l50-6 20-18-20-8-22 8z" fill="#8f9bd6" stroke="#2a3050" stroke-width="2"/><circle cx="132" cy="108" r="16" fill="#fff" stroke="#2a3050" stroke-width="2"/><path d="M118 104c2-14 22-18 30-6-4-2-12-2-20 2z" fill="#2a3050"/><path d="M126 112q6 6 12 0" stroke="#2a3050" stroke-width="2"/><path d="M150 138l40 12-30 24-60-16z" fill="#fff" stroke="#2a3050" stroke-width="2"/><path d="M140 168l36 26 30-4 18-14-20-6-30 6z" fill="#8f9bd6" stroke="#2a3050" stroke-width="2"/><path d="M218 140l-6-30 14-10 4 30z" fill="#fff" stroke="#2a3050" stroke-width="2"/><path d="M262 170c-10-10-16-30-8-50M262 150c-12-4-20-16-18-26M262 138c10-6 16-16 12-28M268 120c-8-2-12-10-10-18" stroke="#6672c0" stroke-width="2"/><rect x="244" y="170" width="34" height="30" rx="3" fill="#2a3040" stroke="#2a3040"/></svg>`;
TABVIEW.cheques=()=>{const l=S.txs.filter(t=>t.method==='cheque').filter(t=>ui.cheqF==='all'||t.type===ui.cheqF).sort((a,b)=>a.cheque.due-b.cheque.due);const empty=!S.txs.some(t=>t.method==='cheque');
  return`<div class="pg"><div class="hero">${hdr('چک‌ها',{back:false})}${empty?'':chips([['all','همه'],['recv','دریافتی'],['paid','پرداختی']],ui.cheqF,'cheqF')}</div>`+(empty?`<div class="empty" style="background:#eceef4;padding-top:70px">${EMPTYSVG}<h3 style="margin-top:50px;font-size:17px">همه چکهای شما در اینجا نمایش داده میشود</h3><p>با ثبت تراکنش یا فاکتور و انتخاب چک به عنوان روش پرداخت، می توانید چکهای دریافتی و پرداختی خود را مدیریت کنید.</p></div>`:
  `<div style="background:#fff;margin-top:8px">${l.map(t=>{const p=S.parties.find(x=>x.id===t.partyId),st=CHS[t.cheque.status];return`<div class="er" data-act="cheq" data-id="${t.id}"><div class="ci ${t.type==='recv'?'g':'r'}">${IC(t.type==='recv'?'aDown':'aUp',24)}</div><div style="flex:1;min-width:0"><div class="t1 ${t.type==='recv'?'g':'r'}" dir="auto" style="color:#222">${esc(p?.name||'')}</div><div class="t2">چک ${fa(t.cheque.no)} ${t.cheque.bank?'· '+esc(t.cheque.bank):''} · سررسید ${jdate(t.cheque.due)}</div><div class="t3" style="color:${st[1]}">● ${st[0]}</div></div><div style="text-align:left"><b class="${t.type==='recv'?'pos':'neg'}">${num(t.amount)} ریال</b><div class="t3">معادل ${toman(t.amount)}</div></div></div>`}).join('')||'<div class="empty"><p>موردی نیست</p></div>'}</div>`)+
  `<div style="height:90px"></div><div class="fb"><div class="fi"><span></span><button class="round" data-act="cheqMenu">${IC('plus',34,2.2)}</button></div></div></div>`};
ACT.cheqF=d=>{ui.cheqF=d.v;rerender()};
ACT.cheqMenu=()=>sheet(`<div class="g2"><button class="btn green" data-act="cheqNew" data-t="recv">چک دریافتی</button><button class="btn red" data-act="cheqNew" data-t="paid">چک پرداختی</button></div>`);
ACT.cheqNew=d=>{ACT.txNew({t:d.t});F.method='cheque';rerender()};
ACT.cheq=d=>{const t=S.txs.find(x=>x.id===d.id);sheet(`<h3>وضعیت چک ${fa(t.cheque.no)}</h3>${Object.keys(CHS).map(k=>`<div class="srow" data-act="cheqSt" data-id="${t.id}" data-v="${k}"><span class="grow" style="color:${CHS[k][1]}">${CHS[k][0]}</span>${t.cheque.status===k?'✔':''}</div>`).join('')}<p class="mut" style="font-size:12px">با «وصول/پاس شد»، مبلغ در موجودی حساب «${esc(S.accounts.find(a=>a.id===t.accountId)?.name||'')}» اعمال می‌شود.</p><div class="g2"><button class="btn" data-act="entryEdit" data-id="${t.id}" data-k="tx">✏️ ویرایش چک</button><button class="btn red" data-act="delEntry" data-id="${t.id}" data-k="tx">حذف</button></div>`)};
ACT.cheqSt=d=>{S.txs.find(x=>x.id===d.id).cheque.status=d.v;save();closeSheet();rerender()};

/* ========= درآمد و هزینه ========= */
ui.ieQ='';
TABVIEW.ie=()=>{const q=normName(ui.ieQ);const l=S.txs.filter(t=>(t.type==='income'||t.type==='expense')&&inPeriod(t.date,ui.period)),inc=l.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),exp=l.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0),net=inc-exp;
  const sum=id=>l.filter(t=>t.catId===id).reduce((a,t)=>a+t.amount,0);const cats=S.cats.filter(c=>!q||normName(c.name).includes(q));
  return`<div class="hero">${hdr('درآمد و هزینه',{back:false})}<div style="height:8px"></div><div class="sc">${ui.ieSub==='net'?`<small>وضعیت</small><div class="am"><b class="n">${num(Math.abs(net))}</b><u>ریال</u><i class="${net>=0?'pos':'neg'}">${net>=0?'درآمد':'هزینه'}</i></div><div class="eq">معادل ${toman(net)}</div>`:`<small>تفکیکی</small><div style="display:flex;justify-content:space-between;margin-top:6px"><div><i class="pos" style="font-style:normal;font-size:12px">درآمد</i><div><b style="font-size:16px;color:#17308f">${num(inc)}</b> <u style="font-size:10px">ریال</u></div><div class="eq">معادل ${toman(inc)}</div></div><div><i class="neg" style="font-style:normal;font-size:12px">هزینه</i><div><b style="font-size:16px;color:#17308f">${num(exp)}</b> <u style="font-size:10px">ریال</u></div><div class="eq">معادل ${toman(exp)}</div></div></div>`}</div>${chips([['net','خالص'],['split','تفکیکی']],ui.ieSub,'ieSub').replace('class="ch "','class="sub" ')}</div>
  ${toolbar('جست و جوی درآمد و هزینه','ieQ',tl('sort','مرتب‌سازی','sort')+tl('archive','بایگانی','arch'))}<div class="cnt">${fa(cats.length)} مورد</div>
  <div style="background:#fff">${cats.map(c=>{const col=c.kind==='income'?'#1b8f26':'#d9364b';return`<div class="ar" data-act="catOpen" data-id="${c.id}"><span style="color:${col}">${IC(CATIC[c.icon]||'folder',34,1.5)}</span><div class="nm" style="color:${col}">${esc(c.name)}</div><div class="am"><b style="color:${col}">${num(sum(c.id))} ریال</b><small>معادل ${toman(sum(c.id))}</small></div><span class="chv">${IC('chL',22)}</span></div>`}).join('')}</div>
  <div style="height:90px"></div>${fabs('catNew','دسته‌بندی جدید')}`};
ACT.ieSub=d=>{ui.ieSub=d.v;rerender()};
ACT.catNew=()=>{F={name:'',kind:'expense',icon:'📁'};sheet(`<h3>دسته‌بندی جدید</h3><div class="fld" style="margin:8px 0"><label>نام</label><input data-in="f" data-f="name"></div><div class="seg" style="width:100%;margin:8px 0"><span class="on" id="kEx" data-act="catKind" data-v="expense">هزینه</span><span id="kIn" data-act="catKind" data-v="income">درآمد</span></div><br><button class="btn" data-act="catSave">ثبت</button>`)};
ACT.catKind=d=>{F.kind=d.v;$('#kEx').classList.toggle('on',d.v==='expense');$('#kIn').classList.toggle('on',d.v==='income')};
ACT.catSave=()=>{if(!(F.name||'').trim()){toast('نام را وارد کنید');return}S.cats.push({id:uid(),name:F.name.trim(),kind:F.kind,icon:F.kind==='income'?'💰':'💸'});save();closeSheet();rerender()};
ACT.catEdit=d=>{const c=S.cats.find(x=>x.id===d.id);askText('ویرایش دسته‌بندی','نام',c.name,n=>{c.name=n;save();rerender()})};
ACT.catDel=d=>{const c=S.cats.find(x=>x.id===d.id),n=S.txs.filter(t=>t.catId===d.id).length;if(!confirm('دسته «'+c.name+'» حذف شود؟'+(n?' ('+fa(n)+' تراکنش بدون دسته می‌شود)':'')))return;S.txs.forEach(t=>{if(t.catId===d.id)t.catId=''});S.cats=S.cats.filter(x=>x.id!==d.id);save();stack.pop();render();toast('حذف شد')};
ACT.catOpen=d=>go('catDetail',{id:d.id});
SCREENS.catDetail=({id})=>{const c=S.cats.find(x=>x.id===id),l=S.txs.filter(t=>t.catId===id&&inPeriod(t.date,ui.period)).sort((a,b)=>b.date-a.date);const s=l.reduce((a,t)=>a+t.amount,0);
  return`<div class="pg"><div class="hero">${hdr(esc(c.name))}<div class="sc" style="margin-top:8px"><small>مجموع</small><div class="am"><b class="n">${num(s)}</b><u>ریال</u></div><div class="eq">معادل ${toman(s)}</div></div><div style="height:12px"></div></div><div class="g2" style="margin:10px 14px"><button class="btn ghost" data-act="catEdit" data-id="${c.id}">✏️ ویرایش نام</button><button class="btn red" data-act="catDel" data-id="${c.id}">🗑 حذف دسته</button></div>${l.map(t=>entryRow({...t,kind:'tx',ts:t.date},false)).join('')||'<div class="empty"><p>موردی ثبت نشده</p></div>'}<div class="bottom"><button class="btn" data-act="txNew" data-t="${c.kind}" data-cid="${c.id}">ثبت ${c.kind==='income'?'درآمد':'هزینه'} جدید</button></div></div>`};

/* ========= اسناد (رسید، صورت‌حساب، گزارش) و پیام ========= */
const DOCCSS=`body{margin:0;background:#eef0f7;font-family:Vazirmatn,Tahoma,Arial,sans-serif;direction:rtl;color:#1d2233;line-height:1.9}
.wrap{max-width:600px;margin:0 auto;padding:14px}.card{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 2px 14px #17308f22}
.hd{background:linear-gradient(135deg,#17308f,#0a1d78);color:#fff;padding:22px 20px}.biz{font-size:15px;opacity:.85}.ttl{font-size:22px;font-weight:700;margin:2px 0}.dt{font-size:13px;opacity:.8}
.bd{padding:18px 18px 8px}.row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #eef0f7;font-size:15px}.row span:first-child{color:#6b7190}
table{width:100%;border-collapse:collapse;margin:14px 0;font-size:13px}td{word-break:keep-all}th{background:#eef0fa;color:#17308f;padding:9px 6px;font-weight:700;text-align:right}td{padding:9px 6px;border-bottom:1px solid #eef0f7;vertical-align:top}tr:nth-child(even) td{background:#fafbfe}
small{display:block;color:#8a90a8;font-size:11px;font-weight:400}
.tot{background:#eef0fa;border-radius:14px;padding:14px 16px;margin:12px 0;display:flex;justify-content:space-between;align-items:center;gap:10px}.tot .l{font-weight:700;color:#17308f}.tot .v{font-size:20px;font-weight:700;text-align:left}
.bal{border-radius:14px;padding:12px 16px;margin:12px 0 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}.bal.d{background:#fdecea;color:#b3261e}.bal.c{background:#e6f4ea;color:#1e7a3a}.bal.z{background:#f1f3f9;color:#555}.bal .v{font-weight:700;text-align:left}
.ft{text-align:center;color:#9aa0b8;font-size:12px;padding:10px 0 16px}
@media print{body{background:#fff}.card{box-shadow:none}}`;
const mdoc=h=>h.replace(/([۰-۹,]+) ریال \(معادل ([^)]+)\)/g,'$1 ریال<small>معادل $2</small>');
const docHtml=(title,body,sub)=>`<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>@font-face{font-family:Vazirmatn;src:url(Vazirmatn-Regular.woff2)}${DOCCSS}</style></head><body><div class="wrap"><div class="card"><div class="hd"><div class="biz">${esc(S.settings.sign)}</div><div class="ttl">${esc(title)}</div><div class="dt">${sub||jlong(Date.now())}</div></div><div class="bd">${mdoc(body)}</div></div><div class="ft">صادر شده با دفتر حساب</div></div></body></html>`;
const tbl=(h,rows)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const mt=r=>`${num(Math.abs(r))} ریال (معادل ${toman(r)})`;
function entryDesc(e){if(e.kind==='sale')return`فاکتور فروش ${fa(e.no)}`;if(e.kind==='buy')return`فاکتور خرید ${fa(e.no)}`;const c=S.cats.find(x=>x.id===e.catId);return TXN[e.type][0]+(c?' - '+c.name:'')+(e.method==='cheque'?' (چک '+fa(e.cheque?.no||'')+')':'')+(e.desc?' - '+e.desc:'')}
function stmtHtml(pid){const p=S.parties.find(x=>x.id===pid);let run=0;const asc=entries().filter(e=>e.partyId===pid).reverse();
  const bl=b=>b>0?'بدهکار':b<0?'بستانکار':'تسویه';
  const rows=asc.map(e=>{const ef=partyEffect(e);run+=ef;return[jdate(e.ts),esc(entryDesc(e)),ef>0?num(ef):'',ef<0?num(-ef):'',num(Math.abs(run))+'<small>'+bl(run)+'</small>']});
  return docHtml('صورت‌حساب',`<div class="row"><span>طرف‌حساب</span><b>${esc(p.name)}</b></div>`+tbl(['تاریخ','شرح','بدهکار (ریال)','بستانکار (ریال)','مانده (ریال)'],rows)+`<div class="bal ${run>0?'d':run<0?'c':'z'}"><b>مانده نهایی شما</b><span class="v">${run===0?'تسویه':mt(run)+'<small style="color:inherit">'+bl(run)+'</small>'}</span></div>`)}
function receiptHtml(e){const p=S.parties.find(x=>x.id===e.partyId);const b=p?partyBalance(p.id):0;
  const bl=b>0?'بدهکار':b<0?'بستانکار':'';const lab=e.kind==='tx'?(e.type==='recv'?'رسید دریافت وجه':e.type==='paid'?'رسید پرداخت وجه':'رسید'):(e.kind==='buy'?'فاکتور خرید':'فاکتور فروش');
  let body=`<div class="row"><span>طرف‌حساب</span><b>${esc(p?.name||'-')}</b></div><div class="row"><span>تاریخ</span><b>${jdate(e.ts)} · ${jtime(e.ts)}</b></div>`;
  if(e.kind==='tx')body+=`<div class="tot"><span class="l">${e.type==='recv'?'مبلغ دریافتی از شما':'مبلغ پرداختی به شما'}</span><span class="v">${mt(e.amount)}</span></div>${e.method==='cheque'?`<div class="row"><span>نحوه تسویه</span><b>چک ${esc(fa(e.cheque?.no||''))}${e.cheque?.bank?' · '+esc(e.cheque.bank):''}</b></div>`:''}${e.desc?`<div class="row"><span>توضیحات</span><b>${esc(e.desc)}</b></div>`:''}`;
  else body+=tbl(['کالا','مقدار','فی (ریال)','جمع (ریال)'],e.items.map(i=>[esc(i.name),fa(i.qty)+(i.unit?' '+esc(i.unit):''),num(i.fee),num(itemTotal(i))]))+`<div class="tot"><span class="l">جمع فاکتور</span><span class="v">${mt(e.total)}</span></div>`;
  body+=`<div class="bal ${b>0?'d':b<0?'c':'z'}"><b>مانده حساب شما</b><span class="v">${b===0?'تسویه':mt(b)+'<small style="color:inherit">'+bl+'</small>'}</span></div>`;
  return docHtml(lab+(e.no?' شماره '+fa(e.no):''),body,jlong(e.ts))}
function msgFor(e){const p=S.parties.find(x=>x.id===e.partyId);const b=p?partyBalance(p.id):0;let l1;
  if(e.kind==='tx'&&e.type==='recv')l1=`مبلغ ${mt(e.amount)} از شما دریافت شد.`;else if(e.kind==='tx'&&e.type==='paid')l1=`مبلغ ${mt(e.amount)} به شما پرداخت شد.`;
  else if(e.kind==='sale')l1=`فاکتور فروش شماره ${fa(e.no)} به مبلغ ${mt(e.total)} برای شما ثبت شد.`;else if(e.kind==='buy')l1=`فاکتور خرید شماره ${fa(e.no)} به مبلغ ${mt(e.total)} ثبت شد.`;else l1='';
  return`${S.settings.sign}\nتاریخ: ${jdate(e.ts)}\n${l1}\nمانده حساب: ${b===0?'تسویه':mt(b)+(b>0?' بدهکار':' بستانکار')}`}

ACT.mToggle=()=>{M.send=!M.send;drawSuccess()};
ACT.mBack=()=>{closeSheet();M.onBack&&M.onBack()};
ACT.mNew=()=>{closeSheet();stack.pop();M.onNew&&M.onNew()};
function mobileNow(){const p=S.parties.find(x=>x.id===M.e.partyId);let m=p.mobile;const i=$('#mMob');if(!m&&i){m=en(i.value);if(!/^09\d{9}$/.test(m)){toast('شماره موبایل معتبر نیست');return null}p.mobile=m;save()}return m}
const mBody=()=>msgFor(M.e)+(M.link?'\n'+M.link:'');
ACT.mSms=()=>{const m=mobileNow();if(m)location.href=smsLink(m,mBody())};
ACT.mWa=()=>{const m=mobileNow();if(m)window.open('https://wa.me/98'+m.slice(1)+'?text='+encodeURIComponent(mBody()),'_blank')};
ACT.mShare=async()=>{if(window.AndroidBridge){AndroidBridge.share(mBody());return}if(navigator.share){try{await navigator.share({text:mBody()})}catch(e){}}else{await navigator.clipboard?.writeText(mBody());toast('متن پیام کپی شد')}};
ACT.mDrive=async()=>{
  try{toast('در حال ساخت لینک…');const e=M.e;M.link=await LINK.data(linkData(e));drawSuccess()}catch(err){toast('خطا: '+err.message)}};
ACT.sendBal=d=>{const p=S.parties.find(x=>x.id===d.id),b=partyBalance(d.id);
  M={e:{kind:'bal',partyId:d.id,ts:Date.now()},send:true,link:'',reshare:true};
  const orig=msgFor;sheet(`<h3>ارسال مانده به ${esc(p.name)}</h3><div class="msgbox" id="balMsg">${esc(balMsg(d.id))}</div>${p.mobile?'':'<div class="fld"><input id="mMob" inputmode="numeric" placeholder="شماره موبایل طرف‌حساب"></div>'}
  <div class="g2" style="margin-top:10px"><button class="btn" data-act="mSms">پیامک</button><button class="btn green" data-act="mWa">واتساپ</button><button class="btn ghost" data-act="balDrive" data-id="${d.id}">🔗 لینک صورت‌حساب</button><button class="btn ghost" data-act="mShare">اشتراک‌گذاری…</button></div>`)};
const balMsg=pid=>{const b=partyBalance(pid);return`${S.settings.sign}\nتاریخ: ${jdate(Date.now())}\nمانده حساب شما: ${b===0?'تسویه':mt(b)+(b>0?' بدهکار':' بستانکار')}`+(M.link?'\n'+M.link:'')};
msgFor=(orig=>e=>e.kind==='bal'?balMsg(e.partyId):orig(e))(msgFor);
ACT.balDrive=async d=>{try{toast('در حال ساخت لینک…');const p=S.parties.find(x=>x.id===d.id);M.link=await LINK.data(stmtData(d.id));$('#balMsg').textContent=balMsg(d.id);toast('لینک ساخته شد')}catch(err){toast('خطا: '+err.message)}};
ACT.report=async d=>{let title,html;
  if(d.v==='party'){title='صورت‌حساب';html=stmtHtml(d.id)}
  else if(d.v==='parties'){const rows=S.parties.filter(p=>!p.archived).map(p=>{const b=partyBalance(p.id);return[esc(p.name),fa(p.mobile||''),mt(b),balLabel(b)]});html=docHtml('گزارش طرف‌حساب‌ها',tbl(['نام','موبایل','مانده','وضعیت'],rows))}
  else if(d.v==='txs'){html=docHtml('گزارش تراکنش‌ها',tbl(['تاریخ','طرف‌حساب','شرح','مبلغ'],periodEntries().map(e=>[jdate(e.ts),esc(S.parties.find(p=>p.id===e.partyId)?.name||''),esc(entryDesc(e)),mt(e.kind==='tx'?e.amount:e.total)])))}
  else if(d.v==='stock'){const sm=stockMap().m;html=docHtml('گزارش انبار',tbl(['محصول','موجودی','قیمت فروش (ریال)','ارزش (ریال)'],S.products.filter(p=>!p.archived).map(p=>[esc(p.name),fa(+(sm[p.id]?.q||0).toFixed(2))+' '+esc(p.unit),num(p.price||0),num((sm[p.id]?.q||0)*(sm[p.id]?.cost||0))])))}
  else{html=docHtml('گزارش',''); }
  REP=html;sheet(`<h3>گزارش</h3><button class="btn" data-act="repPrint">🖨 چاپ / ذخیره PDF</button><br><button class="btn ghost" data-act="repDrive">🔗 ساخت لینک گزارش</button>`)};
let REP='';
ACT.repPrint=()=>{closeSheet();if(window.AndroidBridge){AndroidBridge.saveFile('report-'+Date.now()+'.html',REP);toast('گزارش در پوشه Downloads ذخیره شد؛ با مرورگر باز و چاپ کنید');return}const w=window.open('','_blank');if(!w){toast('پنجره چاپ مسدود شد');return}w.document.write(REP);w.document.close();setTimeout(()=>w.print(),400)};
ACT.repDrive=async()=>{try{toast('در حال ساخت لینک…');const l=await LINK.make(REP);closeSheet();sheet(`<h3>لینک گزارش</h3><div class="msgbox" dir="ltr">${esc(l)}</div><div class="g2" style="margin-top:10px"><button class="btn" data-act="copyL" data-l="${esc(l)}">کپی لینک</button><button class="btn ghost" data-act="shareL" data-l="${esc(l)}">اشتراک‌گذاری</button></div>`)}catch(e){toast('خطا: '+e.message)}};
ACT.copyL=async d=>{await navigator.clipboard?.writeText(d.l);toast('کپی شد')};
ACT.shareL=async d=>{if(window.AndroidBridge){AndroidBridge.share(d.l);return}try{await navigator.share({url:d.l,text:S.settings.sign})}catch(e){}};

/* ========= گوگل درایو ========= */
const SITE='https://daftar-hesab.github.io/App/';
const b64u=u8=>{let t='';for(let i=0;i<u8.length;i+=0x8000)t+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const LINK={async pack(u8,p){if(typeof CompressionStream!=='undefined'){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(u8);w.close();return SITE+'view.html#'+p+b64u(new Uint8Array(await new Response(cs.readable).arrayBuffer()))}return null},
  async make(html){const raw=new TextEncoder().encode(html);return await this.pack(raw,'z')||SITE+'view.html#r'+b64u(raw)},
  async data(o){const raw=new TextEncoder().encode(JSON.stringify(o));return await this.pack(raw,'d')||this.make(o.k===2?stmtHtml(o.pid):receiptHtml(o.e))}};
const sec=t=>Math.round(t/1000);
function linkData(e){const p=S.parties.find(x=>x.id===e.partyId),b=p?partyBalance(p.id):0;
  const o={k:1,b:S.settings.sign,p:p?.name||'-',ts:sec(e.ts),bal:b,l:e.kind==='tx'?(e.type==='recv'?'رسید دریافت وجه':e.type==='paid'?'رسید پرداخت وجه':'رسید'):(e.kind==='buy'?'فاکتور خرید':'فاکتور فروش')};
  if(e.no)o.n=e.no;
  if(e.kind==='tx'){o.ty=e.type;o.tot=e.amount;if(e.method==='cheque'&&e.cheque){o.cn=e.cheque.no||'';if(e.cheque.bank)o.cb=e.cheque.bank}if(e.desc)o.d=e.desc}
  else{o.it=e.items.map(i=>[i.name,i.qty,i.fee,itemTotal(i),i.unit||'']);o.tot=e.total}
  return o}
function stmtData(pid){const p=S.parties.find(x=>x.id===pid);return{k:2,b:S.settings.sign,p:p.name,ts:sec(Date.now()),r:entries().filter(e=>e.partyId===pid).reverse().map(e=>[sec(e.ts),entryDesc(e),partyEffect(e)])}}

/* ========= تنظیمات ========= */
ACT.settings=()=>go('settings',{});
SCREENS.settings=()=>{const s=S.settings;return hdr('تنظیمات')+
  `<div class="card"><b>پشتیبان‌گیری</b>
  <div class="srow" style="padding:12px 0;background:none"><span class="grow">پشتیبان خودکار هر شب ساعت ۱۲</span><div class="toggle ${s.nightly!==false?'on':''}" data-act="nightTog"></div></div>
  <p class="mut" style="font-size:12px;line-height:1.9">آخرین پشتیبان شبانه: ${s.lastNightlyAt?jdate(s.lastNightlyAt)+' '+jtime(s.lastNightlyAt):'—'} · <a data-act="snapList" style="color:#17308f">نسخه‌ها و بازیابی</a></p></div>
  <div class="card"><b>پیام‌ها</b><div class="fld" style="margin:16px 0 6px"><label>امضای ابتدای پیام</label><input data-in="sign" value="${esc(s.sign)}"></div><p class="mut" style="font-size:12px;line-height:1.9">پیامک و واتساپ با باز شدن برنامه پیام‌رسان گوشی ارسال می‌شود (متن آماده است، شما فقط «ارسال» را می‌زنید).</p></div>
  <div class="card"><b>فایل پشتیبان روی گوشی</b><div class="g2" style="margin-top:10px"><button class="btn ghost" data-act="fExport">دانلود فایل</button><button class="btn ghost" data-act="fImport">بارگذاری فایل</button></div></div>
  <div class="card"><b>حساب کاربری و قفل</b><p class="mut" style="font-size:13px;line-height:1.9">کاربر: <b dir="ltr">${esc(AUTH.cred?AUTH.cred.u:'')}</b></p><div class="g2" style="margin-top:10px"><button class="btn ghost" data-act="chPass">تغییر رمز</button><button class="btn" data-act="lockNow">قفل کردن</button></div></div>
  <div class="card"><b>داده‌ها</b><div class="g2" style="margin-top:10px"><button class="btn ghost" data-act="sample">بارگذاری داده نمونه</button><button class="btn red" data-act="wipe">پاک کردن همه</button></div></div>
  <div class="card"><b>نصب روی گوشی</b><p class="mut" style="font-size:13px;line-height:1.9">آیفون: در Safari دکمه Share ← Add to Home Screen.<br>اندروید: در Chrome منو ← Install app (نصب برنامه).</p></div>`};
INP.sign=v=>{S.settings.sign=v;save()};
ACT.autoTog=()=>{S.settings.autoBackup=!S.settings.autoBackup;save();rerender()};
ACT.fExport=()=>{if(window.AndroidBridge){AndroidBridge.saveFile('ledger-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(S));toast('فایل در پوشه Downloads ذخیره شد');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='ledger-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()};
ACT.fImport=()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const d=JSON.parse(await i.files[0].text());if(!d.parties||!d.txs)throw 0;if(!confirm('اطلاعات فعلی جایگزین شود؟'))return;const cid=S.settings.clientId;S={...fresh(),...d};S.settings={...S.settings,clientId:cid};save();toast('بارگذاری شد');rerender()}catch(e){toast('فایل معتبر نیست')}};i.click()};
ACT.wipe=()=>{if(!confirm('همه اطلاعات پاک شود؟ (بهتر است قبلاً پشتیبان بگیرید)'))return;if(!confirm('مطمئن هستید؟ این کار برگشت ندارد.'))return;const s=S.settings;S=fresh();S.settings=s;IDB.set('snaps',null);save();toast('پاک شد');rerender()};
ACT.sample=()=>{if(S.parties.length&&!confirm('داده نمونه به اطلاعات فعلی اضافه می‌شود. ادامه؟'))return;const day=864e5,now=Date.now(),R=x=>x*10;
  const mk2=n=>({id:uid(),name:n,mobile:'',nid:'',postal:'',address:''});const a=mk2('مهدی حسین‌آبادی'),b=mk2('حسین صفرآبادی'),c=mk2('رضا امیدی');a.mobile='09121234567';S.parties.push(a,b,c);
  const rice=[{id:uid(),name:'برنج حمزه',unit:'کیسه',price:R(2400000),catalog:true},{id:uid(),name:'برنج ته انباری طارم محلی',unit:'کیسه',price:R(3100000),catalog:true}];S.products.push(...rice);
  const inv=(t,p,d,items)=>S.invoices.push({id:uid(),no:++S.invSeq,type:t,date:now-d*day,partyId:p.id,items});
  inv('buy',b,12,[{pid:rice[0].id,name:rice[0].name,unit:'کیسه',qty:600,fee:R(2000000),discAmt:0},{pid:rice[1].id,name:rice[1].name,unit:'کیسه',qty:40,fee:R(2700000),discAmt:0}]);
  inv('sale',a,4,[{pid:rice[0].id,name:rice[0].name,unit:'کیسه',qty:80,fee:R(2400000),discAmt:0}]);inv('sale',c,2,[{pid:rice[1].id,name:rice[1].name,unit:'کیسه',qty:14,fee:R(3100000),discAmt:R(500000)}]);
  S.txs.push({id:uid(),type:'recv',date:now-1*day,partyId:a.id,amount:R(40000000),method:'cash',accountId:S.accounts[0].id,desc:'بیعانه',images:[],catId:''});
  S.txs.push({id:uid(),type:'recv',date:now-day,partyId:c.id,amount:R(15000000),method:'cheque',accountId:S.accounts[1].id,desc:'',images:[],catId:'',cheque:{no:'123456',bank:'ملت',due:now+20*day,status:'pending'}});
  S.txs.push({id:uid(),type:'expense',date:now-day,partyId:'',amount:R(226000),method:'cash',accountId:S.accounts[0].id,desc:'ناهار',images:[],catId:S.cats[1].id});
  save();toast('داده نمونه اضافه شد');rerender()};

/* ========= پشتیبان شبانه ========= */
const NIGHT={day:t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},
  async run(){const st=S.settings;if(st.nightly===false)return;const today=this.day(Date.now());if(st.lastNightly===today)return;
    const data=JSON.stringify(S);st.lastNightly=today;st.lastNightlyAt=Date.now();
    let snaps=await IDB.get('snaps')||[];snaps.unshift({t:Date.now(),data});snaps=snaps.slice(0,7);await IDB.set('snaps',snaps);
    if(window.AndroidBridge){try{AndroidBridge.saveFile('ledger-auto-'+new Date().toISOString().slice(0,10)+'.json',data)}catch(e){}}
    await IDB.set('db',S);if(document.getElementById('view')&&!document.getElementById('lock'))toast('پشتیبان شبانه گرفته شد')},
  arm(){clearTimeout(this.tm);const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1,0,0,5);this.tm=setTimeout(()=>{this.run().then(()=>this.arm())},m-n)}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AUTH.cred&&!document.getElementById('lock')){NIGHT.run();NIGHT.arm()}});
ACT.nightTog=()=>{S.settings.nightly=S.settings.nightly===false;save();rerender()};
ACT.snapList=async()=>{const sn=await IDB.get('snaps')||[];sheet(`<h3>نسخه‌های شبانه (۷ شب اخیر)</h3>${sn.map((x,i)=>`<div class="srow" data-act="snapRestore" data-i="${i}"><span class="grow">${jdate(x.t)} ${jtime(x.t)}</span><span class="mut">بازیابی</span></div>`).join('')||'<p class="mut">هنوز نسخه‌ای گرفته نشده</p>'}<p class="mut" style="font-size:12px;line-height:1.9">این نسخه‌ها داخل همین دستگاه هستند. برای ایمنی کامل، فایل پشتیبان را جای دیگری هم نگه دارید.</p>`)};
ACT.snapRestore=async d=>{const sn=await IDB.get('snaps')||[],x=sn[+d.i];if(!x||!confirm('اطلاعات فعلی با این نسخه جایگزین شود؟'))return;const cid=S.settings.clientId;S={...fresh(),...JSON.parse(x.data)};S.settings={...S.settings,clientId:cid};save();closeSheet();toast('بازیابی شد');rerender()};

/* ========= قفل ورود ========= */
const AUTH={cred:null,
  async hash(p,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},k,256);return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')},
  async make(u,p){const salt=crypto.getRandomValues(new Uint8Array(16));return{u:u.trim().toLowerCase(),salt:Array.from(salt),h:await this.hash(p,salt)}},
  async check(u,p){const c=this.cred;if(!c||u.trim().toLowerCase()!==c.u)return false;return await this.hash(p,new Uint8Array(c.salt))===c.h},
  show(done){const setup=!this.cred;let el=document.getElementById('lock');if(!el){el=document.createElement('div');el.id='lock';document.body.appendChild(el)}
    el.innerHTML=`<div class="lbox"><img src="icon-192.png" width="72" height="72" style="border-radius:18px"><h2>${setup?'ساخت حساب کاربری':'ورود به دفتر حساب'}</h2>${setup?'<p class="mut" style="font-size:13px;line-height:1.9">یک نام کاربری و رمز انتخاب کنید. این رمز فقط روی همین دستگاه ذخیره می‌شود و هر بار باز کردن برنامه پرسیده می‌شود.</p>':''}
    <input id="lu" placeholder="نام کاربری" autocomplete="username" autocapitalize="off" dir="ltr"><input id="lp" type="password" placeholder="رمز ورود" autocomplete="${setup?'new-password':'current-password'}" dir="ltr">${setup?'<input id="lp2" type="password" placeholder="تکرار رمز" autocomplete="new-password" dir="ltr">':''}
    <div id="lerr"></div><button class="btn" id="lgo">${setup?'ساخت حساب و ورود':'ورود'}</button>${setup?'':'<a id="lforgot">رمز را فراموش کرده‌ام</a>'}</div>`;
    const err=m=>{el.querySelector('#lerr').textContent=m};
    const go=async()=>{const u=el.querySelector('#lu').value,p=el.querySelector('#lp').value;
      if(setup){if(u.trim().length<3)return err('نام کاربری حداقل ۳ حرف باشد');if(p.length<4)return err('رمز حداقل ۴ کاراکتر باشد');if(p!==el.querySelector('#lp2').value)return err('تکرار رمز یکسان نیست');
        this.cred=await this.make(u,p);await IDB.set('auth',this.cred)}
      else if(!await this.check(u,p))return err('نام کاربری یا رمز اشتباه است');
      el.remove();done()};
    el.querySelector('#lgo').onclick=go;el.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
    const f=el.querySelector('#lforgot');if(f)f.onclick=async()=>{if(!confirm('برای ساخت رمز جدید، همه اطلاعات این دستگاه پاک می‌شود (اگر پشتیبان دارید بعداً بازیابی می‌کنید). ادامه می‌دهید؟'))return;if(!confirm('مطمئن هستید؟ این کار برگشت ندارد.'))return;await IDB.set('db',null);await IDB.set('auth',null);await IDB.set('snaps',null);S=fresh();this.cred=null;this.show(done)}}};
ACT.lockNow=()=>{AUTH.show(()=>{})};
ACT.chPass=()=>sheet(`<h3>تغییر نام کاربری / رمز</h3><div class="fld"><label>رمز فعلی</label><input id="cp0" type="password" dir="ltr"></div><div class="fld"><label>نام کاربری جدید</label><input id="cu1" dir="ltr" value="${esc(AUTH.cred.u)}"></div><div class="fld"><label>رمز جدید</label><input id="cp1" type="password" dir="ltr"></div><div id="cperr" style="color:#c33;min-height:20px;font-size:13px"></div><button class="btn" data-act="chPassGo">ذخیره</button>`);
ACT.chPassGo=async()=>{const e=m=>{$('#cperr').textContent=m},p0=$('#cp0').value,u=$('#cu1').value,p=$('#cp1').value;
  if(!await AUTH.check(AUTH.cred.u,p0))return e('رمز فعلی اشتباه است');if(u.trim().length<3)return e('نام کاربری حداقل ۳ حرف');if(p.length<4)return e('رمز جدید حداقل ۴ کاراکتر');
  AUTH.cred=await AUTH.make(u,p);await IDB.set('auth',AUTH.cred);closeSheet();toast('ذخیره شد')};
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>120000&&AUTH.cred&&!document.getElementById('lock'))AUTH.show(()=>{});});

/* ========= شروع ========= */
(async()=>{await IDB.open();const d=await IDB.get('db');if(d)S={...fresh(),...d,settings:{...fresh().settings,...(d.settings||{})}};
  history.replaceState({n:0},'');AUTH.cred=await IDB.get('auth')||null;await new Promise(r=>AUTH.show(r));render();NIGHT.run();NIGHT.arm();
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  const due=S.parties.filter(p=>p.remind&&p.remind.date<=Date.now());if(due.length)setTimeout(()=>toast('🔔 '+fa(due.length)+' یادآور سررسید شده؛ آیکن زنگ را بزنید'),600)})();
