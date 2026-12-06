/* ═══════════ 年級設定 ═══════════ */
const GRADES = [
  {id:1, name:'小一', desc:'20 以內加減'},
  {id:2, name:'小二', desc:'100 加減・乘法'},
  {id:3, name:'小三', desc:'乘除・三位數'},
  {id:4, name:'小四', desc:'四則・多位數'}
];
const ROUND=10;
let selGrade=null;
let questions=[], qi=0, correct=0, totalAns=0;
let digitVals=[]; // 每步 digit 值

/* ═══════════ 進度／最佳紀錄（localStorage，refresh 唔會清零） ═══════════ */
const LS_BEST='pmp-best-v1';   // 每年級最佳 X/10＋星星＋次數
const LS_GRADE='pmp-grade';    // 記住上次揀嘅年級
function loadBest(){
  try{ return JSON.parse(localStorage.getItem(LS_BEST))||{} }catch(e){ return {} }
}
function starsFor(pct){ return pct>=.9?3:pct>=.7?2:1 }
function saveRecord(){
  // showResult() 先會行到——寫最佳紀錄＋累計次數
  try{
    const b=loadBest(), g=String(selGrade), stars=starsFor(correct/ROUND);
    const prev=b[g]||{best:0,stars:0,plays:0};
    b[g]={ best: Math.max(prev.best||0, correct),
           stars: Math.max(prev.stars||0, stars),
           plays: (prev.plays||0)+1,
           last: Date.now() };
    localStorage.setItem(LS_BEST, JSON.stringify(b));
  }catch(e){}
}
function restoreGrade(){
  try{ const g=+localStorage.getItem(LS_GRADE); if(GRADES.some(x=>x.id===g)) selGrade=g; }catch(e){}
}

/* ═══════════ 題目生成 ═══════════ */
function ri(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function genCore(grade){
  let a,b,op;
  if(grade===1){a=ri(1,18);b=ri(1,20-a);op=Math.random()<.5?'+':'-';if(op==='-'&&a<b)[a,b]=[b,a];}
  else if(grade===2){const m=Math.random();if(m<.45){a=ri(1,9);b=ri(1,9);op='×';}else if(m<.75){a=ri(0,89);b=ri(1,99-a);op='+';}else{a=ri(11,99);b=ri(1,a-1);op='-';}}
  else if(grade===3){const m=Math.random();if(m<.35){a=ri(2,9);b=ri(2,9);op='×';}else if(m<.6){a=ri(100,899);b=ri(1,99);op='+';}else if(m<.8){a=ri(100,999);b=ri(1,a-1);op='-';}else{a=ri(12,99);b=ri(2,9);op='×';}}
  else{const m=Math.random();if(m<.25){a=ri(12,99);b=ri(2,12);op='×';}else if(m<.5){a=ri(100,8999);b=ri(11,999);op='+';}else if(m<.75){a=ri(1000,9999);b=ri(11,999);op='-';}else{b=ri(2,12);const quotient=ri(2,99);a=b*quotient;op='÷';}}
  let ans = op==='+'?a+b : op==='-'?a-b : op==='×'?a*b : a/b;
  return {a,b,op,ans};
}
const CHARACTERS=['蒨妤','幸妤','高樂','爸爸','媽媽','子晴','姑媽'];
const WORD_POOL={
  '+':['{name}有 {a} 個蘋果,爸爸再買 {b} 個,一共有幾多個?','雪櫃有 {a} 盒牛奶,媽媽再放入 {b} 盒,共有幾多盒?','書包有 {a} 枝鉛筆,文具盒再有 {b} 枝,一共有幾多枝?','店舖上午賣出 {a} 個麵包,下午再賣 {b} 個,一共賣出幾多個?','{name}有 {a} 個氣球,朋友送多 {b} 個,而家有幾多個?','廚房有 {a} 隻杯,再洗好 {b} 隻,一共有幾多隻?','課室有 {a} 張椅子,老師搬來 {b} 張,共有幾多張?','{name}收集了 {a} 張郵票,又找到 {b} 張,共有幾多張?','籃球場有 {a} 個籃球,再拿來 {b} 個,共有幾多個?','{name}有 {a} 件積木,哥哥再給 {b} 件,共有幾多件?','媽媽買了 {a} 條香蕉,再買 {b} 條,一共幾多條?','冰箱有 {a} 個雞蛋,爸爸放入 {b} 個,共有幾多個?','{name}有 {a} 元零用錢,媽媽再給 {b} 元,共有幾多元?','架上有 {a} 本故事書,再放上 {b} 本,共有幾多本?','花園有 {a} 朵紅花,又開了 {b} 朵,一共有幾多朵?','車站有 {a} 個乘客,再來 {b} 個,共有幾多個?','{name}有 {a} 粒彈珠,同學送多 {b} 粒,共有幾多粒?','餐桌有 {a} 隻碗,再擺好 {b} 隻,一共有幾多隻?','書店有 {a} 把雨傘,新貨再到 {b} 把,共有幾多把?','{name}砌好 {a} 塊拼圖,再砌 {b} 塊,一共幾多塊?','衣櫃有 {a} 件衫,媽媽再掛入 {b} 件,共有幾多件?','超級市場有 {a} 箱飲品,再送來 {b} 箱,共有幾多箱?','{name}有 {a} 張畫紙,老師再給 {b} 張,共有幾多張?','家中有 {a} 盞燈,爸爸再裝 {b} 盞,共有幾多盞?','魚缸有 {a} 條魚,再放入 {b} 條,共有幾多條?'],
  '-':['{name}有 {a} 個橙,食咗 {b} 個,仲剩幾多个?','書架有 {a} 本書,借出 {b} 本,仲有幾多本?','文具盒有 {a} 枝筆,用壞 {b} 枝,仲剩幾多枝?','錢包有 {a} 元,買玩具用咗 {b} 元,仲剩幾多元?','籃子有 {a} 個雞蛋,打爛 {b} 個,仲有幾多个?','{name}有 {a} 粒提子,食咗 {b} 粒,仲剩幾多粒?','課室有 {a} 張枱,搬走 {b} 張,仲有幾多張?','冰箱有 {a} 盒乳酪,食咗 {b} 盒,仲剩幾多盒?','停車場有 {a} 架單車,駛走 {b} 架,仲有幾多架?','{name}有 {a} 張卡,送咗 {b} 張俾朋友,仲有幾多張?','衣櫃有 {a} 件外套,拎走 {b} 件,仲有幾多件?','花瓶有 {a} 朵花,凋謝咗 {b} 朵,仲有幾多朵?','{name}有 {a} 個玩具車,整壞 {b} 個,仲有幾多个?','餐枱有 {a} 隻碟,收起 {b} 隻,仲有幾多隻?','書包有 {a} 本簿,交咗 {b} 本俾老師,仲有幾多本?','店舖有 {a} 支雪糕,賣出 {b} 支,仲剩幾多支?','{name}有 {a} 粒氣球,飛走 {b} 粒,仲有幾多粒?','廚房有 {a} 個杯,打爛 {b} 個,仲有幾多个?','樹上有 {a} 隻雀,飛走 {b} 隻,仲有幾多隻?','{name}有 {a} 元,捐咗 {b} 元,仲有幾多元?','電池盒有 {a} 粒電池,用咗 {b} 粒,仲剩幾多粒?','遊樂場有 {a} 個小朋友,返屋企 {b} 個,仲有幾多个?','{name}有 {a} 塊餅乾,分咗 {b} 塊,仲剩幾多塊?','魚缸有 {a} 條魚,送走 {b} 條,仲有幾多條?','貨架有 {a} 箱紙巾,賣出 {b} 箱,仲有幾多箱?'],
  '×':['{name}每盤放 {a} 個蘋果,有 {b} 盤,一共有幾多个?','每盒有 {a} 枝蠟筆,買 {b} 盒,一共幾多枝?','{name}每日讀 {a} 頁書,連續 {b} 日,一共讀幾多頁?','每行種 {a} 棵花,種 {b} 行,一共有幾多棵?','每架巴士有 {a} 個輪胎,有 {b} 架,一共有幾多個?','每張枱有 {a} 本練習簿,有 {b} 張枱,共有幾多本?','{name}每日飲 {a} 杯水,連續 {b} 日,飲咗幾多杯?','每袋有 {a} 粒糖果,有 {b} 袋,共有幾多粒?','每盒有 {a} 個雞蛋,有 {b} 盒,一共有幾多个?','每層樓有 {a} 扇窗,有 {b} 層,共有幾多扇?','{name}每次跳 {a} 格,跳 {b} 次,共跳幾多格?','每串有 {a} 粒珠,有 {b} 串,共有幾多粒?','每部電話有 {a} 個按鈕,有 {b} 部,共有幾多个?','每排有 {a} 張椅子,有 {b} 排,共有幾張?','{name}每星期儲 {a} 元,儲 {b} 星期,共有幾多元?','每盒有 {a} 塊餅乾,買 {b} 盒,共有幾多塊?','每輛車坐 {a} 個人,有 {b} 輛車,共有幾多人?','每杯放 {a} 粒冰,整 {b} 杯,共有幾粒冰?','每隻手有 {a} 隻手指,有 {b} 個人,共有幾隻?','每套校服有 {a} 件衣物,有 {b} 套,共有幾件?','{name}每局得 {a} 分,玩 {b} 局,共有幾多分?','每排有 {a} 棵樹,種 {b} 排,共有幾多棵?','每包有 {a} 張紙巾,買 {b} 包,共有幾多張?','每張卡有 {a} 個圖案,有 {b} 張卡,共有幾多个?','每隻鞋有 {a} 條鞋帶,有 {b} 隻鞋,共有幾條?'],
  '÷':['{name}有 {a} 粒糖果,平均分俾 {b} 個小朋友,每人幾多粒?','將 {a} 本書平均放入 {b} 個書架,每架幾多本?','{name}有 {a} 個橙,每袋放 {b} 個,可以裝滿幾多袋?','有 {a} 枝鉛筆,平均分入 {b} 個文具盒,每盒幾多枝?','{name}有 {a} 元,平均分 {b} 日使用,每日幾多元?','{a} 個雞蛋放入 {b} 個籃,每籃幾多个?','{a} 張貼紙平均分給 {b} 個同學,每人幾多張?','{name}將 {a} 塊餅乾放入 {b} 個袋,每袋幾多塊?','{a} 朵花平均插入 {b} 個花瓶,每瓶幾多朵?','{name}有 {a} 本簿,平均分給 {b} 位同學,每人幾多本?','{a} 個氣球平均分到 {b} 張枱,每張幾多个?','{name}把 {a} 粒珠串成 {b} 條手鏈,每條幾粒?','{a} 架單車停入 {b} 排,每排幾架?','{name}有 {a} 張畫紙,平均分入 {b} 個抽屜,每格幾張?','{a} 支雪糕平均放入 {b} 個雪櫃格,每格幾支?','{name}將 {a} 個玩具放入 {b} 個箱,每箱幾多个?','{a} 杯果汁平均倒入 {b} 個杯,每杯幾多杯?','{name}有 {a} 塊積木,分成 {b} 堆,每堆幾塊?','{a} 件衫平均掛在 {b} 條衣架,每條幾件?','{name}有 {a} 元,平均放入 {b} 個錢包,每個幾多元?','{a} 隻魚平均放入 {b} 個魚缸,每缸幾隻?','{name}有 {a} 粒電池,平均放入 {b} 個盒,每盒幾粒?','{a} 個麵包平均放入 {b} 個籃,每籃幾多个?','{name}把 {a} 張相片平均放入 {b} 本相簿,每本幾張?','{a} 枝蠟筆平均分給 {b} 個小組,每組幾枝?']
};

function makeWord(core){
  const pool=WORD_POOL[core.op]||WORD_POOL['+'];
  const tpl=pool[ri(0,pool.length-1)];
  const name=CHARACTERS[ri(0,CHARACTERS.length-1)];
  return {text:tpl.replace('{name}',name).replace('{a}',core.a).replace('{b}',core.b)};
}
function buildRound(){
  questions=[];
  for(let i=0;i<ROUND;i++){
    const core=genCore(selGrade);
    questions.push({core, word:makeWord(core)});
  }
}

/* ═══════════ 渲染 ═══════════ */
function questionDisplay(core){
  const sign=core.op==='×'?'×':core.op==='÷'?'÷':core.op;
  return `${core.a} ${sign} ${core.b} = ?`;
}
function renderQ(){
  const q=questions[qi];
  // 一題只顯示一次算式及一個答案，不再分直式／橫式重答
  document.getElementById('word-text').textContent=q.word.text;
  document.getElementById('calc-title').textContent='計算一次，填入答案';
  document.getElementById('calc-display').textContent=questionDisplay(q.core);
  // 題號/進度
  document.getElementById('q-topic').textContent=`${GRADES.find(g=>g.id===selGrade).name}・第 ${qi+1} 題`;
  document.getElementById('q-count').textContent=`題 ${qi+1}/${ROUND}`;
  document.getElementById('header-score').textContent=`完成 ${qi}/${ROUND}`;
  document.getElementById('progress-bar').style.width=`${(qi/ROUND)*100}%`;
  // 逐位 digit 輸入
  buildDigitInput();
  // 讀題
  document.getElementById('word-read-btn').classList.add('pulse');
  setTimeout(()=>speakWord(q.word.text),600);
  document.getElementById('correct-msg').textContent='';
  document.getElementById('next-btn').style.display='none';
}
function buildDigitInput(){
  const ans=questions[qi].core.ans;
  const ansStr=String(ans);
  const n=ansStr.length;
  digitVals=new Array(n).fill('');
  const row=document.getElementById('digit-row');
  row.innerHTML=ansStr.split('').map((_,i)=>`<input class="digit-box" maxlength="1" inputmode="numeric" type="tel" data-i="${i}">`).join('');
  const boxes=row.querySelectorAll('.digit-box');
  boxes.forEach((b,i)=>{
    b.addEventListener('input',()=>{
      const v=b.value.replace(/\D/g,'');
      b.value=v;
      digitVals[i]=v;
      b.classList.add('done');
      if(v!==''&&i<n-1)boxes[i+1].focus();
      if(digitVals.every(x=>x!==''))setTimeout(checkDigit,250);
    });
    b.addEventListener('keydown',e=>{
      if(e.key==='Backspace'&&b.value===''&&i>0)boxes[i-1].focus();
    });
  });
  boxes[0].focus();
}
function checkDigit(){
  if(document.getElementById('correct-msg').dataset.locked)return;
  document.getElementById('correct-msg').dataset.locked='1';
  const input=digitVals.join('');
  const answer=questions[qi].core.ans;
  const v=parseInt(input,10);
  // 標記
  const boxes=document.querySelectorAll('.digit-box');
  if(v===answer){
    boxes.forEach(b=>b.classList.add('correct'));
    correct++; showFeedback('✅');
    document.getElementById('correct-msg').innerHTML='👍 答啱!';
    document.getElementById('header-score').textContent=`答啱 ${correct}`;
    setTimeout(nextstep,1100);
  }else{
    // 顯示正確答案逐位
    const ansStr=String(answer).split('');
    boxes.forEach((b,i)=>{b.value=ansStr[i]||'';b.classList.add('wrong');b.disabled=true;});
    showFeedback('❌');
    document.getElementById('correct-msg').innerHTML=`正確答案係 <b>${answer}</b>`;
    // 答錯唔自動跳題：留時間睇清楚正確答案，撳「下一題」先繼續
    const nb=document.getElementById('next-btn');
    nb.style.display='inline-block';
    nb.focus();
  }
}
function nextstep(){
  delete document.getElementById('correct-msg').dataset.locked;
  qi++;
  if(qi>=ROUND)showResult();
  else renderQ();
}
function speakWord(text){
  if(!('speechSynthesis' in window))return;
  const u=new SpeechSynthesisUtterance(text.replace(/[?？]/g,'。'));
  u.lang='zh-HK';u.rate=.9;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
function showFeedback(e){const f=document.getElementById('feedback');f.textContent=e;f.classList.add('show');setTimeout(()=>f.classList.remove('show'),800);}
function showResult(){
  document.getElementById('scr-quiz').classList.remove('active');
  const steps=ROUND;
  const pct=correct/steps;
  saveRecord();  // 寫 localStorage：每年級最佳 X/10＋星星＋次數
  lastResult={grade:selGrade, correct, total:steps, pct, stars:pct>=.9?3:pct>=.7?2:1};  // 分享成績卡用
  document.getElementById('r-score').textContent=`${correct}/${steps}`;
  document.getElementById('r-detail').textContent=`完成 ${qi} 題，每題只答一次，共答啱 ${correct} 題`;
  document.getElementById('r-stars').textContent=pct>=.9?'⭐⭐⭐':pct>=.7?'⭐⭐':'⭐';
  document.getElementById('r-msg').textContent=
    pct>=.9?'🎉 好叻呀!數學小天才!':pct>=.7?'👍 做得好好!繼續努力!':'💪 加油!再試多一次會更好!';
  document.getElementById('scr-result').classList.add('active');
}

/* ═══════════ 事件 ═══════════ */
function renderMenu(){
  const best=loadBest();
  document.getElementById('grade-row').innerHTML=GRADES.map(g=>{
    const r=best[g.id];
    const rec=r?`<small>${r.best}/${ROUND} 題・${'⭐'.repeat(r.stars)||'—'}${r.plays?`・玩過 ${r.plays} 次`:''}</small>`:`<small>${g.desc}</small>`;
    return `<button type="button" class="grade-chip ${selGrade===g.id?'selected':''}" data-g="${g.id}">${g.name}${rec}</button>`;
  }).join('');
  document.querySelectorAll('.grade-chip').forEach(g=>g.addEventListener('click',()=>{
    selGrade=+g.dataset.g;
    try{ localStorage.setItem(LS_GRADE, String(selGrade)) }catch(e){}
    renderMenu();
  }));
  // 未揀年級：灰階可見但撳得出提示（aria-disabled 保持讀屏語意；唔用 disabled 屬性，
  // 等撳嗰下可以彈「請先揀年級」）
  document.getElementById('launch-btn').setAttribute('aria-disabled', selGrade?'false':'true');
}
document.getElementById('launch-btn').addEventListener('click',()=>{
  if(!selGrade){
    // 未揀年級：shake＋提示（唔開局）
    const b=document.getElementById('launch-btn'), h=document.getElementById('launch-hint');
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    h.classList.add('show');
    clearTimeout(h._t); h._t=setTimeout(()=>h.classList.remove('show'), 2200);
    return;
  }
  qi=0;correct=0;totalAns=0;buildRound();renderQ();go('scr-quiz');
});
document.getElementById('next-btn').addEventListener('click',()=>nextstep());
document.getElementById('word-read-btn').addEventListener('click',()=>{const q=questions[qi];if(q)speakWord(q.word.text);});
document.getElementById('r-again').addEventListener('click',()=>{qi=0;correct=0;totalAns=0;buildRound();renderQ();go('scr-quiz');});
document.getElementById('r-menu').addEventListener('click',()=>{go('scr-menu');renderMenu();});
/* ═══════════ 分享（issue #1）：結果畫面分享成績卡＋主選單分享 app ═══════════ */
// 優先 navigator.share（包 Capacitor 後行原生分享 sheet）；支援 file share 就分享
// canvas 成績卡圖；再唔得就分享文字＋連結；連 Web Share 都冇就 clipboard copy＋toast。
const APP_URL='https://hkteddychan.github.io/primary-math-practice/';
let lastResult=null;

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
  // 背景漸變（綠色主題）
  const bg=x.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#43a047'); bg.addColorStop(1,'#2e7d32');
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
  // 插圖：算盤 emoji
  x.textAlign='center'; x.textBaseline='middle';
  x.font='120px sans-serif';
  x.fillText('🧮', W/2, cy0+160);
  // app 名
  x.fillStyle='#176246';
  x.font='bold 46px -apple-system,"PingFang HK","Microsoft JhengHei",sans-serif';
  x.fillText('小學生數學練習', W/2, cy0+272);
  // 年級
  const g=(GRADES.find(g=>g.id===r.grade)||{}).name||'';
  x.fillStyle='#6b86a8'; x.font='30px sans-serif';
  x.fillText(g+(g?' · ':'')+'文字題練習', W/2, cy0+332);
  // 答啱 X/10
  x.fillStyle='#1a3a2a'; x.font='bold 92px sans-serif';
  x.fillText('答啱 '+r.correct+'/'+r.total, W/2, cy0+460);
  // 百分比
  x.fillStyle='#2e7d32'; x.font='bold 42px sans-serif';
  x.fillText(Math.round(r.pct*100)+' 分', W/2, cy0+552);
  // 星星
  x.font='64px sans-serif';
  x.fillText('⭐'.repeat(r.stars||1), W/2, cy0+646);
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
  const g=(GRADES.find(g=>g.id===r.grade)||{}).name||'';
  const text='我喺「小學生數學練習」做'+g+'，答啱 '+r.correct+'/'+r.total+' 題'+'⭐'.repeat(r.stars||1)+'，一齊嚟練習呀！\n'+APP_URL;
  // 1) canvas 成績卡圖＋原生分享
  try{
    const blob=await new Promise((res,rej)=>
      drawScoreCard(r).toBlob(b=>b?res(b):rej(new Error('toBlob')), 'image/png'));
    const file=new File([blob],'score-card.png',{type:'image/png'});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({files:[file], title:'小學生數學練習', text});
      return;
    }
  }catch(e){ if(e && e.name==='AbortError') return; }   // 用戶取消，唔好再跌落其他方式
  // 2) 純文字原生分享
  if(navigator.share){
    try{ await navigator.share({title:'小學生數學練習', text}); return; }
    catch(e){ if(e && e.name==='AbortError') return; }
  }
  // 3) 後備：clipboard copy＋toast
  const ok=await copyText(text);
  toast(ok?'📋 已複製成績，貼俾朋友啦！':'分享未支援，可以截圖分享');
}

async function shareApp(){
  const text='呢個「小學生數學練習」好好玩，讀文字題計答案，快啲一齊嚟練習！\n'+APP_URL;
  if(navigator.share){
    try{ await navigator.share({title:'小學生數學練習', text}); return; }
    catch(e){ if(e && e.name==='AbortError') return; }
  }
  const ok=await copyText(text);
  toast(ok?'📋 已複製連結，貼俾朋友啦！':'連結：'+APP_URL);
}

document.getElementById('r-share').addEventListener('click',shareScore);
document.getElementById('share-app').addEventListener('click',shareApp);

function go(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');}
restoreGrade();
renderMenu();

// ---- PWA：註冊 service worker（離線可玩；https 或 localhost 先有意義） ----
if ('serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}
