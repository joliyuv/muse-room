// When to draw. 60 frames a second while someone touches the page and 10 s after, otherwise only as many as rate() asks for.
// Stops completely when the page is out of sight, has no size, lost its graphics context, or was paused from outside.
export function createLoop({R,frame,size,rate,back,restored,active}){
  const canvas=R.domElement,HOLD=10000;let touched=-1e9,paused=false,lost=false,running=false,last=0,due=0,stopped=performance.now(),fps=0,drawn=0,w=innerWidth,h=innerHeight;
  const touch=e=>{if(e.type!=='pointermove'||e.buttons)touched=performance.now()};for(const t of['pointerdown','pointermove','pointerup','wheel'])addEventListener(t,touch,{capture:true,passive:true});
  // ---- picture size: lowered only when a touched page stays under 26 frames, and put back if that does not help
  const FULL=Math.min(2,devicePixelRatio||1);let q=FULL,sum=0,n=0,before=0,settled=false,bad=0;const setQ=v=>{q=v;R.setPixelRatio(v);size()};
  const watch=ms=>{if(settled)return;if(ms>400){sum=n=0;return}sum+=ms;n++;if(sum<2500||n<8)return;const a=sum/n;sum=n=0;
    if(before){if(a>before*.88){setQ(Math.min(FULL,q/.75));settled=true}before=0;return}
    if(a>38){if(++bad>1){bad=0;if(q>1.01){before=a;setQ(Math.max(1,q*.75))}else settled=true}}else bad=0};
  const tick=ms=>{if(!active()||!innerWidth||!innerHeight)return;if(innerWidth!==w||innerHeight!==h){w=innerWidth;h=innerHeight;size()}
    const hot=performance.now()-touched<HOLD;fps=hot?60:rate();const step=1000/fps;due=Math.min(due,last+step);if(ms<due-3)return;let gap=ms-last;due=ms-due>step?ms+step:due+step;
    // a long gap without any notice (computer asleep, tab frozen) counts as having been away
    if(gap>3000){back(gap/1000);gap=16}last=ms;if(hot)watch(gap);else sum=n=0;drawn++;frame(Math.min(.25,Math.max(.001,gap/1000)))};
  const sync=()=>{const go=!paused&&!lost&&!document.hidden;if(go===running)return;running=go;if(go){const now=performance.now();back((now-stopped)/1000);last=now-16;due=now;sum=n=0;R.setAnimationLoop(tick)}else{stopped=performance.now();R.setAnimationLoop(null)}};
  document.addEventListener('visibilitychange',sync);addEventListener('pageshow',sync);
  // ---- graphics context lost (phones do this in the background): draw again once it is back, or offer to reopen
  const box=document.querySelector('#lost');let wait=0;const offer=()=>{clearTimeout(wait);if(lost&&!document.hidden)wait=setTimeout(()=>{if(lost&&box)box.hidden=false},4000)};document.addEventListener('visibilitychange',offer);box?.addEventListener('click',()=>location.reload());
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;sync();offer()});canvas.addEventListener('webglcontextrestored',()=>{lost=false;clearTimeout(wait);if(box)box.hidden=true;restored();sync()});
  // ---- from outside: MuseRoom.pause() / MuseRoom.resume(), or postMessage({type:'muse-room',action:'pause'|'resume'})
  const api={pause(){paused=true;sync()},resume(){paused=false;sync()},state:()=>({running,paused,hidden:document.hidden,contextLost:lost,fps,drawn,pixelRatio:q})};
  addEventListener('message',e=>{const d=e.data;if(d&&d.type==='muse-room'&&(d.action==='pause'||d.action==='resume'))api[d.action]()});
  stopped=performance.now();sync();return{api}}
