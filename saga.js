/* ===== САГА + СЕЙВ + ПРОТОКОЛ (внешний модуль) ===== */
(function(){
const KEY="matchLegendSave_v3", PROG="matchLegendSaga_v1";
let logBuf=[], deaths={}, lastPick={}, bootPending=true, protoText="";
let SAGA_ACTIVE=null, fSide="p", fDeck="p";

DEF.vasin88={id:"vasin88",name:"Васин-88",cost:3,atk:3,hp:9,read:9,tea:1,taunt:true,role:"Пацан с коробки",ab:"СТЕНА — пацан уже стоит там, куда будут бить.",fl:"«Я не бегу. Я стою.»"};
ART.vasin88={c1:"#3a2c10",c2:"#8fbc5a",skin:"#e6bb95",hair:"short",hc:"#3a2415",jersey:"#5c7a3a",motif:"motion",num:"88",acc:"#e9c46a"};

const CH={kazan88:{title:"Казань-88",sub:"Глава первая. Коробка за гаражами",rounds:9,pHp:20,eHp:30,
 pName:"☕ ВАСИН, 14",eName:"🎩 СТАРШАКИ. ЭПОХА",pFace:"vasin88",eFace:"clarkHero",
 pDeck:{vasin88:3,timur:3,tisha:3,asya:3,denis:3,daniyar:2,mishanya:2},
 eDeck:{ramos:2,ronaldo:2,messi:2,leo:2,durden:2,clark:2,mishanya:2},
 beats:{1:"Казань, восемьдесят восьмой. Коробка за гаражами пахнет мокрым бетоном и сентябрём. Старшаки пришли с другого района — они больше, быстрее, и мяч у них свой. Тебе четырнадцать. У тебя есть позиция и упрямство. Дотяни до финального свистка.",
  4:"К четвёртой минуте понятно: они сильнее. Но ты замечаешь — каждый их удар повторяется. Каждый финт имеет начало. Ты начинаешь читать. Дракон ещё спит в трещине; ты уже не спишь.",
  7:"Счёт не важен. Важно не уйти. Где-то между седьмой и восьмой минутой твоё сердце остановится на полторы минуты. Но это потом. Сейчас — играй."},
 win:"Финальный свисток. Матч доигран так, как должен был, — ты на ногах. Сердце остановилось на полторы минуты и запустилось снова: с трещиной, с Драконом, со всем, что будет потом. Казань-88 сыграна. История не разветвилась.",
 lose:"Матч оборвался раньше свистка. Ты ушёл с коробки до времени — и история разветвилась: нет трещины, нет Дракона, нет чая, нет стены. Кларк закрыл гроссбух. Переиграй главу: этот матч обязан быть доигран."}};
function markDone(id){try{const p=JSON.parse(localStorage.getItem(PROG)||"{}");p[id]=true;localStorage.setItem(PROG,JSON.stringify(p))}catch(e){}}
function isDone(id){try{return !!JSON.parse(localStorage.getItem(PROG)||"{}")[id]}catch(e){return false}}

const FEMID={asya:1};
function fem(n){const d=DEFS.find(x=>x.name===n);return !!d&&FEMID[d.id]}
function w(n,m,f){return fem(n)?f:m}
function pick(pool,cat){let i;do{i=Math.random()*pool.length|0}while(pool.length>1&&lastPick[cat]===i);lastPick[cat]=i;return pool[i]}
function strip(h){return h.replace(/<[^>]+>/g,"")}
function names(h){const m=[];const re=/<b>(.*?)<\/b>/g;let x;while((x=re.exec(h)))m.push(x[1]);return m}
function bump(k){if(S){S.agg=S.agg||{};S.agg[k]=(S.agg[k]||0)+1}}
function ev(t,i){if(!S)return;(S.proto=S.proto||[]).push({r:S.round,s:t,i:i})}
const P_PLAY=[n=>n+" "+w(n,"вышел","вышла")+" на поле — тихо, как будто всегда здесь "+w(n,"стоял","стояла")+".",
 n=>n+" "+w(n,"появился","появилась")+". Газон не шевельнулся: "+w(n,"он","она")+" просто "+w(n,"возник","возникла")+" там, где нужен.",
 n=>n+" "+w(n,"занял","заняла")+" позицию. Стена узнала "+w(n,"своего","свою")+".",
 n=>w(n,"Он","Она")+" кивнул"+w(n,"","а")+" своим на скамейке: я здесь, играйте."];
const P_ATK=[(a,d,x)=>a+" ударил "+d+" на "+x+". Удар лёг туда, куда его прочитали.",
 (a,d,x)=>a+" бил "+d+" — "+x+". Точно, без единого лишнего движения.",
 (a,d,x)=>a+" вложил "+x+" в "+d+". Воздух над коробкой дрогнул.",
 (a,d,x)=>d+" принял "+x+" от "+a+" и не согнулся. Пока."];
const P_HERO=[(n,x)=>n+" дошёл до героя: −"+x+". Прожекторы мигнули.",
 (n,x)=>n+" пробил героя на "+x+". Трибуна вдохнула и выдохнула только тогда, когда чай перестал пахнуть.",
 (n,x)=>n+" отправил "+x+" в героя. Где-то скрипнула скамейка.",
 (n,x)=>"Герой принял "+x+" от "+n+" и не ответил. Пока."];
const P_DEATH=[n=>n+" "+w(n,"покинул","покинула")+" поле. Протокол пишет «погиб»; те, кто был рядом, говорят «"+w(n,"встал","встала")+" и "+w(n,"ушёл","ушла")+" в темноту».",
 n=>n+" "+w(n,"упал","упала")+". Стена сомкнулась над "+w(n,"ним","ней")+", как вода.",
 n=>n+" больше нет. Кто-то на скамейке тихо поставил кружку.",
 n=>n+" "+w(n,"ушёл","ушла")+", не договорив фразу. Мяч остался лежать там, где всё началось."];
const P_DEATH2=[n=>"И снова "+n+". Протокол не умеет удивляться, но пытается.",n=>"Второй "+n+" за матч. Колода тасует судьбы, как хочет."];
const P_DODGE=[()=>"Мишаня нагнулся — то ли за банкой, то ли по привычке — и удар прошёл над спиной. Половина на половину.",
 ()=>"Мишаня оказался не там, куда били. Он вообще никогда не там. В этом его ремесло.",
 ()=>"Удар шёл в Мишаню и пришёл в пустоту. Мишаня извинился перед пустотой."];
const P_ONE=[n=>"Банка звякнула сухо: ваншот. "+n+" "+w(n,"ушёл","ушла")+", не поняв, что произошло.",
 n=>"Мишаня пробил один раз — как стена возвращает мяч. "+n+" больше нет.",
 n=>"Одно касание, один звук — и ваншот. "+n+" — всё."];
const P_FRZ=[n=>"Диктат Лео: "+n+" "+w(n,"замер","замерла")+" на полшага. Время — тоже защитник.",
 n=>n+" "+w(n,"замер","замерла")+". Лео не повысил голос — он никогда не повышает."];
const P_CANE=[n=>"Трость Ямаля легла поперёк линии: "+n+" "+w(n,"замер","замерла")+". Даже у хаоса есть манеры.",
 n=>"Прощальный стук трости — и "+n+" "+w(n,"замер","замерла")+" на месте."];
const P_DUR=[n=>"Дёрден ушёл, как жил — громко: семь урона по "+n+". Первое правило: не заводить.",
 n=>"Взрыв Дёрдена утащил за собой "+n+". Мыло пахло победой.",
 n=>"Дёрден хлопнул дверью эпохи: семь урона, "+n+" — следом."];
const P_FAT=[()=>"Колода высохла. Усталость взяла своё: герой тает изнутри.",()=>"Карт больше нет. Эпоха дышит на остатках."];
const P_BRIDGE=[r=>"Раунд "+r+". Чай ещё горячий, терпение — нет.",r=>"Раунд "+r+". Прожекторы гудят громче, будто тоже читают игру.",r=>"Раунд "+r+". Никто не сел. Никто не вышел. Матч идёт."];
const P_OPEN=["Раунд первый. Прожекторы гудели над пустой коробкой, и матч начался так, как начинаются все матчи — с тишины.",
 "Протокол открыт: Васин против Кларка. Стена и машина, которая её измеряет.",
 "Где-то за гаражами поставили самовар. Значит, матч начался и не будет отменён."];
const P_WIN=[r=>"Эпоха Кларка закончилась на раунде "+r+". Васин долил шестую кружку: матч идёт.",
 r=>"Машина перестала считать. Стена — стояла. Счёт рабочий, как говорит Лео."];
const P_LOSE=[r=>"Стена Васина пала на раунде "+r+". Но защитник не уходит, пока матч идёт.",
 r=>"Кларк закрыл гроссбух на раунде "+r+". Протокол фиксирует: реванш."];
const P_APH=["Игра важнее победы.","Стена держит.","Половина на половину.","Чай заварен — значит, живы.","Защитник не уходит, пока матч идёт.","Трещина держит."];

const _log=log; let rebuilding=false;
log=function(h,c){
 if(!rebuilding){logBuf.push({h:h,c:c||""});if(logBuf.length>80)logBuf.shift();
  const s=classify(h); if(s)ev(s.t,s.i);}
 _log(h,c);
};
function classify(h){
 const t=strip(h),N=names(h),n0=N[0]||"кто-то";
 if(/уклонился от удара/.test(t)){bump("dodge");return{t:pick(P_DODGE,"dodge")(),i:2}}
 if(/уклонился от ответа/.test(t))return null;
 if(/ВАНШОТ/.test(t)){bump("oneshot");return{t:pick(P_ONE,"one")(n0),i:2}}
 if(/замораживает/.test(t)){bump("freeze");return{t:pick(P_FRZ,"frz")(n0),i:2}}
 if(/заморожен/.test(t)){bump("freeze");return{t:pick(P_CANE,"cane")(n0),i:2}}
 if(/Дёрден: 7 урона/.test(t)){return{t:pick(P_DUR,"dur")(n0),i:2}}
 if(/погиб/.test(t)){bump("death");deaths[n0]=(deaths[n0]||0)+1;
  return{t:(deaths[n0]>1?pick(P_DEATH2,"d2"):pick(P_DEATH,"d1"))(n0),i:2}}
 if(/усталость/.test(t)){return{t:pick(P_FAT,"fat")(),i:2}}
 if(/выходит/.test(t)){return{t:pick(P_PLAY,"play")(n0),i:1}}
 if(/бьёт героя/.test(t)){const m=t.match(/(\d+)\s*HP/);bump("hero");return{t:pick(P_HERO,"hero")(n0,m?m[1]:"?"),i:2}}
 if(/⚔/.test(t))return null;
 return null;
}
const _attack=attack;
attack=async function(a,t){
 if(!S)return _attack(a,t);
 const k=S.active,o=k==="p"?"e":"p";
 const A=S[k].board.find(x=>x.uid===a),D=S[o].board.find(x=>x.uid===t);
 let info=null;
 if(A&&D){info={a:A.name,d:D.name,x:effAtk(A,k)};
  S.agg=S.agg||{}; if(info.x>(S.agg.maxHit||0)){S.agg.maxHit=info.x;S.agg.maxHitName=A.name;}}
 await _attack(a,t);
 if(info&&S[o].board.some(x=>x.uid===t))
  ev(pick(P_ATK,"atk")(info.a,info.d,info.x), info.x>=6?1:0);
};
function save(){if(!S||S.busy||S.over||S.active!=="p")return;
 try{localStorage.setItem(KEY,JSON.stringify({v:3,uid:UID,S:S,log:logBuf,ch:SAGA_ACTIVE}))}catch(e){}}
const _render=render; render=function(){_render();save();patchHeroes();};
const _finish=finish;
finish=function(wd){
 protoText=buildProtocol(wd);
 try{localStorage.removeItem(KEY)}catch(e){}
 if(SAGA_ACTIVE&&wd)markDone(SAGA_ACTIVE);
 _finish(wd);
 if(SAGA_ACTIVE){const c=CH[SAGA_ACTIVE];
  $("overTitle").textContent=wd?"ГЛАВА ПРОЙДЕНА":"ГЛАВА ПРЕРВАНА";
  $("overTitle").style.color=wd?"var(--tea-hot)":"var(--blood)";
  $("overSub").textContent=wd?c.win:c.lose;
  $("chaptersBtn").hidden=false;
 } else $("chaptersBtn").hidden=true;
 setTimeout(()=>{const b=$("protoBtn");if(b)b.hidden=false},750);
};
const _side=side;
side=function(){const s=_side();
 if(SAGA_ACTIVE){const c=CH[SAGA_ACTIVE];
  if(fSide==="p"){s.hp=s.maxHp=c.pHp;fSide="e"}else{s.hp=s.maxHp=c.eHp;fSide="p"}}
 return s;};
const _deck=deck;
deck=function(){
 if(!SAGA_ACTIVE)return _deck();
 const c=CH[SAGA_ACTIVE], map=(fDeck==="p")?c.pDeck:c.eDeck;
 fDeck=(fDeck==="p")?"e":"p";
 const arr=[];for(const id in map)for(let i=0;i<map[id];i++)arr.push(mk(id));
 return shuffle(arr);
};
const _startTurn=startTurn;
startTurn=async function(k){
 if(SAGA_ACTIVE&&S&&!S.over){const c=CH[SAGA_ACTIVE];
  if(k==="p"&&S.round>=c.rounds){log("🏁 Финальный свисток. Матч доигран.","big");finish(true);return}
  if(k==="p"&&c.beats[S.round]){await storyBeat(c.beats[S.round]);}
 }
 return _startTurn(k);
};
function patchHeroes(){
 if(!S)return;
 const pn=$("#heroP .nm"),en=$("#heroE .nm"),fp=$("#faceP"),fe=$("#faceE");
 if(SAGA_ACTIVE){const c=CH[SAGA_ACTIVE];
  if(pn)pn.innerHTML=c.pName+' <small>коробка</small>';
  if(en)en.innerHTML=c.eName+' <small>88</small>';
  if(fp&&!fp.dataset.ch){fp.innerHTML=portrait(c.pFace);fp.dataset.ch="1"}
  if(fe&&!fe.dataset.ch){fe.innerHTML=portrait(c.eFace);fe.dataset.ch="1"}
 }else{
  if(pn)pn.innerHTML='☕ ВАСИН <small>№5</small>';
  if(en)en.innerHTML='🎩 КЛАРК <small>эпохи</small>';
  if(fp&&fp.dataset.ch){fp.innerHTML=portrait("vasinHero");delete fp.dataset.ch}
  if(fe&&fe.dataset.ch){fe.innerHTML=portrait("clarkHero");delete fe.dataset.ch}
 }
}
function buildProtocol(win){
 const P=[];P.push(pick(P_OPEN,"open"));
 const all=S.proto||[];
 const must=all.filter(e=>e.i>=2);
 let nice=all.filter(e=>e.i===1);
 if(nice.length>8){const st=nice.length/8,t2=[];for(let i=0;i<8;i++)t2.push(nice[Math.floor(i*st)]);nice=t2}
 const keep=new Set(must.concat(nice));
 let lastR=1;
 all.forEach(e=>{if(!keep.has(e))return;
  if(e.r!==lastR){P.push(pick(P_BRIDGE,"br")(e.r));lastR=e.r}
  P.push(e.s)});
 const g=S.agg||{};
 if(g.dodge)P.push("Мишаня уклонялся "+g.dodge+" раз — половина на половину, как всегда.");
 if(g.oneshot)P.push("Ваншотов: "+g.oneshot+". Банка не отчитывается о боезапасе.");
 if(g.freeze)P.push("Заморозок: "+g.freeze+". Время в этом матче играло за наших.");
 if(g.maxHit)P.push("Самый сильный удар матча — "+g.maxHitName+", "+g.maxHit+".");
 if(SAGA_ACTIVE){const c=CH[SAGA_ACTIVE];P.push(win?c.win:c.lose);}
 else P.push((win?pick(P_WIN,"win"):pick(P_LOSE,"lose"))(S.round));
 P.push(pick(P_APH,"aph"));
 return P.join("\n\n");
}
function storyBeat(txt){return new Promise(res=>{
 const b=$("#beat");$("#beatBody").innerHTML="<p>"+txt+"</p>";b.hidden=false;
 const go=()=>{b.hidden=true;$("#beatOk").removeEventListener("click",go);res()};
 $("#beatOk").addEventListener("click",go);
});}
function showMode(){const m=$("#mode"),c=$("#modeContinue");if(!m||!c)return _newGame();
 c.hidden=!localStorage.getItem(KEY);m.hidden=false}
function openSaga(){
 const list=[["kazan88",CH.kazan88.title,CH.kazan88.sub,true],
  ["vastania","Вастания","Глава вторая. Футбол запрещён",false],
  ["luzhniki","Лужники. Снег","Глава третья. Матч, который видели все",false],
  ["corridor","Больничный коридор","Глава четвёртая. Собачка",false]];
 let html="";
 for(const it of list){const id=it[0],t=it[1],s=it[2],open=it[3],done=isDone(id);
  html+='<div class="saga-ch'+(open?'':' locked')+'" data-id="'+id+'">'+
   '<div class="sc-t">'+(done?'✅ ':open?'⚽ ':'🔒 ')+t+'</div>'+
   '<div class="sc-s">'+s+'</div>'+
   (open?'<button class="btn sc-go" data-go="'+id+'">'+(done?'Переиграть':'Играть')+'</button>':'<span class="sc-soon">скоро</span>')+
   '</div>';}
 $("#sagaList").innerHTML=html;
 $("#saga").hidden=false;
}
function startChapter(id){SAGA_ACTIVE=id;fSide="p";fDeck="p";$("#saga").hidden=true;newGame()}
function resumeGame(){
 let d=null;try{const raw=localStorage.getItem(KEY);if(raw)d=JSON.parse(raw)}catch(e){}
 if(!d||d.v!==3||!d.S||d.S.over)return _newGame();
 S=d.S;UID=d.uid||1000;logBuf=d.log||[];SAGA_ACTIVE=d.ch||null;
 S.proto=S.proto||[];S.agg=S.agg||{};
 rebuilding=true;const L=$("#log");L.querySelectorAll(".le").forEach(n=>n.remove());
 logBuf.forEach(e=>_log(e.h,e.c));rebuilding=false;
 $("#spd").textContent="×"+(S.speed||1);
 const on=S.sndOn!==false;Sound.set(on);
 const sb=$("#snd");sb.textContent=on?"🔊 Звук":"🔇 Тихо";sb.classList.toggle("on",on);
 $("#diff").value=S.difficulty||"normal";
 render();_log("☕ Матч продолжен из протокола. Игра идёт.","big");banner("МАТЧ ПРОДОЛЖЕН","#f2b544");
}
const _newGame=newGame;
newGame=function(){
 if(bootPending){bootPending=false;showMode();return}
 logBuf=[];deaths={};lastPick={};try{localStorage.removeItem(KEY)}catch(e){}
 const r=_newGame();S.proto=[];S.agg={};return r;
};

const st=document.createElement("style");
st.textContent="#mode,#saga,#beat{position:fixed;inset:0;z-index:98;display:flex;align-items:center;justify-content:center;background:rgba(2,9,6,.88);backdrop-filter:blur(7px)}"+
"#modeCard,#sagaCard,#beatCard{width:min(560px,94vw);max-height:86dvh;border-radius:20px;background:linear-gradient(170deg,var(--pitch-700),var(--pitch-950));border:1px solid var(--line);box-shadow:0 24px 90px rgba(0,0,0,.85);overflow:hidden;display:flex;flex-direction:column}"+
".mc-head{padding:22px 24px 14px;text-align:center}.mc-head h2{font-size:clamp(20px,5vw,30px);font-weight:900;letter-spacing:.14em;color:var(--tea-hot)}"+
".mc-head p{margin-top:6px;font-size:12px;color:var(--ink-faint);letter-spacing:.08em}"+
".mc-body{padding:8px 24px 24px;display:flex;flex-direction:column;gap:10px}"+
".mode-btn{font:inherit;font-size:15px;font-weight:800;letter-spacing:.08em;padding:14px;border-radius:12px;cursor:pointer;color:var(--ink);background:linear-gradient(180deg,var(--pitch-600),var(--pitch-800));border:1px solid var(--line);transition:.18s}"+
".mode-btn:hover{border-color:var(--tea);transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.5)}"+
".mode-btn.primary{background:linear-gradient(180deg,var(--tea-hot),var(--tea));color:#08201a;border-color:#ffe6b0}"+
"#sagaList{padding:6px 24px 20px;display:flex;flex-direction:column;gap:10px;overflow-y:auto}"+
".saga-ch{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:rgba(10,38,24,.5);display:flex;align-items:center;gap:12px}"+
".saga-ch.locked{opacity:.45}.sc-t{font-size:14px;font-weight:800;color:var(--ink)}.sc-s{font-size:11px;color:var(--ink-faint);flex:1}.sc-go{flex-shrink:0}"+
".sc-soon{font-size:10px;color:var(--ink-faint);letter-spacing:.14em;text-transform:uppercase}"+
"#beatBody{padding:20px 26px;font-family:Georgia,serif;font-size:15px;line-height:1.75;color:#e8f0e9}#beatBody p{text-indent:1.5em;margin-bottom:10px}"+
".mc-foot{padding:0 24px 22px}";
document.head.appendChild(st);

const mode=document.createElement("div");mode.id="mode";mode.hidden=true;
mode.appendChild(el("div","mc-head",'<h2>МАТЧ ЛЕГЕНД</h2><p>Васин · Кларк · сага</p>'));
const mb=el("div","mc-body","");
mb.appendChild(btn("modeContinue","☕ Продолжить матч","mode-btn"));
mb.appendChild(btn("modeQuick","⚽ Быстрая игра","mode-btn primary"));
mb.appendChild(btn("modeSaga","📖 Сюжет (сага)","mode-btn"));
mode.appendChild(mb);document.body.appendChild(mode);

const saga=document.createElement("div");saga.id="saga";saga.hidden=true;
saga.appendChild(el("div","mc-head",'<h2>📖 САГА</h2><p>выбери главу</p>'));
const sl=document.createElement("div");sl.id="sagaList";saga.appendChild(sl);
const sf=document.createElement("div");sf.className="mc-foot";sf.appendChild(btn("sagaBack","← Назад","mode-btn"));saga.appendChild(sf);
document.body.appendChild(saga);

const beat=document.createElement("div");beat.id="beat";beat.hidden=true;
const bb=document.createElement("div");bb.id="beatBody";beat.appendChild(bb);
const bf=document.createElement("div");bf.className="mc-foot";bf.appendChild(btn("beatOk","Играть ➤","mode-btn primary"));beat.appendChild(bf);
document.body.appendChild(beat);

function el(tag,cls,html){const d=document.createElement(tag);if(cls)d.className=cls;if(html)d.innerHTML=html;return d}
function btn(id,text,cls){const b=document.createElement("button");b.id=id;b.className=cls;b.textContent=text;return b}

const cb=btn("chaptersBtn","📖 К главам","btn");cb.hidden=true;cb.style.cssText="padding:12px 20px;font-size:14px";
$("overBtns").appendChild(cb);
const pb=btn("protoBtn","📜 Протокол матча","btn");pb.hidden=true;pb.style.cssText="padding:12px 20px;font-size:14px";
$("overBtns").appendChild(pb);
 const modal=document.createElement("div");
modal.id="proto";
modal.hidden=true;
const pcard=document.createElement("div");
pcard.id="protoCard";
modal.appendChild(pcard);
const phead=document.createElement("div");
phead.id="protoHead";
phead.className="mc-head";
const pht=document.createElement("h2");
pht.textContent="📜 Протокол матча";
phead.appendChild(pht);
pcard.appendChild(phead);
const pbody=document.createElement("div");
pbody.id="protoBody";
pcard.appendChild(pbody);
const pfoot=document.createElement("div");
pfoot.style.cssText="padding:0 20px 16px;display:flex;gap:10px";
pcard.appendChild(pfoot);
const bcopy=btn("protoCopy","📋 Скопировать","btn");
bcopy.style.flex="1";
pfoot.appendChild(bcopy);
const bclose=btn("protoClose","Закрыть","btn");
bclose.style.flex="1";
pfoot.appendChild(bclose);
document.body.appendChild(modal);
const st2=document.createElement("style");
st2.textContent="#proto{position:fixed;inset:0;z-index:97;display:flex;align-items:center;justify-content:center;background:rgba(2,9,6,.85);backdrop-filter:blur(6px)}"+
"#protoCard{width:min(560px,94vw);max-height:86dvh;border-radius:18px;background:linear-gradient(170deg,var(--pitch-700),var(--pitch-900));border:1px solid var(--line);box-shadow:0 20px 80px rgba(0,0,0,.85);display:flex;flex-direction:column;overflow:hidden}"+
"#protoHead{padding:16px 20px 12px;border-bottom:1px solid var(--line-soft);color:var(--tea-hot)}"+
"#protoHead h2{font-size:18px;font-weight:900;letter-spacing:.08em}"+
"#protoBody{overflow-y:auto;padding:18px 22px;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:1.75;color:#dfe9e2}"+
"#protoBody p{margin-bottom:14px;text-indent:1.4em}"+
"#protoBody p:first-child{text-indent:0;font-weight:700;color:var(--tea-hot)}";
document.head.appendChild(st2);

function q(id){return document.getElementById(id)}
function on(id,fn){var e=q(id);if(e)e.onclick=fn;return e}
if(!q("protoClose")){
 var pcard=q("protoCard")||q("proto");
 var pf=document.createElement("div");
 pf.style.cssText="padding:0 20px 16px;display:flex;gap:10px";
 var b1=btn("protoCopy","📋 Скопировать","btn");
 var b2=btn("protoClose","Закрыть","btn");
 b1.style.flex="1";b2.style.flex="1";
 pf.appendChild(b1);pf.appendChild(b2);
 if(pcard)pcard.appendChild(pf);
}
on("modeContinue",function(){mode.hidden=true;resumeGame()});
on("modeQuick",function(){mode.hidden=true;SAGA_ACTIVE=null;_newGame()});
on("modeSaga",function(){mode.hidden=true;openSaga()});
on("sagaBack",function(){saga.hidden=true;showMode()});
var sl=q("sagaList");
if(sl)sl.addEventListener("click",function(e){var b=e.target.closest("[data-go]");if(b)startChapter(b.dataset.go)});
cb.onclick=function(){$("over").hidden=true;SAGA_ACTIVE=null;openSaga()};
pb.onclick=function(){var b=q("protoBody");if(b)b.innerHTML=protoText.split("\n\n").map(function(p){return "<p>"+p+"</p>"}).join("");modal.hidden=false};
on("protoX",function(){modal.hidden=true});
on("protoClose",function(){modal.hidden=true});
on("protoCopy",function(){
 if(navigator.clipboard)navigator.clipboard.writeText(protoText);
 var c=q("protoCopy");
 if(c){c.textContent="✅ Скопировано";setTimeout(function(){c.textContent="📋 Скопировать"},1200)}
});
modal.addEventListener("click",function(e){if(e.target===modal)modal.hidden=true});
addEventListener("keydown",function(e){if(e.key==="Escape"){if(!modal.hidden)modal.hidden=true;else if(!saga.hidden){saga.hidden=true;showMode()}}});

window.__SAGA_BOOTED=true;
newGame();
})();
