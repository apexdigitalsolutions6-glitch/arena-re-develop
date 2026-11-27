const {useState,useEffect,useRef}=React;
const html=htm.bind(React.createElement);

/* ---------- helpers ---------- */
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[rnd(0,a.length-1)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const CATS={mixed:'Mixed',add:'Addition',sub:'Subtraction',mul:'Multiplication',div:'Division',tables:'Tables',mental:'Mental Maths'};
const DIFFS={easy:'Easy',medium:'Medium',hard:'Hard'};
const DEF={players:2,duration:2,rounds:3,diff:'easy',cat:'mixed',blue:'Team Blue',red:'Team Red',sound:true,mode:'turn'};
const STEP=100/7, BLUE='#2563eb', RED='#e11d48';

/* ---------- question engine ---------- */
function mental(d){
  const E=d==='easy',M=d==='medium';
  const g=E?[
    ()=>{const x=rnd(2,9),y=rnd(2,9),z=rnd(2,9);return[`${x} + ${y} + ${z}`,x+y+z]},
    ()=>{const n=rnd(5,50);return[`Double ${n}`,n*2]},
    ()=>{const n=rnd(2,25)*2;return[`Half of ${n}`,n/2]}
  ]:M?[
    ()=>{const x=rnd(3,12),y=rnd(3,9),z=rnd(1,20);return[`${x} × ${y} − ${z}`,x*y-z]},
    ()=>{const x=rnd(20,90),y=rnd(10,40),z=rnd(5,30);return[`${x} + ${y} − ${z}`,x+y-z]},
    ()=>{const x=rnd(2,12);return[`${x}²`,x*x]},
    ()=>{const n=rnd(10,100)*2;return[`Half of ${n}`,n/2]}
  ]:[
    ()=>{const x=rnd(10,50),y=rnd(10,50),z=rnd(2,9);return[`(${x} + ${y}) × ${z}`,(x+y)*z]},
    ()=>{const x=rnd(11,25);return[`${x}²`,x*x]},
    ()=>{const x=rnd(3,12),y=rnd(3,12),z=rnd(3,12),w=rnd(3,12);return[`${x} × ${y} + ${z} × ${w}`,x*y+z*w]},
    ()=>{const k=rnd(2,20);return[`15% of ${k*20}`,k*3]}
  ];
  return pick(g)();
}
function makeQuestion(cat,d){
  if(cat==='mixed')cat=pick(['add','sub','mul','div','tables','mental']);
  const E=d==='easy',M=d==='medium';let q,ans;
  if(cat==='add'){const[lo,hi]=E?[1,20]:M?[10,99]:[100,999];const x=rnd(lo,hi),y=rnd(lo,hi);q=`${x} + ${y}`;ans=x+y}
  else if(cat==='sub'){const[lo,hi]=E?[1,20]:M?[10,99]:[100,999];const x=rnd(lo,hi),y=rnd(lo,x);q=`${x} − ${y}`;ans=x-y}
  else if(cat==='mul'){const[a,b,c,e]=E?[2,9,2,9]:M?[6,15,3,12]:[12,35,6,19];const x=rnd(a,b),y=rnd(c,e);q=`${x} × ${y}`;ans=x*y}
  else if(cat==='div'){const[a,b,c,e]=E?[2,9,2,9]:M?[3,12,5,20]:[6,25,10,40];const y=rnd(a,b),z=rnd(c,e);q=`${y*z} ÷ ${y}`;ans=z}
  else if(cat==='tables'){const[a,b,c,e]=E?[2,5,1,10]:M?[2,12,1,12]:[11,20,6,20];const x=rnd(a,b),y=rnd(c,e);q=`${x} × ${y}`;ans=x*y}
  else{[q,ans]=mental(d)}
  const o=new Set([ans]);let g=0;const t=Math.max(1,Math.round(ans*.1));
  while(o.size<4&&g++<60){const v=ans+pick([1,2,3,5,10,-1,-2,-3,-5,-10,t,-t]);if(v>=0)o.add(v)}
  while(o.size<4)o.add(ans+o.size+10);
  return{q,ans,opts:shuffle([...o])};
}

/* ---------- sound ---------- */
let AC;
function sfx(k){
  if(!window.__snd)return;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    const seq={ok:[[660,0,.1],[880,.1,.18]],bad:[[190,0,.28]],round:[[523,0,.15],[659,.15,.15],[784,.3,.3]],win:[[523,0,.15],[659,.15,.15],[784,.3,.15],[1047,.45,.5]]}[k];
    seq.forEach(([f,s,d])=>{const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+s;
      o.type=k==='bad'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.14,n);
      g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+.02)});
  }catch(e){}
}

/* ---------- small UI parts ---------- */
const Chips=({v,opts,on,lab})=>html`<div className="flex flex-wrap gap-2">${opts.map(o=>html`
  <button key=${o} onClick=${()=>on(o)} className=${'px-4 py-3 rounded-2xl font-bold text-lg min-w-[56px] '+(v===o?'bg-yellow-300 text-slate-900 scale-105 shadow-lg':'bg-white/15 hover:bg-white/25')}>${lab?lab(o):o}</button>`)}</div>`;
const Field=({label,children})=>html`<div className="mb-5"><div className="mb-2 text-lg text-violet-200">${label}</div>${children}</div>`;
const Brand=()=>html`<div className="text-center text-sm text-violet-200 py-4">Developed by <b className="text-yellow-300">APEX DIGITAL SOLUTIONS</b></div>`;
const Btn=({c='bg-yellow-300 text-slate-900',...p})=>html`<button ...${p} className=${'rounded-3xl px-8 py-4 text-2xl font-bold shadow-[0_6px_0_rgba(0,0,0,.3)] '+c+' '+(p.className||'')}/>`;

function Char({c,x,flip,pull,d}){
  return html`<div className="absolute" style=${{left:x+'%',bottom:'10%',height:'34%',aspectRatio:'60/100',transform:'translateX(-50%) '+(flip?'scaleX(-1)':'')}}>
    <svg viewBox="0 0 60 100" className=${'w-full h-full '+(pull?'pull':'bob')} style=${{animationDelay:d+'s'}}>
      <path d="M24 64L18 92M36 64L44 92" stroke="#334155" strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="17" cy="95" rx="9" ry="4" fill="#111827"/><ellipse cx="45" cy="95" rx="9" ry="4" fill="#111827"/>
      <rect x="16" y="30" width="28" height="36" rx="10" fill=${c}/>
      <path d="M38 40L62 48" stroke="#fcd9b0" strokeWidth="8" strokeLinecap="round"/>
      <circle cx="30" cy="16" r="14" fill="#fcd9b0"/>
      <path d="M15 14a15 15 0 0130 0z" fill=${c}/><rect x="30" y="11" width="18" height="4" rx="2" fill=${c}/>
      <circle cx="36" cy="18" r="2.4" fill="#111"/><path d="M33 24q4 4 9 0" stroke="#111" fill="none" strokeWidth="2" strokeLinecap="round"/>
    </svg></div>`;
}

function Scene({rope,players,pull,msg}){
  const n=Math.min(players,3), bx=[24,33,42].slice(0,n), rx=[76,67,58].slice(0,n);
  return html`<div className="relative w-full overflow-hidden rounded-3xl border-4 border-white/70 shadow-2xl" style=${{aspectRatio:'2/1',background:'linear-gradient(#7dd3fc,#e0f2fe 70%)'}}>
    <div className="absolute left-0 top-0 h-full w-1/4" style=${{background:'linear-gradient(90deg,rgba(37,99,235,.55),rgba(37,99,235,.1))'}}><span className="absolute top-2 left-3 text-xs sm:text-sm font-bold text-white">BLUE ZONE</span></div>
    <div className="absolute right-0 top-0 h-full w-1/4" style=${{background:'linear-gradient(270deg,rgba(225,29,72,.55),rgba(225,29,72,.1))'}}><span className="absolute top-2 right-3 text-xs sm:text-sm font-bold text-white">RED ZONE</span></div>
    <div className="absolute left-1/2 top-0 h-full border-l-2 border-dashed border-white/60"></div>
    <div className="absolute bottom-0 left-0 w-full h-[16%]" style=${{background:'linear-gradient(#4ade80,#16a34a)'}}></div>
    <div className="absolute inset-0" style=${{transform:`translateX(${rope*.25}%)`,transition:'transform .55s cubic-bezier(.34,1.4,.5,1)'}}>
      <div className="absolute rope rounded-full" style=${{left:'6%',right:'6%',bottom:'27%',height:'2.2%',minHeight:6}}></div>
      <div className="absolute" style=${{left:'50%',bottom:'27%',transform:'translateX(-50%)'}}>
        <div className="w-1 h-10 sm:h-14 bg-slate-700 mx-auto"></div>
        <div className="absolute top-0 left-1 w-6 sm:w-9 h-4 sm:h-6 bg-yellow-300" style=${{clipPath:'polygon(0 0,100% 50%,0 100%)'}}></div>
      </div>
      ${bx.map((x,i)=>html`<${Char} key=${'b'+i} c=${BLUE} x=${x} pull=${pull.b} d=${i*.15}/>`)}
      ${rx.map((x,i)=>html`<${Char} key=${'r'+i} c=${RED} x=${x} flip=${true} pull=${pull.r} d=${i*.15}/>`)}
    </div>
    ${msg&&html`<div className="absolute inset-0 grid place-items-center bg-black/50"><div className="popin text-center text-2xl sm:text-4xl font-bold px-4">${msg}</div></div>`}
  </div>`;
}

function Panel({name,col,q,fb,onAns,player,ok,disabled,go,tl}){
  return html`<div className=${'rounded-3xl p-3 sm:p-4 shadow-xl border-4 '+(go?'border-yellow-300 ring-4 ring-yellow-300/60':'border-white/30')+(disabled&&!go?' opacity-60':'')} style=${{background:col}}>
    <div className="flex justify-between items-center font-bold text-lg sm:text-xl"><span className="truncate">${name}</span><span className="bg-black/25 rounded-full px-3 py-1 text-base">Player ${player}${go?' · Your turn!':''}</span></div>
    <div className="mt-2 flex items-center gap-2"><div className="flex-1 h-3 rounded-full bg-black/30 overflow-hidden"><div className=${'h-full '+(tl<=2?'bg-rose-300':'bg-yellow-300')} style=${{width:(tl/5*100)+'%'}}></div></div><span className="font-bold w-8 text-right">${Math.ceil(tl)}s</span></div>
    <div className="my-3 sm:my-4 rounded-2xl bg-white text-slate-900 text-center font-bold py-4 sm:py-6 text-3xl sm:text-5xl">${fb&&fb.foul?'⏰ FOUL!':q.q+' = ?'}</div>
    <div className="grid grid-cols-2 gap-2 sm:gap-3">${q.opts.map((o,i)=>{
      const mine=fb&&fb.i===i, show=fb&&o===q.ans;
      const cls=mine?(fb.ok?'bg-green-400 text-slate-900':'bg-slate-900 text-white shake'):show?'bg-green-400/80 text-slate-900':'bg-white/90 text-slate-900 hover:bg-yellow-200';
      return html`<button key=${i} disabled=${disabled} onClick=${()=>onAns(i)} className=${'rounded-2xl h-16 sm:h-24 text-2xl sm:text-4xl font-bold relative '+cls}>
        <span className="absolute left-2 top-1 text-xs sm:text-sm opacity-60">${i+1}</span>${o}</button>`})}</div>
  </div>`;
}

function Confetti(){
  const c=useRef(Array.from({length:70},(_,i)=>({l:Math.random()*100,d:Math.random()*2.5,t:2.5+Math.random()*3,col:pick(['#facc15','#f472b6','#38bdf8','#4ade80','#fb923c','#a78bfa']),s:6+Math.random()*8}))).current;
  return html`<div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">${c.map((p,i)=>html`<i key=${i} style=${{position:'absolute',top:-20,left:p.l+'%',width:p.s,height:p.s*1.6,background:p.col,animation:`fall ${p.t}s linear ${p.d}s infinite`}}></i>`)}</div>`;
}

/* ---------- screens ---------- */
function Home({s,up,go,fs}){
  return html`<main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
    <div className="text-6xl sm:text-7xl mb-2" aria-hidden="true">🪢</div>
    <h1 className="title text-5xl sm:text-7xl md:text-8xl text-yellow-300">MATHROPE ARENA</h1>
    <p className="mt-3 text-xl sm:text-2xl text-violet-100">Think Fast. Answer Smart. Pull Together.</p>
    <div className="mt-8 w-full max-w-xl rounded-3xl bg-white/10 p-5 text-left">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <label className="block"><span className="text-sm text-blue-300">Team on the left</span>
          <input value=${s.blue} maxLength=${16} onChange=${e=>up('blue',e.target.value)} className="mt-1 w-full rounded-xl bg-blue-600 px-3 py-3 text-lg font-bold"/></label>
        <label className="block"><span className="text-sm text-rose-300">Team on the right</span>
          <input value=${s.red} maxLength=${16} onChange=${e=>up('red',e.target.value)} className="mt-1 w-full rounded-xl bg-rose-600 px-3 py-3 text-lg font-bold"/></label>
      </div>
      <${Field} label="Difficulty"><${Chips} v=${s.diff} opts=${Object.keys(DIFFS)} on=${v=>up('diff',v)} lab=${k=>DIFFS[k]}/><//>
    </div>
    <div className="mt-6 flex flex-wrap gap-3 justify-center">
      <${Btn} onClick=${()=>go('game')}>▶ Start Game<//>
      <${Btn} c="bg-white/20" onClick=${()=>go('settings')}>⚙ Settings<//>
      <${Btn} c="bg-white/20" onClick=${()=>up('sound',!s.sound)}>${s.sound?'🔊 Sound On':'🔇 Sound Off'}<//>
      <${Btn} c="bg-white/20" onClick=${fs}>⛶ Fullscreen<//>
    </div>
    <${Brand}/>
  </main>`;
}

function Settings({s,up,go}){
  const nm=(k,c)=>html`<input value=${s[k]} maxLength=${16} onChange=${e=>up(k,e.target.value)} className=${'w-full rounded-xl px-3 py-3 text-lg font-bold '+c}/>`;
  return html`<main className="max-w-3xl mx-auto px-4 py-6">
    <h2 className="title text-4xl text-yellow-300 mb-5">Game Settings</h2>
    <div className="rounded-3xl bg-white/10 p-5">
      <${Field} label="Team names"><div className="grid grid-cols-2 gap-3">${nm('blue','bg-blue-600')}${nm('red','bg-rose-600')}</div><//>
      <${Field} label="Play mode"><${Chips} v=${s.mode} opts=${['turn','both']} on=${v=>up('mode',v)} lab=${k=>k==='turn'?'Turn by turn (mouse / one device)':'Both together (touchscreen / keyboard)'}/><//>
      <${Field} label="Category"><${Chips} v=${s.cat} opts=${Object.keys(CATS)} on=${v=>up('cat',v)} lab=${k=>CATS[k]}/><//>
      <${Field} label="Difficulty"><${Chips} v=${s.diff} opts=${Object.keys(DIFFS)} on=${v=>up('diff',v)} lab=${k=>DIFFS[k]}/><//>
      <${Field} label="Players per team"><${Chips} v=${s.players} opts=${[1,2,3,4,5]} on=${v=>up('players',v)}/><//>
      <${Field} label="Time per round (minutes)"><${Chips} v=${s.duration} opts=${[1,2,3,5]} on=${v=>up('duration',v)}/><//>
      <${Field} label="Number of rounds"><${Chips} v=${s.rounds} opts=${[1,2,3,5]} on=${v=>up('rounds',v)}/><//>
      <${Field} label="Sound effects"><${Chips} v=${s.sound} opts=${[true,false]} on=${v=>up('sound',v)} lab=${v=>v?'On':'Off'}/><//>
    </div>
    <div className="mt-6 flex gap-3 flex-wrap justify-center"><${Btn} onClick=${()=>go('game')}>▶ Start Game<//><${Btn} c="bg-white/20" onClick=${()=>go('home')}>← Back to Home<//></div>
    <${Brand}/>
  </main>`;
}

function Game({s,onEnd,fs,toggleSound}){
  const mk=()=>makeQuestion(s.cat,s.diff);
  const [round,setRound]=useState(1),[rope,setRope]=useState(0),[time,setTime]=useState(s.duration*60);
  const [rc,setRc]=useState({b:0,r:0}),[tot,setTot]=useState({b:0,r:0}),[wrong,setWrong]=useState({b:0,r:0}),[wins,setWins]=useState({b:0,r:0});
  const [q,setQ]=useState(()=>({b:mk(),r:mk()})),[fb,setFb]=useState({b:null,r:null}),[turn,setTurn]=useState({b:0,r:0}),[pull,setPull]=useState({b:false,r:false});
  const [phase,setPhase]=useState('play'),[rw,setRw]=useState(null),[active,setActive]=useState('b'),[qt,setQt]=useState({b:5,r:5});
  const lock=useRef({b:false,r:false}),ansRef=useRef(),qtR=useRef({b:5,r:5}),activeR=useRef('b');
  const names={b:s.blue||'Team Blue',r:s.red||'Team Red'};

  const endRound=w=>{setPhase('over');setRw(w||'draw');if(w)setWins(x=>({...x,[w]:x[w]+1}));sfx('round')};
  const answer=(t,i)=>{
    if(phase!=='play'||lock.current[t]||(s.mode==='turn'&&t!==active))return;
    lock.current[t]=true;
    const ok=i>=0&&q[t].opts[i]===q[t].ans;
    sfx(ok?'ok':'bad');
    setFb(f=>({...f,[t]:{i,ok,foul:i<0}}));
    if(ok){
      setRc(x=>({...x,[t]:x[t]+1}));setTot(x=>({...x,[t]:x[t]+1}));
      setRope(r=>Math.max(-100,Math.min(100,r+(t==='b'?-STEP:STEP))));
      setPull(p=>({...p,[t]:true}));setTimeout(()=>setPull(p=>({...p,[t]:false})),480);
    }else setWrong(x=>({...x,[t]:x[t]+1}));
    setTimeout(()=>{
      setQ(x=>({...x,[t]:mk()}));setFb(f=>({...f,[t]:null}));
      setTurn(x=>({...x,[t]:(x[t]+1)%s.players}));setActive(t==='b'?'r':'b');qtR.current[t]=5;lock.current[t]=false;
    },ok?450:750);
  };
  ansRef.current=answer;activeR.current=active;

  useEffect(()=>{if(phase!=='play')return;const t=setInterval(()=>setTime(x=>x-1),1000);return()=>clearInterval(t)},[phase,round]);
  useEffect(()=>{if(phase!=='play')return;const id=setInterval(()=>{['b','r'].forEach(t=>{if(lock.current[t]||(s.mode==='turn'&&t!==activeR.current))return;qtR.current[t]=Math.max(0,qtR.current[t]-.1);if(qtR.current[t]<=0)ansRef.current(t,-1)});setQt({...qtR.current})},100);return()=>clearInterval(id)},[phase,round]);
  useEffect(()=>{if(phase==='play'&&time<=0)endRound(rope<-1?'b':rope>1?'r':rc.b>rc.r?'b':rc.r>rc.b?'r':null)},[time]);
  useEffect(()=>{if(phase==='play'&&Math.abs(rope)>=99.9)endRound(rope<0?'b':'r')},[rope]);
  useEffect(()=>{
    if(phase!=='over')return;
    const t=setTimeout(()=>{
      if(round>=s.rounds){onEnd({wins,tot,wrong});return}
      setRound(r=>r+1);setRope(0);qtR.current={b:5,r:5};setQt({b:5,r:5});setTime(s.duration*60);setRc({b:0,r:0});setQ({b:mk(),r:mk()});
      setFb({b:null,r:null});lock.current={b:false,r:false};setRw(null);setPhase('play');
    },2600);
    return()=>clearTimeout(t);
  },[phase]);
  useEffect(()=>{
    const k=e=>{const bi='1234'.indexOf(e.key),ri='7890'.indexOf(e.key);
      if(bi>=0)ansRef.current('b',bi);else if(ri>=0)ansRef.current('r',ri)};
    window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);
  },[]);

  const mm=String(Math.floor(Math.max(time,0)/60)).padStart(1,'0'),ss=String(Math.max(time,0)%60).padStart(2,'0');
  const msg=phase==='over'?(rw==='draw'?`Round ${round} is a draw!`:`🎉 ${names[rw]} wins round ${round}!`):null;
  return html`<main className="min-h-screen max-w-[1500px] mx-auto px-2 sm:px-4 py-3">
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="rounded-2xl px-4 py-2 font-bold text-xl sm:text-3xl" style=${{background:BLUE}}>${tot.b} <span className="text-sm sm:text-base opacity-80">correct</span></div>
      <div className="text-center">
        <div className=${'text-4xl sm:text-6xl font-bold '+(time<=10?'text-rose-400':'text-yellow-300')} aria-live="off">⏱ ${mm}:${ss}</div>
        <div className="text-sm sm:text-lg text-violet-200">Round ${round} of ${s.rounds} · ${wins.b} – ${wins.r}</div>
      </div>
      <div className="rounded-2xl px-4 py-2 font-bold text-xl sm:text-3xl" style=${{background:RED}}>${tot.r} <span className="text-sm sm:text-base opacity-80">correct</span></div>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-[1fr_1.6fr_1fr] gap-3 items-start">
      <${Panel} name=${names.b} col=${BLUE} q=${q.b} fb=${fb.b} onAns=${i=>answer('b',i)} tl=${qt.b} player=${turn.b+1} disabled=${phase!=='play'||(s.mode==='turn'&&active!=='b')} go=${s.mode==='turn'&&phase==='play'&&active==='b'}/>
      <div className="col-span-2 lg:col-span-1 order-first lg:order-none">
        <${Scene} rope=${rope} players=${s.players} pull=${pull} msg=${msg}/>
        <div className="mt-3 relative h-6 rounded-full overflow-hidden border-2 border-white/60" style=${{background:`linear-gradient(90deg,${BLUE},#a78bfa,${RED})`}} role="progressbar" aria-label="Rope position">
          <div className="absolute top-0 h-full w-2 bg-yellow-300 shadow" style=${{left:`calc(${50+rope/2}% - 4px)`,transition:'left .55s'}}></div>
        </div>
        <div className="flex justify-between text-xs sm:text-sm mt-1 text-violet-200"><span>◀ ${names.b} wins</span><span>${names.r} wins ▶</span></div>
        <div className="mt-2 flex justify-center gap-2">
          <button onClick=${toggleSound} className="rounded-xl bg-white/15 px-3 py-2">${s.sound?'🔊':'🔇'}</button>
          <button onClick=${fs} className="rounded-xl bg-white/15 px-3 py-2">⛶</button>
        </div>
      </div>
      <${Panel} name=${names.r} col=${RED} q=${q.r} fb=${fb.r} onAns=${i=>answer('r',i)} tl=${qt.r} player=${turn.r+1} disabled=${phase!=='play'||(s.mode==='turn'&&active!=='r')} go=${s.mode==='turn'&&phase==='play'&&active==='r'}/>
    </div>
    <${Brand}/>
  </main>`;
}

function Results({s,r,go}){
  const names={b:s.blue||'Team Blue',r:s.red||'Team Red'};
  const w=r.wins.b!==r.wins.r?(r.wins.b>r.wins.r?'b':'r'):r.tot.b!==r.tot.r?(r.tot.b>r.tot.r?'b':'r'):null;
  useEffect(()=>{sfx('win')},[]);
  const Row=({t,col})=>html`<div className=${'rounded-3xl p-4 text-center border-4 '+(w===t?'border-yellow-300':'border-transparent')} style=${{background:col}}>
    <div className="text-xl font-bold truncate">${names[t]}</div>
    <div className="text-6xl font-bold my-1">${r.wins[t]}</div><div className="text-sm opacity-80 mb-2">rounds won</div>
    <div className="text-lg">✅ ${r.tot[t]} correct</div><div className="text-lg">❌ ${r.wrong[t]} incorrect</div></div>`;
  return html`<main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
    ${w&&html`<${Confetti}/>`}
    <div className="text-7xl popin" aria-hidden="true">🏆</div>
    <h2 className="title popin text-4xl sm:text-6xl text-yellow-300 mt-2">${w?names[w]+' wins!':'It’s a draw!'}</h2>
    <p className="mt-2 text-lg text-violet-100">Final score ${r.wins.b} – ${r.wins.r} · Total correct ${r.tot.b+r.tot.r} · Total incorrect ${r.wrong.b+r.wrong.r}</p>
    <div className="grid grid-cols-2 gap-4 mt-6 w-full max-w-xl"><${Row} t="b" col=${BLUE}/><${Row} t="r" col=${RED}/></div>
    <div className="mt-8 flex flex-wrap gap-3 justify-center"><${Btn} onClick=${()=>go('game')}>↻ Play Again<//><${Btn} c="bg-white/20" onClick=${()=>go('home')}>⌂ Back to Home<//></div>
    <${Brand}/>
  </main>`;
}

function App(){
  const [scr,setScr]=useState('home'),[gk,setGk]=useState(0),[res,setRes]=useState(null);
  const [s,setS]=useState(()=>{try{return{...DEF,...JSON.parse(localStorage.getItem('mathrope-arena')||'{}')}}catch(e){return DEF}});
  window.__snd=s.sound;
  const up=(k,v)=>setS(p=>{const n={...p,[k]:v};try{localStorage.setItem('mathrope-arena',JSON.stringify(n))}catch(e){}return n});
  const go=x=>{if(x==='game')setGk(k=>k+1);setScr(x)};
  const fs=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
  if(scr==='settings')return html`<${Settings} s=${s} up=${up} go=${go}/>`;
  if(scr==='game')return html`<${Game} key=${gk} s=${s} fs=${fs} toggleSound=${()=>up('sound',!s.sound)} onEnd=${r=>{setRes(r);setScr('result')}}/>`;
  if(scr==='result'&&res)return html`<${Results} s=${s} r=${res} go=${go}/>`;
  return html`<${Home} s=${s} up=${up} go=${go} fs=${fs}/>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
