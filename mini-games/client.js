// 通用渲染器 + BotAPI（瀏覽器）
(function(){
const slug=location.pathname.split('/').filter(Boolean).pop();
const game=GAMES.find(g=>g.slug===slug);
const $=id=>document.getElementById(id);
if(!game){document.body.innerHTML='<p style="padding:40px">搵唔到遊戲</p>';return}
document.title=game.title+'｜Teddy 小遊戲合集';
$('title').textContent=game.icon+' '+game.title;
$('desc').textContent=game.desc;$('help').textContent=game.help;
let seed=(Date.now()%2147483647)||1;
function rng(){seed=(seed*48271)%2147483647;return seed/2147483647}
let s=game.init(rng);
let timer=null,started=false,paused=false;
function render(){
  $('score').textContent=s.score;$('msg').textContent=!started?'撳「開始遊戲」先開始':(paused?'已暫停':(s.msg||''));
  $('over').style.display=(started&&s.over)?'block':'none';
  $('startpanel').style.display=started?'none':'block';
  $('pause').textContent=paused?'繼續':'暫停';$('pause').disabled=!started||s.over;
  $('stage').style.opacity=started?'1':'.55';$('actions').style.opacity=started?'1':'.45';
  const v=game.view(s),stage=$('stage');stage.innerHTML='';
  if(v.extra){const d=document.createElement('div');d.className='extra';d.textContent=v.extra;stage.appendChild(d)}
  if(v.type==='grid'){
    const g=document.createElement('div');g.className='grid';
    g.style.gridTemplateColumns='repeat('+v.cols+',1fr)';
    g.style.maxWidth=Math.min(560,v.cols*56)+'px';
    v.cells.forEach(c=>{const b=document.createElement('button');b.className='cell';b.textContent=c.t||'';
      if(c.bg)b.style.background=c.bg;if(c.fg)b.style.color=c.fg;
      if(c.act)b.onclick=()=>act(c.act);else b.disabled=true;g.appendChild(b)});
    stage.appendChild(g);
  }else if(v.type==='cards'){
    const g=document.createElement('div');g.className='cards';
    v.cards.forEach(c=>{const b=document.createElement('button');b.className='card';b.textContent=c.t||'';
      if(c.bg)b.style.background=c.bg;if(c.dim)b.style.opacity=.35;
      if(c.act)b.onclick=()=>act(c.act);else b.disabled=true;g.appendChild(b)});
    stage.appendChild(g);
  }else if(v.type==='choices'){
    if(v.prompt){const p=document.createElement('div');p.className='prompt';p.textContent=v.prompt;stage.appendChild(p)}
    const g=document.createElement('div');g.className='choices';
    (v.options||[]).forEach(o=>{const b=document.createElement('button');b.className='choice';b.textContent=o.label;
      b.onclick=()=>act(o.act);g.appendChild(b)});
    stage.appendChild(g);
  }else if(v.type==='entities'){
    const cv=document.createElement('canvas');cv.width=v.w||480;cv.height=v.h||320;cv.className='canvas';
    const ctx=cv.getContext('2d');ctx.fillStyle=v.bg||'#0f172a';ctx.fillRect(0,0,cv.width,cv.height);
    (v.items||[]).forEach(it=>{
      if(it.shape==='rect'){ctx.fillStyle=it.c||'#fff';const rw=it.w||20,rh=it.h||20;
        // anchor:'tl' = x/y 係左上角（breakout/pong/flappy/platformer/stack-tower）；預設中心
        if(it.anchor==='tl')ctx.fillRect(it.x,it.y,rw,rh);else ctx.fillRect(it.x-rw/2,it.y-rh/2,rw,rh)}
      else if(it.t){ctx.font=(it.r?it.r*1.6:28)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(it.t,it.x,it.y)}
      else{ctx.fillStyle=it.c||'#fff';ctx.beginPath();ctx.arc(it.x,it.y,it.r||10,0,6.29);ctx.fill()}
    });
    stage.appendChild(cv);
  }else if(v.type==='bars'){
    if(v.prompt){const p=document.createElement('div');p.className='prompt';p.textContent=v.prompt;stage.appendChild(p)}
    (v.bars||[]).forEach(b=>{const row=document.createElement('div');row.className='barrow';
      row.innerHTML='<span></span><div class="bar"><i></i></div>';
      row.querySelector('span').textContent=b.label;
      const i=row.querySelector('i');i.style.width=Math.max(0,Math.min(1,b.value))*100+'%';i.style.background=b.c||'#38bdf8';
      stage.appendChild(row)});
  }
  const ab=$('actions');ab.innerHTML='';
  game.actions(s).forEach(a=>{if(a.id==='tick'&&game.autoTick)return;
    const b=document.createElement('button');b.className='abtn';b.textContent=a.label;b.onclick=()=>act(a.id);ab.appendChild(b)});
}
function act(a){
  if(a==='restart'){seed=(Date.now()%2147483647)||1;s=game.init(rng);started=true;paused=false;render();startAuto();return s}
  if(!started||paused||s.over)return s;
  game.act(s,a,rng);render();return s;
}
function startGame(){if(started)return;started=true;paused=false;render();startAuto()}
function togglePause(){if(!started||s.over)return;paused=!paused;render();startAuto()}
function startAuto(){
  if(timer)clearInterval(timer);timer=null;
  if(started&&!paused&&game.autoTick)timer=setInterval(()=>{if(started&&!paused&&!s.over)act('tick')},game.autoTick);
}
$('restart').onclick=()=>act('restart');
$('startbtn').onclick=startGame;
$('pause').onclick=togglePause;
addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  if(!started){if(e.key==='Enter'||e.key===' '){startGame()}return}
  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();return}
  const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',' ':'space',w:'up',s:'down',a:'left',d:'right',f:'fire'};
  const a=m[e.key]||m[e.key.toLowerCase()];
  if(a&&game.actions(s).some(x=>x.id===a)){e.preventDefault();act(a)}
});
window.BotAPI={
  slug, getState:()=>JSON.parse(JSON.stringify(s)),
  listActions:()=>game.actions(s),
  act:(a)=>{if(!started)startGame();paused=false;act(a);startAuto();return window.BotAPI.getState()},
  start:()=>{startGame();return window.BotAPI.getState()},started:()=>started,
  view:()=>game.view(s)
};
render();
})();
// 天梯
(function(){
const slug2=location.pathname.split('/').filter(Boolean).pop();
const base=location.pathname.includes('/mini-games/')?'/mini-games':'';
async function loadLb(){
  try{const r=await fetch(base+'/api/'+slug2+'/leaderboard');const d=await r.json();
    const el=document.getElementById('lblist');
    el.innerHTML=d.leaderboard.length?('<table style="width:100%;border-collapse:collapse">'+d.leaderboard.map((e,i)=>'<tr><td style="padding:6px">'+(i+1)+'</td><td>'+e.name.replace(/</g,'&lt;')+'</td><td>'+e.score+' 分</td><td>'+(e.source==='bot'?'bot':'玩家')+(e.verified?' · 已驗證':'')+'</td><td>'+e.date.slice(0,10)+'</td></tr>').join('')+'</table>'):'未有人上榜，完局後輸入名字做第一個！';
  }catch(e){}
}
const iv=setInterval(()=>{const s=window.BotAPI&&BotAPI.getState();
  if(s&&s.over){document.getElementById('lbform').style.display='block'}},600);
document.getElementById('lbsubmit').onclick=async()=>{
  const name=document.getElementById('lbname').value.trim()||'無名玩家';
  const s=BotAPI.getState();
  await fetch(base+'/api/'+slug2+'/leaderboard',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,score:s.score,source:'human'})});
  document.getElementById('lbform').style.display='none';loadLb();
};
loadLb();
})();
