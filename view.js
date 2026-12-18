(async()=>{
const m=document.getElementById('m');
const FA='۰۱۲۳۴۵۶۷۸۹',fa=x=>String(x).replace(/\d/g,d=>FA[d]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function g2j(gy,gm,gd){const g=[0,31,59,90,120,151,181,212,243,273,304,334];let jy=gy<=1600?0:979;gy-=gy<=1600?621:1600;const gy2=gm>2?gy+1:gy;let days=365*gy+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+g[gm-1];jy+=33*Math.floor(days/12053);days%=12053;jy+=4*Math.floor(days/1461);days%=1461;if(days>365){jy+=Math.floor((days-1)/365);days=(days-1)%365}const jm=days<186?1+Math.floor(days/31):7+Math.floor((days-186)/30);const jd=1+(days<186?days%31:(days-186)%30);return[jy,jm,jd]}
const JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const jp=ts=>{const d=new Date(ts);return g2j(d.getFullYear(),d.getMonth()+1,d.getDate())};
const jdate=ts=>{const[y,mo,d]=jp(ts);return fa(y+'/'+mo+'/'+d)};
const jlong=ts=>{const[y,mo,d]=jp(ts);return fa(d)+' '+JM[mo-1]+' '+fa(y)};
const jtime=ts=>{const d=new Date(ts);return fa(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'))};
const num=n=>fa(Math.round(n).toLocaleString('en'));
const tmn=r=>{const t=Math.abs(r)/10;return fa((Number.isInteger(t)?t.toLocaleString('en'):t.toLocaleString('en',{maximumFractionDigits:1})))+' تومان'};
const mt=r=>num(Math.abs(r))+' ریال<small>معادل '+tmn(r)+'</small>';
const bl=b=>b>0?'بدهکار':b<0?'بستانکار':'';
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
const page=(title,body,sub,biz)=>'<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>@font-face{font-family:Vazirmatn;src:url(Vazirmatn-Regular.woff2)}'+DOCCSS+'</style></head><body><div class="wrap"><div class="card"><div class="hd"><div class="biz">'+esc(biz)+'</div><div class="ttl">'+esc(title)+'</div><div class="dt">'+sub+'</div></div><div class="bd">'+body+'</div></div><div class="ft">صادر شده با دفتر حساب</div></div></body></html>';
const tbl=(h,rows)=>'<table><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const balBox=(lab,b)=>'<div class="bal '+(b>0?'d':b<0?'c':'z')+'"><b>'+lab+'</b><span class="v">'+(b===0?'تسویه':mt(b)+'<small style="color:inherit">'+bl(b)+'</small>')+'</span></div>';
function render(o){
  if(o.k===1){const ts=o.ts*1000;let body=row('طرف‌حساب',esc(o.p))+row('تاریخ',jdate(ts)+' · '+jtime(ts));
    if(o.it)body+=tbl(['کالا','مقدار','فی (ریال)','جمع (ریال)'],o.it.map(i=>[esc(i[0]),fa(i[1])+(i[4]?' '+esc(i[4]):''),num(i[2]),num(i[3])]))+'<div class="tot"><span class="l">جمع فاکتور</span><span class="v">'+mt(o.tot)+'</span></div>';
    else{body+='<div class="tot"><span class="l">'+(o.ty==='recv'?'مبلغ دریافتی از شما':'مبلغ پرداختی به شما')+'</span><span class="v">'+mt(o.tot)+'</span></div>';
      if(o.cn)body+=row('نحوه تسویه','چک '+esc(fa(o.cn))+(o.cb?' · '+esc(o.cb):''));if(o.d)body+=row('توضیحات',esc(o.d))}
    body+=balBox('مانده حساب شما',o.bal);return page(o.l+(o.n?' شماره '+fa(o.n):''),body,jlong(ts),o.b)}
  if(o.k===2){let run=0;const rows=o.r.map(r=>{run+=r[2];return[jdate(r[0]*1000),esc(r[1]),r[2]>0?num(r[2]):'',r[2]<0?num(-r[2]):'',num(Math.abs(run))+'<small>'+(bl(run)||'تسویه')+'</small>']});
    return page('صورت‌حساب',row('طرف‌حساب',esc(o.p))+tbl(['تاریخ','شرح','بدهکار (ریال)','بستانکار (ریال)','مانده (ریال)'],rows)+balBox('مانده نهایی شما',run),jlong(o.ts*1000),o.b)}
  throw 0}
try{
  const h=location.hash.slice(1);if(h.length<2)throw 0;
  const b=atob(h.slice(1).replace(/-/g,'+').replace(/_/g,'/')),u=Uint8Array.from(b,c=>c.charCodeAt(0));
  let bytes=u;
  if(h[0]==='z'||h[0]==='d'){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();bytes=new Uint8Array(await new Response(ds.readable).arrayBuffer())}
  const txt=new TextDecoder().decode(bytes);
  const html=h[0]==='d'?render(JSON.parse(txt)):txt;
  const f=document.createElement('iframe');f.setAttribute('sandbox','');f.srcdoc=html;
  m.remove();document.body.appendChild(f);
}catch(e){m.textContent='این لینک معتبر نیست یا ناقص کپی شده است.'}
})();
