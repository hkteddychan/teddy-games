const lvNames={1:'一年級',2:'二年級',3:'三年級',0:'全部'};
let mode='wordword', level=1, correct=0, wrong=0, questionIdx=0;
let currentGen=null, autoTimer=null;

// 依 level 篩選字庫 — 用 c 字去重做 list
const UNIQUE={}; let usedChars=new Set();
(function(){
  for(let i=0;i<WORDBANK.length;i++){ const w=WORDBANK[i];
    if(!w.c) continue;
    let lv=1; if(i>49)lv=2; if(i>89)lv=3; if(i>139)lv=4;
    w.lv=lv;
    // 詞語支援: w.all 或 w.word
    if(!w.all){ w.all = w.word ? [w.word] : [w.c]; }
    if(!w.word && w.all.length) w.word = w.all[0];
    if(!UNIQUE[w.c]) UNIQUE[w.c]=w;
  }
})();
function pool(){ return Object.values(UNIQUE).filter(w=>level===0 || w.lv<=level); }

function shuffle(a){for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function randWord(o){ if(!o) return ""; const ws=(o.all&&o.all.length)?o.all.filter(x=>x.includes(o.c)):[]; if(ws.length) return ws[Math.floor(Math.random()*ws.length)]; if(o.word)return o.word; return o.c; }

const MODE_NAMES={wordword:'聽詞語選詞語',sentence:'聽句子選缺字',charword:'聽單字選詞語'};
let playBtn=document.getElementById('playBtn');
// ---- TTS (粵語優先) ----
let lang='zh-HK';
function tts(text){
  try{
    if(!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang=lang; u.rate=.8; u.pitch=1.05;
    const vs=speechSynthesis.getVoices();
    const v=vs.find(v=>v.lang==='zh-HK')||vs.find(v=>v.lang==='zh-CN')||vs.find(v=>v.lang&&v.lang.startsWith('zh'));
    if(v) u.voice=v;
    speechSynthesis.speak(u);
  }catch(e){}
}

// ---- 自動播放開關（預設開，維持原本行為） ----
let autoPlay=true;
document.getElementById('autoToggle').addEventListener('change',()=>{
  autoPlay=document.getElementById('autoToggle').checked;
  if(!autoPlay){
    // 關：停倒數、熄提示
    clearInterval(autoTimer);
    document.getElementById('autoCount').textContent='';
    playBtn.classList.remove('pulsing');
  } else if(currentGen && document.getElementById('game').style.display==='flex' &&
            !document.querySelector('.opt[data-done]')){
    // 開：而家有未答嘅題目 → 即場恢復倒數
    startAutoCount(5);
  }
});

// 揀「讀音相近」嘅字做干擾（答案難估）
function nearChar(w){
  const cands=pool().filter(o=>o.c!==w.c && o.all && o.all.length);
  const score=o=>{
    let s=0;
    if(o.py===w.py) s+=3; else if(o.py&&w.py&&o.py[0]===w.py[0]) s+=2;
    if(o.zy===w.zy) s+=3; else if(o.zy&&w.zy&&o.zy[0]===w.zy[0]) s+=2;
    if(o.jp===w.jp) s+=3; else if(o.jp&&w.jp&&o.jp.slice(0,2).replace(/\d/g,'')===w.jp.slice(0,2).replace(/\d/g,'')) s+=2;
    return s;
  };
  return cands.sort((a,b)=>score(b)-score(a));
}
function pickTarget(){
  // 漸進: 按題目號碼由簡單(lv小)到複雜(lv大)
  // 第1-2題 lv<=1, 3-5 lv<=2, 6-8 lv<=3, 9-10 全池(level內)
  const q = questionIdx;
  // level 選擇: 1=只lv1, 2=lv<=2, 3=lv<=3, 0=全部
  let segMax;
  if(q<=1) segMax=Math.min(maxlvFor(level), 1);
  else if(q<=4) segMax=Math.min(maxlvFor(level), 2);
  else if(q<=7) segMax=Math.min(maxlvFor(level), 3);
  else segMax=maxlvFor(level);
  const cands=shuffle(pool().filter(w=>
    !usedChars.has(w.c) && w.all && w.all.length && w.lv<=segMax
  ));
  let t=cands[0];
  if(!t){
    // 呢段用晒 → 放寬到全 level 池
    const rest=shuffle(pool().filter(w=>!usedChars.has(w.c) && w.all && w.all.length));
    if(rest.length===0){ usedChars.clear(); return pickTarget(); }
    t=rest[0];
  }
  usedChars.add(t.c);
  const ws=t.all.filter(x=>x.includes(t.c));
  t.word = ws[Math.floor(Math.random()*ws.length)] || t.all[0];
  return t;
}
function maxlvFor(level){ return level===0?4:level; }

// ---- 模式1: 聽詞語選詞語（四揀一） ----
function qWordWord(){
  const t=pickTarget();
  let opts=[t.word];
  // 干擾：讀音相近字嘅詞
  for(const s of nearChar(t)){
    if(opts.length>=4) break;
    const w=randWord(s);
    if(w && !opts.includes(w)) opts.push(w);
  }
  // 補夠 4 個
  for(const w of shuffle(pool())){
    if(opts.length>=4) break;
    const rw=randWord(w);
    if(rw && !opts.includes(rw)) opts.push(rw);
  }
  opts=shuffle(opts.slice(0,4));
  return {
    qtype:'🎧 聽一聽，邊個詞語啱？',
    audio:'『'+t.word+'』',
    display:'👇 揀出你聽到嘅詞語',
    options:opts, answer:t.word
  };
}

// ---- 模式2: 聽句子選缺字（四揀一） ----
const SENT_TEMPLATES=[
  (w)=>'我哋今日學到「'+w+'」呢個詞語。',
  (w)=>'你識唔識讀「'+w+'」？',
  (w)=>'老師教我寫「'+w+'」。',
  (w)=>'呢個字係「'+w+'」。',
  (w)=>'你知唔知道「'+w+'」？'
];
function qSentence(){
  const t=pickTarget();
  const word=t.word;
  // 遮 word 嘅第二個字（或只得一個字就遮佢），answer = 遮嘅字
  const blankIdx = word.length>=2 ? 1 : 0;
  const missing = word[blankIdx];
  const full = word.length>=2 ? word.slice(0,blankIdx)+'＿'+word.slice(blankIdx+1) : '＿';
  const say = word.length>=2 ? word.slice(0,blankIdx)+missing+word.slice(blankIdx+1) : missing;
  const tpl = SENT_TEMPLATES[Math.floor(Math.random()*SENT_TEMPLATES.length)];
  const dialog = tpl(full);        // 顯示:「我哋今日學到『中＿』呢個詞語。」
  const dialogSay = tpl(say);      // 讀:「…學到『中國』…」
  // 干擾字（讀音相近，去 missing）
  let sim=listSimChars(t).filter(x=>x!==missing).slice(0,3);
  const opts=shuffle([missing, ...sim]);
  // 若唔夠 4 個選項（池細時），補隨機字
  while(opts.length<4){
    const r=shuffle(pool().filter(w=>!opts.includes(w.c) && w.c!==missing))[0];
    if(!r) break;
    opts.push(r.c);
  }
  return {
    qtype:'🎧 聽句子，揀返欠咗嘅字',
    audio: dialogSay,
    display: dialog,
    options:opts, answer:missing
  };
}
function listSimChars(w){
  const r=nearChar(w).map(o=>o.c).filter(x=>x!==w.c);
  return r.slice(0,3);
}

// ---- 模式3: 聽單字選詞語（四揀一） ----
function qCharWord(){
  const t=pickTarget();
  const target=t.c;
  const answer=t.word;
  const opts=[answer];
  const seen=new Set([answer]);

  // 優先揀長度相近、但唔包含目標字嘅詞做干擾
  const candidates=shuffle(pool().filter(w=>
    w.word!==answer && !w.word.includes(target) &&
    Math.abs(w.word.length-answer.length)<=1
  ));
  for(const w of candidates){
    if(opts.length>=4) break;
    const word=randWord(w);
    if(word && !seen.has(word)){ seen.add(word); opts.push(word); }
  }
  // 字庫較細時補足 4 個不同詞語
  for(const w of shuffle(pool())){
    if(opts.length>=4) break;
    const word=randWord(w);
    if(word && !word.includes(target) && !seen.has(word)){
      seen.add(word); opts.push(word);
    }
  }

  return {
    qtype:'🎧 聽單字，揀出包含呢個字嘅詞語',
    audio:target,
    display:'👇 邊個詞語入面有你聽到嘅字？',
    options:shuffle(opts.slice(0,4)),
    answer
  };
}

function gen(){
  if(mode==='wordword') return qWordWord();
  if(mode==='sentence') return qSentence();
  return qCharWord();
}

function renderDisplay(g){
  document.getElementById('qtype').textContent=g.qtype;
  // 高亮＿空格
  document.getElementById('big').innerHTML = g.display.replace(/＿/g,'<span class="b">＿</span>');
  document.getElementById('hint').textContent='';
  const box=document.getElementById('options'); box.innerHTML='';
  g.options.forEach(o=>{
    const b=document.createElement('button'); b.className='opt'; b.textContent=o;
    b.onclick=()=>answerClick(b,o,g.answer);
    box.appendChild(b);
  });
}

// 撳大格仔重播
document.getElementById('big').addEventListener('click', ()=>playCurrent());

function playCurrent(){
  if(currentGen && currentGen.audio) tts(currentGen.audio);
}

function makeQ(){
  currentGen=gen();
  renderDisplay(currentGen);
  // 進度
  document.getElementById('qCounter').textContent=(correct+wrong+1)+'/10';
  document.getElementById('progressFill').style.width=((correct+wrong)/10*100)+'%';
  // 每題：自動播放開着先會倒數自動播（toggle 關咗就只可以手動撳 ▶）
  clearInterval(autoTimer);
  if(autoPlay){
    startAutoCount(5);
  } else {
    document.getElementById('autoCount').textContent='';
    playBtn.classList.remove('pulsing');
  }
  // 立即播一次
  playCurrent();
  if(autoPlay) playBtn.classList.add('pulsing');
}
function startAutoCount(n){
  let left=n;
  document.getElementById('autoCount').textContent='⏱ 下一次自動播放 '+left+'s';
  playBtn.classList.add('pulsing');
  autoTimer=setInterval(()=>{
    left--;
    if(left<=0){ clearInterval(autoTimer); document.getElementById('autoCount').textContent=''; playCurrent(); }
    else document.getElementById('autoCount').textContent='⏱ 下一次自動播放 '+left+'s';
  },1000);
}

function answerClick(el,val,ans){
  if(el.dataset.done) return;
  el.dataset.done='1';
  clearInterval(autoTimer);
  playBtn.classList.remove('pulsing');
  document.getElementById('autoCount').textContent='';
  const isC=val===ans;
  if(isC){correct++;el.classList.add('correct');
    // 喺 button 顯示 ✅ 標記
    el.insertAdjacentHTML('beforeend',' <span class="mark mark-ok">✅</span>');
    // pop animation
    const big=document.getElementById('big'); big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
  }
  else{wrong++;el.classList.add('wrong');
    // 喺 button 顯示 ❎ 標記
    el.insertAdjacentHTML('beforeend',' <span class="mark mark-no">❎</span>');
    const cs=[...el.parentNode.children].filter(b=>b.textContent===ans);
    if(cs[0]) cs[0].classList.add('correct');
    if(cs[0] && !cs[0].querySelector('.mark-ok')) cs[0].insertAdjacentHTML('beforeend',' <span class="mark mark-ok">✅</span>');
    // 答錯：自動讀一次正確答案加強學習（Web Speech 唔支援就靜默跳過）
    setTimeout(()=>{ try{ tts(ans); }catch(e){} }, 500);
  }
  updateStats();
  // 防重複點擊：停用其他 options
  el.parentNode.querySelectorAll('.opt').forEach(b=>{ if(b!==el && !b.classList.contains('correct')) b.disabled=true; });
  setTimeout(nextQ, 1200);
}

function nextQ(){ questionIdx++; if(correct+wrong>=10){ finish(); } else { makeQ(); } }
function updateStats(){
  document.getElementById('statC').textContent='✓ '+correct;
  document.getElementById('statW').textContent='✗ '+wrong;
}
function playEncourage(pct){
  // 完成時按分數播用戶錄音
  var a=document.getElementById('encourageAudio');
  var src='assets/encourage_50.mp3';
  if(pct>=90) src='assets/encourage_100.mp3';
  else if(pct>=70) src='assets/encourage_90.mp3';
  else if(pct>=50) src='assets/encourage_70.mp3';
  a.src=src;
  try{ var p=a.play(); if(p&&p.catch) p.catch(function(){}); }catch(e){}
}
function finish(){
  clearInterval(autoTimer);
  playBtn.classList.remove('pulsing');
  document.getElementById('game').style.display='none';
  const total=correct+wrong;
  const pct=total?Math.round(correct/total*100):0;
  // 播用戶錄音鼓勵
  playEncourage(pct);
  const star=starFor(pct);
  lastResult={correct, total, pct, star, level, mode};   // 分享成績卡用
  document.getElementById('stars').textContent=star;
  document.getElementById('resTitle').textContent=pct>=80?'好犀利！':'繼續努力！';
  document.getElementById('resScore').textContent=`答啱 ${correct} 題 / 共 ${total} 題（${pct}%）`;
  document.getElementById('result').style.display='flex';
}
function startGame(m,lv){
  mode=m; level=lv; correct=0; wrong=0; questionIdx=0; usedChars.clear();
  document.getElementById('modeName').textContent='· '+MODE_NAMES[m] + (level>0?'（'+lvNames[level]+'）':'（全部）');
  document.getElementById('qCounter').textContent='1/10';
  document.getElementById('progressFill').style.width='0%';
  updateStats();
  document.getElementById('start').style.display='none';
  document.getElementById('game').style.display='flex';
  document.getElementById('hudstats').style.display='';
  document.getElementById('exit').style.display='';
  makeQ();
}
function exitGame(){
  clearInterval(autoTimer);
  playBtn.classList.remove('pulsing');
  document.getElementById('modeName').textContent='';
  document.getElementById('game').style.display='none';
  document.getElementById('hudstats').style.display='none';
  document.getElementById('exit').style.display='none';
  document.getElementById('start').style.display='flex';
  document.getElementById('result').style.display='none';
}

// ---- 分享（issue #1）：結果畫面分享成績卡＋主選單分享 app ----
// 優先 navigator.share（包 Capacitor 後行原生分享 sheet）；
// 支援 file share 就分享 canvas 成績卡圖；再唔得就 clipboard copy＋toast。
const APP_URL='https://hkteddychan.github.io/chinese-char-game/';
let lastResult=null;

function starFor(pct){ return pct>=90?'⭐⭐⭐':pct>=70?'⭐⭐':pct>=50?'⭐':'😊'; }

function roundRect(x,x0,y0,w,h,r){
  x.beginPath();
  x.moveTo(x0+r,y0);
  x.arcTo(x0+w,y0,x0+w,y0+h,r);
  x.arcTo(x0+w,y0+h,x0,y0+h,r);
  x.arcTo(x0,y0+h,x0,y0,r);
  x.arcTo(x0,y0,x0+w,y0,r);
  x.closePath();
}

function drawScoreCard(r){
  // 720x960 成績卡：app 名＋年級＋答啱 X/10＋星星＋插圖＋連結
  const W=720,H=960, c=document.createElement('canvas');
  c.width=W; c.height=H;
  const x=c.getContext('2d');
  // 背景漸變
  const bg=x.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#4a9df8'); bg.addColorStop(1,'#2d7ff9');
  x.fillStyle=bg; x.fillRect(0,0,W,H);
  // 裝飾圓
  x.globalAlpha=.15; x.fillStyle='#fff';
  [[86,120,66],[636,878,88],[606,138,44],[112,846,38]].forEach(p=>{
    x.beginPath(); x.arc(p[0],p[1],p[2],0,7); x.fill();
  });
  x.globalAlpha=1;
  // 白卡
  const cx0=48, cy0=60, cw=W-96, ch=H-150;
  x.fillStyle='#fff';
  roundRect(x,cx0,cy0,cw,ch,36); x.fill();
  // 插圖：大書
  x.textAlign='center'; x.textBaseline='middle';
  x.font='120px sans-serif';
  x.fillText('📖', W/2, cy0+160);
  // app 名
  x.fillStyle='#1b6dc2';
  x.font='bold 46px -apple-system,"PingFang HK","Microsoft JhengHei",sans-serif';
  x.fillText('中文認字小遊戲', W/2, cy0+272);
  // 年級＋模式
  x.fillStyle='#6b86a8'; x.font='30px sans-serif';
  x.fillText((r.level>0?lvNames[r.level]:'全部')+' · '+(MODE_NAMES[r.mode]||''), W/2, cy0+332);
  // 答啱 X/10
  x.fillStyle='#1a3a5a'; x.font='bold 92px sans-serif';
  x.fillText('答啱 '+r.correct+'/'+r.total, W/2, cy0+460);
  // 百分比
  x.fillStyle='#28a745'; x.font='bold 42px sans-serif';
  x.fillText(r.pct+' 分', W/2, cy0+552);
  // 星星
  x.font='64px sans-serif';
  x.fillText(r.star==='😊'?'😊 加油！':r.star, W/2, cy0+646);
  // 連結（卡外底部）
  x.fillStyle='rgba(255,255,255,.92)'; x.font='26px sans-serif';
  x.fillText(APP_URL.replace('https://',''), W/2, H-46);
  return c;
}

function copyText(t){
  if(navigator.clipboard && navigator.clipboard.writeText){
    return navigator.clipboard.writeText(t).then(()=>true).catch(()=>legacyCopy(t));
  }
  return Promise.resolve(legacyCopy(t));
}
function legacyCopy(t){
  try{
    const ta=document.createElement('textarea');
    ta.value=t;
    ta.style.cssText='position:fixed;opacity:0;left:-999px;top:0';
    document.body.appendChild(ta); ta.select();
    const ok=document.execCommand('copy');
    ta.remove();
    return ok;
  }catch(e){ return false; }
}

let toastTimer=null;
function toast(msg){
  let el=document.getElementById('toast');
  if(!el){ el=document.createElement('div'); el.id='toast'; document.body.appendChild(el); }
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'), 2600);
}

async function shareScore(){
  const r=lastResult; if(!r) return;
  const text='我喺「中文認字小遊戲」答啱 '+r.correct+'/'+r.total+' 題'+(r.star==='😊'?'':r.star)+'，一齊嚟認字呀！\n'+APP_URL;
  // 1) canvas 成績卡圖＋原生分享
  try{
    const blob=await new Promise((res,rej)=>
      drawScoreCard(r).toBlob(b=>b?res(b):rej(new Error('toBlob')), 'image/png'));
    const file=new File([blob],'score-card.png',{type:'image/png'});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({files:[file], title:'中文認字小遊戲', text});
      return;
    }
  }catch(e){ if(e && e.name==='AbortError') return; }   // 用戶取消，唔好再跌落其他方式
  // 2) 純文字原生分享
  if(navigator.share){
    try{ await navigator.share({title:'中文認字小遊戲', text}); return; }
    catch(e){ if(e && e.name==='AbortError') return; }
  }
  // 3) 後備：clipboard copy＋toast
  const ok=await copyText(text);
  toast(ok?'📋 已複製成績，貼俾朋友啦！':'分享未支援，可以截圖分享');
}

async function shareApp(){
  const text='呢個「中文認字小遊戲」好好玩，聽發音揀答案，快啲一齊嚟認字！\n'+APP_URL;
  if(navigator.share){
    try{ await navigator.share({title:'中文認字小遊戲', text}); return; }
    catch(e){ if(e && e.name==='AbortError') return; }
  }
  const ok=await copyText(text);
  toast(ok?'📋 已複製連結，貼俾朋友啦！':'連結：'+APP_URL);
}

// 事件
document.getElementById('playBtn').onclick=playCurrent;
document.querySelector('.menu').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.mode) startGame(b.dataset.mode,level);
});
document.querySelectorAll('.levelsel button').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('.levelsel button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on'); level=+b.dataset.lv;
  };
});
document.getElementById('resBtns').onclick=()=>{ document.getElementById('result').style.display='none'; startGame(mode,level); };
document.getElementById('resMenu').onclick=exitGame;
document.getElementById('resShare').onclick=shareScore;
document.getElementById('shareApp').onclick=shareApp;
document.getElementById('exit').onclick=exitGame;

// ---- PWA：註冊 service worker（離線可玩；https 或 localhost 先有意義） ----
if ('serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}
