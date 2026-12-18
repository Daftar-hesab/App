(async()=>{
const m=document.getElementById('m');
try{
  const h=location.hash.slice(1);if(h.length<2)throw 0;
  const b=atob(h.slice(1).replace(/-/g,'+').replace(/_/g,'/')),u=Uint8Array.from(b,c=>c.charCodeAt(0));
  let bytes=u;
  if(h[0]==='z'){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();bytes=new Uint8Array(await new Response(ds.readable).arrayBuffer())}
  const html=new TextDecoder().decode(bytes);
  const f=document.createElement('iframe');f.setAttribute('sandbox','');f.srcdoc=html;
  m.remove();document.body.appendChild(f);
}catch(e){m.textContent='این لینک معتبر نیست یا ناقص کپی شده است.'}
})();
