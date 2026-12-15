// Teddy 小遊戲合集 Worker：50 款單機 + Bot API
const GAMES=[];
__GAMES_JS__
const BY_SLUG={}; for(const g of GAMES) BY_SLUG[g.slug]=g;
const CLIENT_JS = __CLIENT_JS__;
function mkRng(seed){let x=seed%2147483647;if(x<=0)x+=2147483646;return()=>{x=(x*48271)%2147483647;return x/2147483647}}
function pubState(g,s){return {slug:g.slug,title:g.title,score:s.score,over:!!s.over,msg:s.msg||'',state:s,view:g.view(s),actions:g.actions(s)}}
const CSS=`*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"PingFang HK","Microsoft JhengHei",sans-serif;background:#0b1020;color:#eef2ff}
a{color:#7dd3fc}.wrap{max-width:1080px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:clamp(28px,5vw,44px);margin:8px 0}.sub{color:#a5b4d4}
input,select{padding:10px 14px;border-radius:10px;border:1px solid #334155;background:#111a30;color:#eef2ff;font:inherit}
.grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-top:20px}
.gcard{background:#141e36;border:1px solid #26355c;border-radius:16px;padding:18px;text-decoration:none;color:inherit;display:block}
.gcard:hover{border-color:#38bdf8}.gcard .ic{font-size:36px}.gcard b{display:block;font-size:18px;margin:8px 0 4px}
.gcard span{color:#a5b4d4;font-size:13px}.tag{display:inline-block;background:#1e3a5f;color:#7dd3fc;border-radius:99px;padding:2px 10px;font-size:12px;margin-top:10px}
.hud{display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin:14px 0;font-size:18px}
#stage{background:#111a30;border:1px solid #26355c;border-radius:18px;padding:20px;min-height:300px;display:flex;flex-direction:column;align-items:center;gap:14px}
.grid{display:grid;gap:4px;width:100%}
.cell{aspect-ratio:1;border:1px solid #334155;border-radius:8px;background:#1c2947;color:#eef2ff;font-size:clamp(13px,2.6vw,22px);cursor:pointer;padding:0}
.cell:disabled{cursor:default;opacity:1}
.cards{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.card{min-width:64px;min-height:88px;border-radius:12px;border:1px solid #334155;background:#1c2947;color:#eef2ff;font-size:26px;cursor:pointer;padding:8px}
.prompt{font-size:clamp(20px,4vw,32px);font-weight:700;text-align:center;white-space:pre-wrap}
.choices{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.choice,.abtn{padding:12px 20px;border-radius:12px;border:1px solid #38bdf8;background:#0c2a44;color:#e0f2fe;font:inherit;font-size:17px;cursor:pointer}
.choice:hover,.abtn:hover{background:#155e86}
#actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;justify-content:center}
.canvas{max-width:100%;height:auto;border-radius:12px}
.extra{color:#fde68a;font-size:17px;text-align:center;white-space:pre-wrap}
.barrow{display:flex;align-items:center;gap:12px;width:min(520px,100%)}
.barrow span{width:90px;text-align:right}
.bar{flex:1;height:22px;background:#1c2947;border-radius:99px;overflow:hidden}
.bar i{display:block;height:100%}
#startpanel{text-align:center;margin:18px 0}#startbtn{font-size:26px;font-weight:800;padding:18px 44px;border-radius:16px;border:0;background:#16a34a;color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(22,163,74,.45)}#startbtn:hover{background:#15803d}
#over{display:none;background:#14532d;border-radius:12px;padding:14px 20px;font-size:19px;text-align:center}
code{background:#1c2947;padding:2px 7px;border-radius:6px}pre{background:#0f172a;padding:16px;border-radius:12px;overflow:auto}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #26355c;padding:8px;text-align:left}`;
function page(title,body){return new Response(`<!DOCTYPE html><html lang="zh-HK"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body><div class="wrap">${body}</div></body></html>`,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'public, max-age=300'}})}
function json(o,st=200){return new Response(JSON.stringify(o),{status:st,headers:{'content-type':'application/json','access-control-allow-origin':'*'}})}
function hubPage(){
  const cats=[...new Set(GAMES.map(g=>g.cat))];
  const cards=GAMES.map(g=>`<a class="gcard" href="play/${g.slug}" data-t="${g.title} ${g.cat} ${g.desc}"><div class="ic">${g.icon}</div><b>${g.title}</b><span>${g.desc}</span><br><span class="tag">${g.cat}</span> <span class="top" data-slug="${g.slug}"></span></a>`).join('');
  return page('Teddy 小遊戲合集｜50 款',`<p><a href="https://game.spot.hk/">← game.spot.hk</a></p><h1>🎮 Teddy 小遊戲合集</h1>
  <p class="sub">50 款不同玩法，單機即開即玩，全部支援 Bot API（<a href="docs">API 文件</a>）。</p>
  <p><input id="q" placeholder="搜尋遊戲…" size="26"> <select id="cat"><option value="">全部類別</option>${cats.map(c=>`<option>${c}</option>`).join('')}</select></p>
  <div class="grid2" id="list">${cards}</div>
  <script>const q=document.getElementById('q'),cat=document.getElementById('cat');
  function f(){document.querySelectorAll('.gcard').forEach(el=>{el.style.display=(el.dataset.t.includes(q.value)&&(!cat.value||el.dataset.t.includes(cat.value)))?'':'none'})}
  q.oninput=f;cat.onchange=f;
  fetch('api/leaderboards').then(r=>r.json()).then(d=>{document.querySelectorAll('.top').forEach(el=>{const t=d.tops[el.dataset.slug];el.textContent=t?'🏆 '+t.name+' '+t.score+' 分':'🏆 天梯未有人上榜'})}).catch(()=>{});
  </script>`);
}
function playPage(g){
  return page(g.title+'｜Teddy 小遊戲合集',`<p><a href="../">← 全部 50 款</a> · <a href="../docs">Bot API 文件</a></p>
  <h1 id="title"></h1><p class="sub" id="desc"></p><p class="sub" id="help"></p>
  <div class="hud"><span>分數 <b id="score">0</b></span><span id="msg"></span><button class="abtn" id="pause" disabled>暫停</button><button class="abtn" id="restart">重玩</button></div>
  <div id="startpanel"><button id="startbtn">▶ 開始遊戲</button><p class="sub">睇清上面說明同操作，準備好先撳開始。鍵盤：方向鍵／WASD／空白鍵，P 暫停。</p></div>
  <div id="over">🏁 遊戲完成！撳「重玩」再嚟。</div>
  <div id="stage"></div><div id="actions"></div>
  <div id="lb" style="margin-top:28px"><h2>🏆 ${g.title} 天梯</h2>
  <div id="lbform" style="display:none;margin:12px 0"><input id="lbname" placeholder="輸入名字上天梯" maxlength="24"> <button class="abtn" id="lbsubmit">提交分數</button></div>
  <div id="lblist">載入中…</div></div>
  <script>const GAMES=[];__GAMES_JS_INLINE__</script>
  <script>${CLIENT_JS}</script>`);
}
function docsPage(origin){
  const rows=GAMES.map(g=>{const s=g.init(mkRng(42));return `<tr><td>${g.icon} <a href="play/${g.slug}">${g.title}</a></td><td><code>${g.slug}</code></td><td>${g.cat}</td><td>${g.actions(s).map(a=>a.id).join(', ')}</td></tr>`}).join('');
  return page('Bot API 文件｜Teddy 小遊戲合集',`<p><a href="./">← 合集</a></p><h1>🤖 Bot API 文件</h1>
  <p>每款遊戲 bot 都玩到。HTTP session API：</p>
  <pre>POST ${origin}/api/:slug/session        {"seed":123}（seed 可選）
→ {"sessionId":"...","score":0,"over":false,"state":{...},"view":{...},"actions":[{"id":"up","label":"上"}]}

GET  ${origin}/api/session/:sessionId/state
POST ${origin}/api/session/:sessionId/action   {"action":"up"}
POST ${origin}/api/:slug/session/:sessionId/action  （同上，帶 slug 版）
GET  ${origin}/api/games               50 款清單
GET  ${origin}/api/docs                本文件 JSON 版</pre>
  <p>實時類遊戲用 <code>tick</code> 動作推進時間。完局後 <code>actions</code> 會回 <code>restart</code>，act restart 開新局。</p>
  <p>瀏覽器頁面內亦有 <code>window.BotAPI</code>：<code>getState()</code>、<code>listActions()</code>、<code>act(action)</code>、<code>view()</code>。</p>
  <table><tr><th>遊戲</th><th>slug</th><th>類別</th><th>起始動作</th></tr>${rows}</table>`);
}
export class Sessions{
  constructor(state){this.state=state;this.map=new Map()}
  async fetch(req){
    const url=new URL(req.url),parts=url.pathname.split('/').filter(Boolean);
    if(parts[0]==='create'){
      const g=BY_SLUG[parts[1]];if(!g)return json({error:'unknown game'},404);
      const body=req.method==='POST'?await req.json().catch(()=>({})):{} ;
      const seed=body.seed||Math.floor(Math.random()*1e9)+1;
      const id=crypto.randomUUID();
      const rec={slug:g.slug,seed,state:g.init(mkRng(seed))};
      this.map.set(id,rec);await this.state.storage.put(id,rec);
      return json({sessionId:id,...pubState(g,rec.state)},201);
    }
    if(parts[0]==='session'){
      const id=parts[1];let rec=this.map.get(id)||await this.state.storage.get(id);
      if(!rec)return json({error:'unknown session'},404);
      const g=BY_SLUG[rec.slug];
      if(parts[2]==='action'&&req.method==='POST'){
        const body=await req.json().catch(()=>({}));
        const a=body.action;
        if(a==='restart'){rec.seed=Math.floor(Math.random()*1e9)+1;rec.state=g.init(mkRng(rec.seed))}
        else if(g.actions(rec.state).some(x=>x.id===a)||['up','down','left','right','space','fire','tick'].includes(a)){
          g.act(rec.state,a,mkRng(rec.seed+JSON.stringify(rec.state).length));
        }else return json({error:'illegal action',actions:g.actions(rec.state)},400);
        this.map.set(id,rec);await this.state.storage.put(id,rec);
      }
      return json({sessionId:id,...pubState(g,rec.state)});
    }
    if(parts[0]==='leaderboard'){
      const g=BY_SLUG[parts[1]];if(!g)return json({error:'unknown game'},404);
      const key='lb:'+g.slug;
      let list=await this.state.storage.get(key)||[];
      if(req.method==='POST'){
        const body=await req.json().catch(()=>({}));
        const name=String(body.name||'無名玩家').slice(0,24);
        let entry;
        if(body.sessionId){
          const rec=this.map.get(body.sessionId)||await this.state.storage.get(body.sessionId);
          if(!rec||rec.slug!==g.slug)return json({error:'unknown session'},404);
          if(!rec.state.over)return json({error:'game not finished'},409);
          if(rec.submitted)return json({error:'already submitted'},409);
          rec.submitted=true;this.map.set(body.sessionId,rec);await this.state.storage.put(body.sessionId,rec);
          entry={name,score:rec.state.score,source:body.source==='bot'?'bot':'human',verified:true,date:new Date().toISOString()};
        }else{
          entry={name,score:Math.max(0,Math.floor(+body.score||0)),source:body.source==='bot'?'bot':'human',verified:false,date:new Date().toISOString()};
        }
        list.push(entry);list.sort((a,b)=>b.score-a.score);list=list.slice(0,50);
        await this.state.storage.put(key,list);
        return json({slug:g.slug,rank:list.indexOf(entry)+1,leaderboard:list.slice(0,20)},201);
      }
      return json({slug:g.slug,title:g.title,metric:'分數（高分排前）',leaderboard:list.slice(0,20)});
    }
    if(parts[0]==='leaderboards'){
      const out={};
      for(const g of GAMES){const l=await this.state.storage.get('lb:'+g.slug)||[];out[g.slug]=l[0]||null}
      return json({tops:out});
    }
    return json({error:'not found'},404);
  }
}
export default{
  async fetch(req,env){
    const url=new URL(req.url);let path=url.pathname;
    // 支援 game.spot.hk/mini-games/ 前綴代理
    if(path.startsWith('/mini-games/'))path=path.slice('/mini-games'.length);
    else if(path==='/mini-games')path='/';
    if(req.method==='OPTIONS')return new Response(null,{headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST','access-control-allow-headers':'content-type'}});
    if(path==='/'||path==='/index.html')return hubPage();
    if(path==='/docs')return docsPage(url.origin+(url.pathname.startsWith('/mini-games')?'/mini-games':''));
    if(path.startsWith('/play/')){const g=BY_SLUG[path.slice(6)];return g?playPage(g):json({error:'unknown game'},404)}
    if(path==='/api/games')return json({count:GAMES.length,games:GAMES.map(g=>({slug:g.slug,title:g.title,cat:g.cat,icon:g.icon,desc:g.desc,help:g.help,play:`${url.origin}/play/${g.slug}`}))});
    if(path==='/api/docs')return json({api:{create:'POST /api/:slug/session',state:'GET /api/session/:id/state',action:'POST /api/session/:id/action {"action":"..."}',games:'GET /api/games'},games:GAMES.map(g=>({slug:g.slug,title:g.title,cat:g.cat,actions:g.actions(g.init(mkRng(42))).map(a=>a.id)}))});
    const m=path.match(/^\/api\/([a-z0-9-]+)\/session$/);
    if(m&&req.method==='POST'){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/create/'+m[1],req))}
    const m2=path.match(/^\/api\/session\/([\w-]+)\/(state|action)$/);
    if(m2){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/session/'+m2[1]+'/'+m2[2],req))}
    const m3=path.match(/^\/api\/[a-z0-9-]+\/session\/([\w-]+)\/action$/);
    if(m3&&req.method==='POST'){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/session/'+m3[1]+'/action',req))}
    const mlb=path.match(/^\/api\/([a-z0-9-]+)\/leaderboard$/);
    if(mlb){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/leaderboard/'+mlb[1],req))}
    if(path==='/api/leaderboards'){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/leaderboards',req))}
    if(path.startsWith('/mini/')){const g=BY_SLUG[path.split('/')[2]];return g?playPage(g):json({error:'unknown game'},404)}
    if(path==='/healthz')return json({ok:true,games:GAMES.length});
    if(parts[0]==='leaderboard'){
      const g=BY_SLUG[parts[1]];if(!g)return json({error:'unknown game'},404);
      const key='lb:'+g.slug;
      let list=await this.state.storage.get(key)||[];
      if(req.method==='POST'){
        const body=await req.json().catch(()=>({}));
        const name=String(body.name||'無名玩家').slice(0,24);
        let entry;
        if(body.sessionId){
          const rec=this.map.get(body.sessionId)||await this.state.storage.get(body.sessionId);
          if(!rec||rec.slug!==g.slug)return json({error:'unknown session'},404);
          if(!rec.state.over)return json({error:'game not finished'},409);
          if(rec.submitted)return json({error:'already submitted'},409);
          rec.submitted=true;this.map.set(body.sessionId,rec);await this.state.storage.put(body.sessionId,rec);
          entry={name,score:rec.state.score,source:body.source==='bot'?'bot':'human',verified:true,date:new Date().toISOString()};
        }else{
          entry={name,score:Math.max(0,Math.floor(+body.score||0)),source:body.source==='bot'?'bot':'human',verified:false,date:new Date().toISOString()};
        }
        list.push(entry);list.sort((a,b)=>b.score-a.score);list=list.slice(0,50);
        await this.state.storage.put(key,list);
        return json({slug:g.slug,rank:list.indexOf(entry)+1,leaderboard:list.slice(0,20)},201);
      }
      return json({slug:g.slug,title:g.title,metric:'分數（高分排前）',leaderboard:list.slice(0,20)});
    }
    if(parts[0]==='leaderboards'){
      const out={};
      for(const g of GAMES){const l=await this.state.storage.get('lb:'+g.slug)||[];out[g.slug]=l[0]||null}
      return json({tops:out});
    }
    return json({error:'not found'},404);
  }
};
