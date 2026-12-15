// 茶檔大作戰 — single / online co-op 2-4 / bot API / spectator view
const PAGE = __PAGE_HTML__;
const ING = {tea:'茶',milk:'奶',coffee:'咖啡',bun:'麵包',butter:'牛油',egg:'蛋',noodle:'麵',ham:'火腿'};
const MENU = [
  {n:'港式奶茶',e:'🧋',need:['tea','milk'],pts:100},{n:'鴛鴦',e:'☕',need:['tea','coffee'],pts:120},
  {n:'菠蘿油',e:'🍍',need:['bun','butter'],pts:100},{n:'西多士',e:'🍞',need:['bun','egg'],pts:120},
  {n:'餐蛋麵',e:'🍜',need:['noodle','egg'],pts:130},{n:'火腿通粉',e:'🍲',need:['noodle','ham'],pts:130},
  {n:'火腿蛋治',e:'🥪',need:['bun','ham'],pts:140},{n:'咖啡奶',e:'🥛',need:['coffee','milk'],pts:110}];
const STATIONS = [
  {id:'tea',x:90,y:150},{id:'milk',x:90,y:300},{id:'coffee',x:90,y:450},
  {id:'bun',x:870,y:150},{id:'butter',x:870,y:300},{id:'egg',x:870,y:450},
  {id:'noodle',x:330,y:520},{id:'ham',x:630,y:520}];
const COUNTER = {x:480,y:330,w:230,h:64}, TRASH = {x:872,y:548,r:30};
const COLORS = ['#0f766e','#e4572e','#2563eb','#9333ea'];
const SPAWN = [[380,330],[580,330],[380,450],[580,450]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rid=()=>Math.random().toString(36).slice(2,10);
// seeded RNG (mulberry32) so a fixed seed replays the same order sequence for scoring checks
function rngNext(r){r.rngState=(r.rngState+0x6D2B79F5)>>>0;let t=r.rngState;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
// three difficulty stages: warm-up -> busy -> peak (by shift, tightening spawn + patience)
function stageOf(r){return r.quick?(r.elapsed<30?1:r.elapsed<60?2:3):r.shift}
const STAGE={1:{name:'熱身',spawn:9,patience:62,complex:0.15},2:{name:'繁忙',spawn:6.5,patience:52,complex:0.45},3:{name:'高峰',spawn:4.5,patience:44,complex:0.7}};
const CORS={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization'};
const json=(o,st=200)=>new Response(JSON.stringify(o),{status:st,headers:{'content-type':'application/json;charset=utf-8',...CORS}});

function gotoStep(p){ // route goto around the counter; stop at its edge to deliver
  const g=p.goto; if(!g)return null;
  const inX=x=>Math.abs(x-COUNTER.x)<COUNTER.w/2+26, inY=y=>Math.abs(y-COUNTER.y)<COUNTER.h/2+30;
  if(inX(p.x)&&inY(p.y)&&inX(g.x)&&inY(g.y)){p.goto=null;return p}
  let target=g;
  if(inX(g.x)&&inY(g.y)){ // aim for nearest counter edge point instead of inside it
    const edges=[[COUNTER.x-COUNTER.w/2-18,COUNTER.y],[COUNTER.x+COUNTER.w/2+18,COUNTER.y],
      [COUNTER.x,COUNTER.y-COUNTER.h/2-18],[COUNTER.x,COUNTER.y+COUNTER.h/2+18]];
    edges.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)-Math.hypot(b[0]-p.x,b[1]-p.y));
    target={x:edges[0][0],y:edges[0][1]};
  }
  let crosses=false;
  for(let i=1;i<12;i++){const x=p.x+(target.x-p.x)*i/12,y=p.y+(target.y-p.y)*i/12;
    if(Math.abs(x-COUNTER.x)<COUNTER.w/2+14&&Math.abs(y-COUNTER.y)<COUNTER.h/2+14){crosses=true;break}}
  if(crosses){
    const wy=p.y<COUNTER.y?COUNTER.y-COUNTER.h/2-64:COUNTER.y+COUNTER.h/2+64;
    if(Math.abs(p.y-wy)>14)return{x:p.x,y:wy};
  }
  return target;
}
export class Room {
  constructor(ctx, env){
    this.ctx=ctx; this.env=env; this.room=null; this.lastTick=Date.now();
    ctx.blockConcurrencyWhile(async()=>{
      this.room = await ctx.storage.get('room') || null;
    });
  }
  newOrder(){
    const r=this.room, st=STAGE[stageOf(r)];
    // weighted orders: early game mostly simple items, complex share grows by stage;
    // never queue an order whose ingredients are all already outstanding in other orders
    const outstanding=new Set(r.orders.flatMap(o=>o.item.need.filter(id=>!o.got.includes(id))));
    let pool=MENU.filter(m=>m.need.some(id=>!outstanding.has(id)));
    if(!pool.length)pool=MENU;
    const simple=pool.filter(m=>m.pts<=110), complex=pool.filter(m=>m.pts>110);
    const pick=(rngNext(r)<st.complex&&complex.length)?complex:(simple.length?simple:pool);
    const item=pick[Math.floor(rngNext(r)*pick.length)];
    const patience=st.patience+rngNext(r)*12;
    r.orders.push({id:rid(),item,got:[],patience,maxPatience:patience});
  }
  init(roomId, body){
    this.room={roomId,phase:'lobby',maxPlayers:clamp(+body.maxPlayers||4,2,4),
      autoStartWhenFull:body.autoStartWhenFull!==false,quick:!!body.quick,durationSec:clamp(+body.durationSec||0,0,600)||null,submitted:false,
      score:0,done:0,lost:0,combo:0,shift:1,timeLeft:120,elapsed:0,spawnT:0,msg:'',
      orders:[],players:[],spectators:[],createdAt:Date.now(),seed:(+body.seed>>>0)||((Math.random()*4294967295)>>>0),rngState:0,lastScore:null,stars:0};
    this.room.rngState=this.room.seed;
    return this.addPlayer(body,true);
  }
  addPlayer(body,host){
    const r=this.room, type=['human','bot','spectator'].includes(body.type)?body.type:'human';
    const name=String(body.name||(type==='bot'?'Bot':type==='spectator'?'觀眾':'伙計')).slice(0,20);
    if(type==='spectator'){
      const s={id:rid(),name,type:'spectator'};
      r.spectators.push(s);
      return {playerId:s.id,token:null,type,state:this.pub()};
    }
    if(r.players.length>=r.maxPlayers) return {error:'房間已滿（上限 '+r.maxPlayers+' 人）',status:409};
    const i=r.players.length;
    const p={id:rid(),token:rid()+rid(),name,type,host:!!host,
      x:SPAWN[i][0],y:SPAWN[i][1],color:COLORS[i%4],carry:null,stand:0,face:1,bob:0,dir:{},goto:null,seq:0,connected:false,disconnectedAt:null};
    r.players.push(p);
    this.maybeAutoStart();
    return {playerId:p.id,token:p.token,type,host:p.host,state:this.pub()};
  }
  maybeAutoStart(){
    const r=this.room;
    if(r.phase==='lobby'&&r.autoStartWhenFull&&r.players.length>=r.maxPlayers) this.start();
  }
  start(){
    const r=this.room;
    if(r.phase==='playing') return;
    if(r.players.length<2){r.msg='聯機要最少 2 位玩家先開始（單機模式可 1 人＋bot）';return false}
    r.phase='playing';r.submitted=false;r.score=0;r.done=0;r.lost=0;r.combo=0;r.shift=1;r.elapsed=0;
    r.timeLeft=r.durationSec||(r.quick?90:120);r.orders=[];r.msg='開檔啦！';
    r.players.forEach((p,i)=>{p.x=SPAWN[i][0];p.y=SPAWN[i][1];p.carry=null;p.dir={};p.goto=null});
    this.newOrder();this.newOrder();this.newOrder();
    this.lastTick=Date.now();
    this.ctx.storage.setAlarm(Date.now()+100);
    return true;
  }
  auth(token){
    if(!token||!this.room) return null;
    return this.room.players.find(p=>p.token===token)||null;
  }
  pub(){
    const r=this.room; if(!r) return null;
    return {roomId:r.roomId,joinCode:r.roomId,phase:r.phase,maxPlayers:r.maxPlayers,
      autoStartWhenFull:r.autoStartWhenFull,quick:r.quick,score:r.score,done:r.done,lost:r.lost,
      combo:r.combo,shift:r.shift,stage:stageOf(r),stageName:STAGE[stageOf(r)].name,seed:r.seed,lastScore:r.lastScore,stars:r.stars,timeLeft:Math.round(r.timeLeft*10)/10,msg:r.msg,
      orders:r.orders,stations:STATIONS,counter:COUNTER,trash:TRASH,ingredients:ING,
      players:r.players.map(p=>({id:p.id,name:p.name,type:p.type,host:p.host,x:Math.round(p.x),y:Math.round(p.y),color:p.color,carry:p.carry,face:p.face,bob:Math.round(p.bob*10)/10,seq:p.seq,connected:p.connected,graceUntil:p.disconnectedAt?p.disconnectedAt+30000:null})),
      spectators:r.spectators.map(s=>({id:s.id,name:s.name,type:'spectator'}))};
  }
  async save(){ if(this.room) await this.ctx.storage.put('room',this.room); }
  broadcast(){
    const msg=JSON.stringify({type:'state',state:this.pub()});
    for(const ws of this.ctx.getWebSockets()){ try{ws.send(msg)}catch(_){} }
  }
  deliver(p){
    const r=this.room;
    const target=r.orders.filter(o=>o.item.need.includes(p.carry)&&!o.got.includes(p.carry))
      .sort((a,b)=>a.patience-b.patience)[0];
    if(!target){p.stand=-0.7;r.msg='冇單要'+ING[p.carry];return}
    target.got.push(p.carry);p.carry=null;p.stand=-0.35;
    if(target.got.length===target.item.need.length){
      r.orders=r.orders.filter(o=>o!==target);r.done++;r.combo++;
      const base=target.item.pts, tip=Math.round(60*clamp(target.patience/target.maxPatience,0,1)),
        comboBonus=Math.min(100,(r.combo-1)*15), total=base+tip+comboBonus;
      r.score+=total; r.lastScore={item:target.item.n,base,tip,combo:r.combo,comboBonus,total};
      r.msg=target.item.e+' '+target.item.n+' 完成！基礎'+base+'＋小費'+tip+(comboBonus?'＋連擊'+comboBonus:'')+'＝+'+total;
      this.newOrder();
    }
  }
  tick(dt){
    const r=this.room; if(!r||r.phase!=='playing') return;
    r.elapsed+=dt;r.timeLeft-=dt;r.spawnT-=dt;
    if(r.timeLeft<=0){
      if(r.quick||r.shift>=3){r.phase='over';r.stars=r.score>=1800?3:r.score>=1000?2:r.score>=400?1:0;r.msg='收檔！'+'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+' 總分 '+r.score+'，完成 '+r.done+' 張單';return}
      r.shift++;r.timeLeft=r.durationSec||120;r.orders=[];r.combo=0;r.players.forEach(p=>p.carry=null);
      this.newOrder();this.newOrder();this.newOrder();this.newOrder();r.msg='第 '+r.shift+' 更！';return;
    }
    const cap=Math.min(6,2+r.players.length+stageOf(r)-1);
    if(r.spawnT<=0&&r.orders.length<cap){this.newOrder();r.spawnT=STAGE[stageOf(r)].spawn}
    for(const o of [...r.orders]){o.patience-=dt;
      if(o.patience<=0){r.orders=r.orders.filter(x=>x!==o);r.lost++;r.combo=0;
        r.score=Math.max(0,r.score-60);r.msg='客人等唔切走咗，扣 60 分（最低分 0），連擊中斷';this.newOrder()}}
    for(const p of r.players){
      let dx=(p.dir.right?1:0)-(p.dir.left?1:0), dy=(p.dir.down?1:0)-(p.dir.up?1:0);
      if(p.goto&&!dx&&!dy){const gt=gotoStep(p),gx=gt.x-p.x,gy=gt.y-p.y;
        if(!p.goto||Math.hypot(p.goto.x-p.x,p.goto.y-p.y)<10)p.goto=null;else{dx=gx;dy=gy}}
      const len=Math.hypot(dx,dy);
      if(len){dx/=len;dy/=len;p.face=dx||p.face;p.bob+=dt*11;
        p.x=clamp(p.x+dx*238*dt,36,924);p.y=clamp(p.y+dy*238*dt,112,564);
        const cx=COUNTER.w/2+18,cy=COUNTER.h/2+18;
        if(Math.abs(p.x-COUNTER.x)<cx&&Math.abs(p.y-COUNTER.y)<cy){
          if(cx-Math.abs(p.x-COUNTER.x)<cy-Math.abs(p.y-COUNTER.y))p.x=COUNTER.x+(p.x<COUNTER.x?-cx:cx);
          else p.y=COUNTER.y+(p.y<COUNTER.y?-cy:cy)}
        p.stand=0;
      }else{
        p.stand+=dt;
        if(!p.carry&&p.stand>0.45){const st=STATIONS.find(s=>dist(p,s)<58);
          if(st){p.carry=st.id;p.stand=-0.25}}
        if(p.carry&&p.stand>0.3&&Math.abs(p.x-COUNTER.x)<COUNTER.w/2+26&&Math.abs(p.y-COUNTER.y)<COUNTER.h/2+30)this.deliver(p);
        if(p.carry&&p.stand>0.4&&dist(p,TRASH)<58){p.carry=null;p.stand=-0.3}
      }
    }
  }
  async alarm(){
    if(!this.room||this.room.phase!=='playing') return;
    const now=Date.now(), dt=clamp((now-this.lastTick)/1000,0,0.5);
    this.lastTick=now;
    this.tick(dt); this.broadcast();
    if(this.room.phase==='playing') await this.ctx.storage.setAlarm(now+100);
    else { this.broadcast(); await this.save(); }
  }
  async fetch(request){
    const url=new URL(request.url), path=url.pathname;
    const body=request.method==='POST'?await request.json().catch(()=>({})): {};
    if(path==='/init'){
      if(this.room) return json({error:'房間已存在'},409);
      const out=this.init(body.roomId,body); await this.save(); this.broadcast();
      return json({roomId:body.roomId,joinCode:body.roomId,...out},201);
    }
    if(!this.room) return json({error:'搵唔到房間'},404);
    if(path==='/join'){
      const out=this.addPlayer(body,false);
      if(out.error) return json({error:out.error},out.status||400);
      await this.save(); this.broadcast();
      return json({roomId:this.room.roomId,joinCode:this.room.roomId,...out});
    }
    if(path==='/state') return json({state:this.pub()});
    const token=body.token||(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
    const me=this.auth(token);
    if(path==='/start'){
      if(!me) return json({error:'token 無效（要用玩家 token，觀眾唔可以開始）'},401);
      if(this.start()===false) return json({error:this.room.msg},409);
      await this.save(); this.broadcast();
      return json({ok:true,state:this.pub()});
    }
    if(path==='/settings'){
      if(!me) return json({error:'token 無效（host 或 bot 玩家可設定）'},401);
      if(body.autoStartWhenFull!==undefined)this.room.autoStartWhenFull=!!body.autoStartWhenFull;
      if(body.maxPlayers!==undefined)
        this.room.maxPlayers=clamp(Math.max(+body.maxPlayers||this.room.maxPlayers,this.room.players.length),2,4);
      if(body.quick!==undefined)this.room.quick=!!body.quick;
      this.maybeAutoStart(); await this.save(); this.broadcast();
      return json({ok:true,state:this.pub()});
    }
    if(path==='/submit-score'){
      if(!me) return json({error:'token 無效（觀眾唔可以提交）'},401);
      if(this.room.phase!=='over') return json({error:'未完局，唔可以提交天梯'},409);
      if(this.room.submitted) return json({error:'呢局已提交天梯'},409);
      const name=String(body.name||me.name||'茶檔隊').slice(0,24);
      const entry={name,score:this.room.score,done:this.room.done,mode:'online',players:this.room.players.length,
        verified:true,source:'online',roomId:this.room.roomId,date:new Date().toISOString()};
      const lb=this.env.LEADERBOARD.get(this.env.LEADERBOARD.idFromName('global'));
      const r=await lb.fetch('https://lb/add',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(entry)});
      const d=await r.json();
      this.room.submitted=true; await this.save(); this.broadcast();
      return json({ok:true,entry,leaderboard:d.leaderboard});
    }
    if(path==='/input'){
      if(!me) return json({error:'token 無效'},401);
      if(body.seq!==undefined){if(+body.seq<=me.seq) return json({ok:true,ignored:'stale seq',state:this.pub()});me.seq=+body.seq}
      if(body.goto&&isFinite(body.goto.x)&&isFinite(body.goto.y)){
        me.goto={x:clamp(+body.goto.x,36,924),y:clamp(+body.goto.y,112,564)}; me.dir={};
      }else if(body.dir){
        me.dir={up:!!body.dir.up,down:!!body.dir.down,left:!!body.dir.left,right:!!body.dir.right};
        if(me.dir.up||me.dir.down||me.dir.left||me.dir.right)me.goto=null;
      }
      return json({ok:true,state:this.pub()});
    }
    if(path==='/ws'){
      if(request.headers.get('upgrade')!=='websocket') return json({error:'要用 WebSocket'},426);
      const pair=new WebSocketPair(), [client,server]=Object.values(pair);
      const spec=url.searchParams.get('spectator')==='1';
      let who=null;
      if(!spec){
        who=this.auth(url.searchParams.get('token'));
        if(!who) return json({error:'token 無效'},401);
      }else{
        const name=String(url.searchParams.get('name')||'觀眾').slice(0,20);
        if(!this.room.spectators.some(s=>s.name===name))
          this.room.spectators.push({id:rid(),name,type:'spectator'});
      }
      if(who){who.connected=true;who.disconnectedAt=null}
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({playerId:who?who.id:null,spectator:spec});
      server.send(JSON.stringify({type:'state',state:this.pub()}));
      this.broadcast();
      return new Response(null,{status:101,webSocket:client});
    }
    return json({error:'not found'},404);
  }
  async webSocketMessage(ws,message){
    try{
      const m=JSON.parse(message), att=ws.deserializeAttachment()||{};
      const me=this.room?this.room.players.find(p=>p.id===att.playerId):null;
      if(m.type==='ping'){ws.send(JSON.stringify({type:'pong'}));return}
      if(!me) return; // spectator: view only
      if(m.seq!==undefined){if(+m.seq<=me.seq)return;me.seq=+m.seq}
      if(m.type==='input'&&m.dir){
        me.dir={up:!!m.dir.up,down:!!m.dir.down,left:!!m.dir.left,right:!!m.dir.right};
        if(me.dir.up||me.dir.down||me.dir.left||me.dir.right)me.goto=null;
      }else if(m.type==='goto'&&isFinite(m.x)&&isFinite(m.y)){
        me.goto={x:clamp(+m.x,36,924),y:clamp(+m.y,112,564)};me.dir={};
      }else if(m.type==='start'){this.start();this.broadcast()}
      else if(m.type==='settings'){
        if(m.autoStartWhenFull!==undefined)this.room.autoStartWhenFull=!!m.autoStartWhenFull;
        if(m.maxPlayers!==undefined)this.room.maxPlayers=clamp(Math.max(+m.maxPlayers||this.room.maxPlayers,this.room.players.length),2,4);
        this.maybeAutoStart();this.broadcast();
      }
    }catch(_){}
  }
  async webSocketClose(ws){
    try{
      const att=ws.deserializeAttachment()||{};
      const me=this.room?this.room.players.find(p=>p.id===att.playerId):null;
      if(me){me.dir={};me.goto=null;me.connected=false;me.disconnectedAt=Date.now()} // seat kept 30s grace; same token reconnects
    }catch(_){}
  }
}

export class Leaderboard {
  constructor(ctx,env){this.ctx=ctx;this.env=env;this.entries=null;
    ctx.blockConcurrencyWhile(async()=>{this.entries=await ctx.storage.get('entries')||[];});}
  async fetch(request){
    const url=new URL(request.url);
    if(url.pathname==='/add'&&request.method==='POST'){
      const b=await request.json().catch(()=>({}));
      const entry={name:String(b.name||'無名伙計').slice(0,24),
        score:clamp(Math.round(+b.score||0),0,100000),done:clamp(Math.round(+b.done||0),0,999),
        mode:['online','local-solo','local-duo'].includes(b.mode)?b.mode:'local-solo',
        players:clamp(Math.round(+b.players||1),1,4),
        verified:!!b.verified,source:b.verified?'online':'local',
        date:b.date||new Date().toISOString()};
      this.entries.push(entry);
      this.entries.sort((a,b2)=>b2.score-a.score||b2.done-a.done);
      this.entries=this.entries.slice(0,100);
      await this.ctx.storage.put('entries',this.entries);
      return json({ok:true,entry,leaderboard:this.entries.slice(0,20)});
    }
    const limit=clamp(+url.searchParams.get('limit')||20,1,100);
    return json({leaderboard:this.entries.slice(0,limit)});
  }
}

const DOCS={
  game:'茶檔大作戰 Cha Chaan Teng Co-op',
  modes:{single:'單機 1 人＋bot 拍檔 / 2 人同屏（遊戲頁）',online:'聯機合作 2-4 人，人同 bot 都可參加',view:'spectator 只睇唔玩，唔佔玩家位'},
  base:'https://duo-cha-chaan-teng.teddy-spot.workers.dev',
  alsoVia:'https://game.spot.hk/duo-cha-chaan-teng/api/...（REST 同樣可用）',
  endpoints:{
    'POST /api/rooms':{body:{name:'房主名',type:'human|bot',maxPlayers:'2-4',autoStartWhenFull:true,quick:false},returns:'roomId, joinCode, playerId, token, state'},
    'POST /api/rooms/:roomId/join':{body:{name:'名',type:'human|bot|spectator'},returns:'playerId, token（spectator 無 token）, state；滿房回 409'},
    'GET /api/rooms/:roomId/state':'view 狀態，唔使 token；含 players/spectators/orders/stations/counter/trash/score/phase',
    'POST /api/rooms/:roomId/start':{body:{token:'玩家 token'},note:'任何玩家（包括 bot）可開始'},
    'POST /api/rooms/:roomId/settings':{body:{token:'玩家 token',autoStartWhenFull:true,maxPlayers:4},note:'host 或 bot 可設定齊人自動開始；開咗而且齊人會即刻開局'},
    'POST /api/rooms/:roomId/input':{body:{token:'玩家 token',goto:{x:90,y:150}},alt:{token:'玩家 token',dir:{left:true,up:false,right:false,down:false}},note:'goto 行去座標企定會自動拎材料/交貨/掉垃圾'},
    'WS /ws?room=:roomId&token=:token':'收 {"type":"state","state":{...}}；發 {"type":"input","dir":{...}} / {"type":"goto","x":90,"y":150} / {"type":"start"} / {"type":"settings","autoStartWhenFull":true}',
    'WS /ws?room=:roomId&spectator=1&name=觀眾名':'view mode，只收 state，發 input 會被忽略',
    'GET /api/leaderboard':'分數天梯（排名、名字、分數、完成訂單、模式、人數、日期、verified）',
    'POST /api/rooms/:roomId/submit-score':{body:{token:'玩家 token',name:'隊名'},note:'聯機完局後提交，server 結算分數驗證，bot 亦可；每局一次'},
    'POST /api/leaderboard':{body:{name:'名字',score:1234,done:10,mode:'local-solo|local-duo',players:2},note:'單機提交，標明 local 未驗證'}
  },
  scoring:'完成訂單＝基礎分＋剩餘時間小費（最高60）＋連擊加成（每連+15，最高100）；過期單扣60（最低分0）兼斷連擊。state.lastScore 有最近一單明細，state.stage/stageName 係難度段（熱身/繁忙/高峰），state.seed 可重播訂單序列。',
  howToPlay:'訂單喺 state.orders，每張要 2 樣材料。去 state.stations 對應材料站企定約 0.5 秒拎起，再去出餐枱 counter(480,330) 邊企定交貨。拎錯去 trash(872,548)。3 更，每更 120 秒（quick 90 秒一局）。',
  botExample:[
    'curl -X POST https://duo-cha-chaan-teng.teddy-spot.workers.dev/api/rooms/ROOMID/join -H "content-type: application/json" -d \'{"name":"mybot","type":"bot"}\'',
    'curl https://duo-cha-chaan-teng.teddy-spot.workers.dev/api/rooms/ROOMID/state',
    'curl -X POST https://duo-cha-chaan-teng.teddy-spot.workers.dev/api/rooms/ROOMID/input -H "content-type: application/json" -d \'{"token":"TOKEN","goto":{"x":90,"y":150}}\''
  ]
};

export default {
  async fetch(request, env){
    const url=new URL(request.url); let path=url.pathname;
    if(request.method==='OPTIONS') return new Response(null,{headers:CORS});
    if(path==='/'||path==='/index.html')
      return new Response(PAGE,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'public, max-age=300'}});
    if(path==='/healthz') return json({ok:true,game:'duo-cha-chaan-teng',online:true});
    if(path==='/api/docs') return json(DOCS);
    // also accept /duo-cha-chaan-teng/... prefix when proxied with full path
    if(path.startsWith('/duo-cha-chaan-teng/')) path=path.slice('/duo-cha-chaan-teng'.length);
    const roomStub=id=>env.ROOMS.get(env.ROOMS.idFromName(id.toUpperCase()));
    if(path==='/api/rooms'&&request.method==='POST'){
      const body=await request.json().catch(()=>({}));
      const roomId=Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');
      const r=await roomStub(roomId).fetch('https://room/init',{method:'POST',
        headers:{'content-type':'application/json'},body:JSON.stringify({...body,roomId})});
      const d=await r.json();
      return json({...d,apiDocs:'/api/docs',
        joinUrl:'https://game.spot.hk/duo-cha-chaan-teng/?room='+roomId,
        viewUrl:'https://game.spot.hk/duo-cha-chaan-teng/?room='+roomId+'&view=1',
        wsUrl:'wss://duo-cha-chaan-teng.teddy-spot.workers.dev/ws?room='+roomId},r.status);
    }
    let m=path.match(/^\/api\/rooms\/([A-Za-z0-9]+)\/(join|state|start|settings|input|submit-score)$/);
    if(m){
      const [,id,action]=m;
      return roomStub(id).fetch('https://room/'+action,{method:request.method,
        headers:request.headers,body:request.method==='POST'?await request.text():undefined});
    }
    if(path==='/api/leaderboard'){
      const lb=env.LEADERBOARD.get(env.LEADERBOARD.idFromName('global'));
      if(request.method==='POST'){
        const b=await request.json().catch(()=>({}));
        // local submissions only; online scores must go through room submit-score (server-verified)
        return lb.fetch('https://lb/add',{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({...b,verified:false,mode:b.mode==='local-duo'?'local-duo':'local-solo'})});
      }
      return lb.fetch('https://lb/list'+url.search);
    }
    if(path==='/ws'){
      const id=url.searchParams.get('room');
      if(!id) return json({error:'要 room 參數'},400);
      return roomStub(id).fetch('https://room/ws'+url.search,{headers:request.headers});
    }
    return json({error:'not found',docs:'/api/docs'},404);
  }
};
