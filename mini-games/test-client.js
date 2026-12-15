// 模擬瀏覽器 DOM，逐款驗證：載入唔自動開始/完局，撳開始後狀態變化
const fs=require('fs');
const GAMES=[];global.GAMES=GAMES;
for(let n=1;n<=5;n++)eval(fs.readFileSync(__dirname+'/modules/batch'+n+'.js','utf8'));
const client=fs.readFileSync(__dirname+'/client.js','utf8');
function el(){return{children:[],style:{},textContent:'',innerHTML:'',className:'',disabled:false,
 appendChild(c){this.children.push(c)},querySelector(){return el()},
 getContext(){return{fillRect(){},beginPath(){},arc(){},fill(){},fillText(){}}}}}
const realSI=setInterval,realCI=clearInterval;let timers=[];
global.setInterval=(f,t)=>{const id=realSI(f,t);timers.push(id);return id};
async function run(g){timers.forEach(realCI);timers=[];
  const els={};['title','desc','help','score','msg','over','stage','actions','restart','startpanel','startbtn','pause','lbform','lblist','lbname','lbsubmit'].forEach(id=>els[id]=el());
  global.document={getElementById:id=>els[id]||el(),createElement:()=>el(),title:'',body:el()};
  global.location={pathname:'/mini-games/play/'+g.slug};
  global.window=global;global.GAMES=GAMES;
  let keyHandler=null;global.addEventListener=(t,f)=>{if(t==='keydown')keyHandler=f};
  global.fetch=()=>Promise.resolve({json:async()=>({leaderboard:[]})});
  eval(client);
  await new Promise(r=>setTimeout(r,350)); // 等 autoTick 有機會誤行
  const s0=BotAPI.getState();
  if(BotAPI.started())throw new Error('auto-started on load');
  if(s0.over)throw new Error('over on load');
  if(els.over.style.display==='block')throw new Error('over banner on load');
  if(els.startpanel.style.display==='none')throw new Error('no start button');
  els.startbtn.onclick();
  if(!BotAPI.started())throw new Error('start button failed');
  const before=JSON.stringify(BotAPI.getState());
  await new Promise(r=>setTimeout(r,650));
  let changed=JSON.stringify(BotAPI.getState())!==before;
  if(!changed){ // 回合款：做一個合法動作
    const acts=BotAPI.listActions().filter(a=>a.id!=='restart');
    if(acts.length)BotAPI.act(acts[0].id);
    changed=JSON.stringify(BotAPI.getState())!==before;
  }
  // 鍵盤唔捲頁
  let prevented=false;keyHandler({key:'ArrowDown',preventDefault:()=>prevented=true});
  if(!prevented)throw new Error('arrow key not preventDefault');
  console.log(g.slug,'ok started-state-changed',changed,'over',BotAPI.getState().over);
  return changed;
}
(async()=>{let fail=0;
 for(const g of GAMES){try{await run(g)}catch(e){fail++;console.log('FAIL',g.slug,e.message)}}
 console.log('client test fail',fail,'/',GAMES.length);process.exit(fail?1:0)})();
