// Static page assets of the year recap (CSS and client script), plain strings so render.ts stays readable.
export const CARD_CSS = `
.fin{--a:#d4ff3a;--b:#ff4fa3;--c:#c9b6ff;--d:#ff6a1f;--e:#3333ff}
.fin[data-t="1"]{--a:#f4efe6;--b:#ff6a1f;--c:#d4ff3a;--d:#c9b6ff;--e:#2b2b2b}
.fin[data-t="2"]{--a:#9be8a8;--b:#ffffff;--c:#3dd65a;--d:#ffe36a;--e:#1f6f3a}
.fin[data-t="3"]{--a:#8f9bff;--b:#d4ff3a;--c:#c9b6ff;--d:#ff4fa3;--e:#1a1a8f}
.fin[data-t="4"]{--a:#ff9ad0;--b:#d4ff3a;--c:#c9b6ff;--d:#ffb36b;--e:#6b1a4a}
.vs>.card{display:none}.vs>.card.on{display:block}
.ctl{display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:10px}
.ctl .nm{letter-spacing:.14em;font-weight:700}
.dots{display:flex;gap:10px}.dots button{width:30px;height:30px;border-radius:50%;border:2px solid transparent;padding:0;cursor:pointer;outline:2px solid transparent;outline-offset:2px}
.dots button.on{outline-color:#fff}
.sdots{display:flex;gap:6px}.sdots i{width:7px;height:7px;border-radius:50%;background:#ffffff55}.sdots i.on{width:26px;border-radius:4px;background:#fff}
.lst .row2{display:flex;justify-content:space-between;align-items:baseline;padding:11px 14px;margin-bottom:7px;border-radius:14px;color:#111;font:800 15px system-ui}
.lst .row2 b{font:900 22px system-ui}
.pst{padding:18px;border-radius:22px;background:var(--a);color:#111;min-height:420px;display:flex;flex-direction:column}
.pst .n{font:900 76px/1 system-ui;margin:auto 0 4px;letter-spacing:-.03em}.pst .heat{margin-top:16px}.pst .heat b{background:rgba(0,0,0,var(--h))}.pst .heat b.z{background:#00000018}


.card{width:min(420px,94vw);box-sizing:border-box;padding:16px;border:1px solid #333;border-radius:22px;background:#0b0b0b}
h1{font:900 44px/1.05 system-ui;margin:0 0 6px}.head{display:flex;align-items:center;gap:14px;margin-bottom:14px}
.tag{background:#f4efe6;color:#111;border-radius:99px;padding:3px 10px;font-weight:700}
.g{display:grid;gap:8px;margin-bottom:8px}.g2{grid-template-columns:1.15fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}
.t{border-radius:18px;padding:12px;color:#111;position:relative;min-height:70px}.t small{letter-spacing:.1em}
.t strong{display:block;font:900 24px system-ui;margin-top:22px}.big strong{font-size:54px;margin-top:10px}
.bars{display:flex;gap:4px;align-items:end;height:36px;margin-top:6px}.bars i{flex:1;background:#00000040;border-radius:2px}.bars i.hi{background:#111}
.lime{background:var(--a)}.pink{background:var(--b)}.lav{background:var(--c)}.org{background:var(--d)}.blue{background:var(--e);color:#fff}
.lh{display:flex;justify-content:space-between;margin:12px 4px 6px;align-items:baseline}.lh b{font:800 17px system-ui}
.bar{display:flex;height:12px;border-radius:99px;overflow:hidden;gap:2px}.leg{display:flex;gap:10px;flex-wrap:wrap;margin:8px 4px;font-size:11px}
.leg em{font-style:normal}.leg u{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px}
.pl{border:1px solid #f4efe6;border-radius:14px;padding:12px;display:flex;justify-content:space-between;align-items:center;margin:8px 0}.pl b{font:800 18px system-ui}
.heat{display:grid;margin-bottom:4px;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;gap:2px;margin-top:10px}
.heat b{aspect-ratio:1;border-radius:1px;background:rgba(63,220,90,var(--h))}.heat b.z{background:#16210f}
.foot{display:flex;justify-content:space-between;gap:10px;margin-top:10px;opacity:.7;font-size:11px}

.av{width:64px;height:64px;border-radius:16px;object-fit:cover}
`;
export const STORY_CSS = `
*{box-sizing:border-box}body{margin:0;height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#f4efe6;font:12px ui-monospace,"JetBrains Mono",monospace;overflow:hidden}
.stage{display:flex;align-items:center;gap:28px}
.arrow{width:46px;height:46px;border-radius:50%;border:1.5px solid #f4efe6;background:transparent;color:#f4efe6;cursor:pointer;display:grid;place-items:center;padding:0;transition:background .15s,color .15s,opacity .15s,transform .15s}
.arrow svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.arrow:hover{background:#f4efe6;color:#0b0b0b}.arrow:active{transform:scale(.92)}.arrow:disabled{opacity:.25;pointer-events:none}
@media(max-width:560px){.arrow{display:none}}
.phone{position:relative;width:min(352px,92vw);height:min(760px,90vh);border-radius:26px;overflow:hidden;background:#111}
.pbars{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:4px;z-index:5}
.pbars i{flex:1;height:3px;border-radius:3px;background:#ffffff40;overflow:hidden}.pbars i.on{background:#fff}
.pbars i.cur::after{content:"";display:block;height:100%;background:#fff;animation:fill 7s linear}
@keyframes fill{from{width:0}to{width:100%}}
.top{position:absolute;top:30px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;z-index:5;letter-spacing:.08em;font-weight:700}
.top b{display:inline-block;width:11px;height:11px;border-radius:3px;background:currentColor;margin-right:7px;vertical-align:-1px}
.top em{font-style:normal;border:1.5px solid currentColor;border-radius:99px;padding:7px 12px}
.sl{position:absolute;inset:0;padding:96px 22px 120px;display:flex;flex-direction:column;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .3s}
.sl.act{opacity:1;pointer-events:auto}.sl.lt{color:#0b0b0b}.sl.dk{color:#f4efe6}.lt .wm{-webkit-text-stroke:1.5px #0b0b0b}.dk .wm{-webkit-text-stroke:1.5px #f4efe6}
.wm{position:absolute;left:-20px;right:-60px;top:130px;transform:rotate(-8deg);font:900 58px/.9 "Archivo Black","Arial Black",Impact,system-ui;white-space:nowrap;color:transparent;opacity:.4;letter-spacing:-.01em}
.sl small{letter-spacing:.12em;font-size:11px;font-weight:700;margin-top:auto}
.sl h2{font:900 21px/1.12 "Archivo Black","Arial Black",system-ui;margin:0;position:relative}
.sl .hl{font:900 26px/1.12 "Archivo Black","Arial Black",system-ui;margin:0 0 auto}
.num{font:900 clamp(60px,21vw,84px)/1 "Archivo Black","Arial Black",Impact,system-ui;margin:8px 0 12px;letter-spacing:-.02em;white-space:nowrap}
.stk{position:absolute;width:96px;height:96px;border-radius:22px;box-shadow:6px 6px 0 #0b0b0b;transform:rotate(8deg)}
.tg{position:absolute;bottom:34px;text-align:right;font-size:10.5px;letter-spacing:.08em;max-width:110px}
.sl ol{list-style:none;padding:0;margin:14px 0 auto;font:900 31px/1.12 "Archivo Black","Arial Black",system-ui;-webkit-text-stroke:1.2px #0b0b0b;color:transparent}
.sl ol li.me{color:#0b0b0b}
.row{display:flex;justify-content:space-between;font:800 17px system-ui;padding:11px 0;border-bottom:1.5px solid #f4efe633}
.av{width:150px;height:150px;border-radius:24px;object-fit:cover;transform:rotate(-8deg);border:6px solid #ffffffc0;margin:6px 0 0 6px}
.fin{padding:84px 12px 14px!important;background:#0b0b0b}.fin .av{width:64px;height:64px;border:0;transform:none;border-radius:16px;margin:0}.fin .card{border:0;width:100%;padding:0;margin:0}.fin .head h1{font-size:34px}
.bars{display:flex;gap:4px;align-items:end;height:36px;margin-top:6px}
`;
export const STORY_JS = `
const fin=document.querySelector('.fin'),cards=[...fin.querySelectorAll('.vs>.card')],NM=['BENTO','LIST','POSTER'];let st=0;
fin.onclick=e=>e.stopPropagation();
function setSt(n){st=(n+3)%3;cards.forEach((c,k)=>c.classList.toggle('on',k==st));nm.textContent=NM[st];[...sd.children].forEach((d,k)=>d.classList.toggle('on',k==st))}
cd.onclick=e=>{const t=e.target.dataset.t;if(t==null)return;fin.dataset.t=t;[...cd.children].forEach(b=>b.classList.toggle('on',b==e.target))};cd.children[0].classList.add('on');
sd.onclick=()=>setSt(st+1);nm.onclick=()=>setSt(st+1);
addEventListener('keydown',e=>{if(S[i]==fin&&(e.key=='ArrowUp'||e.key=='ArrowDown'))setSt(st+(e.key=='ArrowDown'?1:-1))});

const S=[...document.querySelectorAll('.sl')],B=document.querySelector('.pbars');let i=0,t;
B.innerHTML=S.map(()=>'<i></i>').join('');const bs=[...B.children];
function go(n){i=Math.max(0,Math.min(S.length-1,n));S.forEach((e,k)=>e.classList.toggle('act',k==i));document.getElementById('top').style.color=S[i].classList.contains('lt')?'#0b0b0b':'#f4efe6';
 pv.disabled=i==0;nx.disabled=i==S.length-1;bs.forEach((b,k)=>{b.className=k<i?'on':k==i?'cur':''});clearTimeout(t);if(i<S.length-1)t=setTimeout(()=>go(i+1),7000)}
document.getElementById('nx').onclick=()=>go(i+1);document.getElementById('pv').onclick=()=>go(i-1);
addEventListener('keydown',e=>{if(e.key=='ArrowRight')go(i+1);if(e.key=='ArrowLeft')go(i-1)});document.querySelector('.phone').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();go(e.clientX-r.left<r.width/3?i-1:i+1)};const H=location.hash.slice(1).split('-').map(Number);go(H[0]||0);if(H[1])setSt(H[1]);if(H[2]!=null&&!isNaN(H[2]))cd.children[H[2]].click();
`;
export const FAVICON =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23d4ff3a'/%3E%3Crect x='12' y='12' width='18' height='18' rx='4' fill='%230b0b0b'/%3E%3Crect x='34' y='12' width='18' height='18' rx='4' fill='%23ff4fa3'/%3E%3Crect x='12' y='34' width='18' height='18' rx='4' fill='%233333ff'/%3E%3Crect x='34' y='34' width='18' height='18' rx='4' fill='%23ff6a1f'/%3E%3C/svg%3E";
