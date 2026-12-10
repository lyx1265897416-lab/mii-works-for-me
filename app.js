'use strict';
// Mii Works for Me · 咪替我上班（外国演员版）确认版 27 集连播。选集、自动连播、记住看到哪一集。
const EPS=[{"ep": "EP01", "zh": "晚上十一点的消息", "en": "The 11 PM Message", "dur": 78.3}, {"ep": "EP02", "zh": "咪不吃饼", "en": "Mii Won't Eat the Pie", "dur": 72.5}, {"ep": "EP03", "zh": "每一页都有爪印", "en": "Paw Prints on Every Page", "dur": 52.9}, {"ep": "EP04", "zh": "这锅咪不背", "en": "Mii Won't Take the Blame", "dur": 52.2}, {"ep": "EP05", "zh": "周末团建？咪要去晒太阳", "en": "Weekend Team Hike? Mii Has Sunbathing Plans", "dur": 35.5}, {"ep": "EP06", "zh": "三小时的会，咪一句话散会", "en": "A Three-Hour Meeting, Ended in One Line", "dur": 44.0}, {"ep": "EP07", "zh": "老板不走谁也不敢走？六点整咪下班了", "en": "Nobody Leaves Before the Boss? Mii Clocks Out at Six", "dur": 39.1}, {"ep": "EP08", "zh": "方案改到第八版，咪选了第一版", "en": "Version 8? Mii Picks Version 1", "dur": 39.5}, {"ep": "EP09", "zh": "主管当众骂人，咪盯着他看了十秒", "en": "The Boss Yells. Mii Stares for Ten Seconds.", "dur": 55.4}, {"ep": "EP10", "zh": "万圣节派对，同事指定咪扮老鼠", "en": "Halloween: They Want Mii to Be the Mouse", "dur": 49.2}, {"ep": "EP11", "zh": "万圣节：咪扮成了主管", "en": "Halloween: Mii Goes as the Boss", "dur": 60.9}, {"ep": "EP12", "zh": "午休被叫去开会：咪的午觉谁也不能动", "en": "A Meeting at Nap Time? Nobody Touches Mii's Nap", "dur": 62.4}, {"ep": "EP13", "zh": "“离了公司你什么都不是”：咪只回了一句", "en": "\"You're Nothing Without This Company\" — Mii Says One Thing", "dur": 58.9}, {"ep": "EP14", "zh": "能者多劳？咪说不在合同里", "en": "\"You're So Capable\"? Not in the Contract.", "dur": 58.8}, {"ep": "EP15", "zh": "茶水间说我坏话？咪就在纸箱里", "en": "Gossip in the Break Room? Mii Is in the Box", "dur": 52.0}, {"ep": "EP16", "zh": "新来的实习生被欺负？咪把她护在身后", "en": "The New Intern Gets Bullied. Mii Steps In.", "dur": 51.6}, {"ep": "EP17", "zh": "群里一百个“收到”，咪回了一个爪印", "en": "100 \"Got It\"s in the Group Chat. Mii Sends a Paw.", "dur": 48.7}, {"ep": "EP18", "zh": "立冬：主管不让开暖气？咪找到了全公司最暖的地方", "en": "No Heating? Mii Finds the Warmest Spot in the Office", "dur": 36.1}, {"ep": "EP19", "zh": "周末被叫回公司救火？咪接起了电话", "en": "Called In on the Weekend? Mii Picks Up", "dur": 38.7}, {"ep": "EP20", "zh": "大老板来巡视，同事想在老板面前踩我", "en": "The Big Boss Visits. Someone Tries to Throw Me Under the Bus", "dur": 33.7}, {"ep": "EP21", "zh": "双十一前夜，主管说今晚谁都别想睡", "en": "Singles' Day Eve: Nobody Sleeps Tonight", "dur": 21.2}, {"ep": "EP22", "zh": "双十一：咪带全组准时下班，业绩还是第一", "en": "Singles' Day: Mii Gets Everyone Out on Time — and Still Wins", "dur": 34.4}, {"ep": "EP23", "zh": "原来 Vivian 也在偷偷哭", "en": "Vivian Cries When No One's Looking", "dur": 32.9}, {"ep": "EP24", "zh": "主管被大老板骂了，转头想骂我们", "en": "The Boss Got Yelled At. Now He Wants to Yell at Us.", "dur": 30.2}, {"ep": "EP25", "zh": "咪在工位上睡着了，怎么都叫不醒", "en": "Mii Dozes Off at the Desk. Nothing Wakes Mii Up.", "dur": 38.3}, {"ep": "EP26", "zh": "我决定，明天自己去上班", "en": "I've Decided: Tomorrow I Go to Work Myself", "dur": 20.9}, {"ep": "EP27", "zh": "这一次，换我自己去上班", "en": "This Time, I Go to Work Myself", "dur": 22.6}];
const VER='c20261210';
const $=s=>document.getElementById(s);
const safeRead=k=>{try{return localStorage.getItem(k)}catch{return null}}, safeWrite=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// 语言：?lang=zh|en 或 #zh / #en 指定；否则跟随系统语言。片子本身是英文对白 + 中英双语字幕（画面内）。
const Q=new URLSearchParams(location.search).get('lang')||location.hash.slice(1);
// 中文模式：中英双语字幕版；EN 模式：纯英文字幕版（画面内文字也换成英文）。右上角「中 / EN」或作品集切换语言时会带着当前进度切过去。
let EN=Q==='en'?true:Q==='zh'?false:!/^zh/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'');
const T=(zh,en)=>EN?en:zh;
function applyLang(){document.body.classList.toggle('en-only',EN);document.documentElement.lang=EN?'en':'zh-CN';document.title=T('咪替我上班','Mii Works for Me');}
applyLang();
const v=$('v'), KEY='mwfm-v1';
let cur=-1, curLang=null, uiTimer=0, countTimer=0, dragging=false;
let seen=new Set(JSON.parse(safeRead(KEY+'-seen')||'[]'));
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const title=e=>T(e.zh,e.en);
const src=i=>(EN?'ep/en/':'ep/')+EPS[i].ep+'.mp4?v='+VER;
function body(cls,on){document.body.classList.toggle(cls,on);}
function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,1800);}
function showUI(ms=2600){body('ui',true);clearTimeout(uiTimer);if(!v.paused)uiTimer=setTimeout(()=>body('ui',false),ms);}
function renderList(){
  $('epList').innerHTML=EPS.map((e,i)=>`<button class="ep${i===cur?' current':''}${seen.has(e.ep)?' seen':''}" data-i="${i}"${i===cur?' aria-current="true"':''}><b>${e.ep.replace('EP','EP ')}</b><span>${esc(title(e))}</span><small>${fmt(e.dur)}</small></button>`).join('');
}
function openMenu(on){const m=$('menu');m.hidden=!on;$('menuBtn').setAttribute('aria-expanded',on);if(on){renderList();const c=m.querySelector('.current');if(c)c.scrollIntoView({block:'center'});showUI(8000);}}
function hideCards(){['startCard','epCard','endCard'].forEach(id=>$(id).hidden=true);body('start',false);body('between',false);clearInterval(countTimer);}
function play(i,{at=0}={}){
  if(i<0||i>=EPS.length)return;
  hideCards();openMenu(false);
  if(i!==cur||curLang!==EN){cur=i;curLang=EN;v.src=src(i);}
  else if(at===0)v.currentTime=0;
  if(at)v.addEventListener('loadedmetadata',()=>{v.currentTime=at;},{once:true});
  $('epName').textContent=EPS[i].ep+' · '+title(EPS[i]);
  safeWrite(KEY+'-ep',String(i));
  body('playing',true);
  const p=v.play();if(p)p.catch(()=>{body('paused',true);$('paused').hidden=false;});
  showUI();
}
function between(next){
  // 每集结束：显示下一集卡片，3 秒后自动接着播
  body('between',true);
  if(next>=EPS.length){$('endCard').hidden=false;body('playing',false);return;}
  const e=EPS[next];
  $('epDone').textContent=T(`第 ${cur+1} 集 · 看完了`,`Episode ${cur+1} · done`);
  $('epNum').textContent=e.ep.replace('EP','EPISODE ');
  $('epT').textContent=EN?e.en:e.zh;$('epTe').textContent=EN?'':e.en;$('epTe').hidden=EN;
  $('epCard').hidden=false;$('epGo').dataset.i=next;$('epGo').focus({preventScroll:true});
  let n=3;const tick=()=>{$('epCount').textContent=T(`${n} 秒后自动播放`,`Playing in ${n}s`);if(n--<=0){clearInterval(countTimer);play(next);}};tick();countTimer=setInterval(tick,1000);
}
v.addEventListener('ended',()=>{seen.add(EPS[cur].ep);safeWrite(KEY+'-seen',JSON.stringify([...seen]));between(cur+1);});
v.addEventListener('play',()=>{body('paused',false);$('paused').hidden=true;setIcon();showUI();});
v.addEventListener('pause',()=>{if(v.ended)return;body('paused',true);$('paused').hidden=false;setIcon();body('ui',true);});
v.addEventListener('waiting',()=>loading(true));
v.addEventListener('playing',()=>loading(false));
v.addEventListener('canplay',()=>loading(false));
v.addEventListener('error',()=>{loading(true,true);});
function loading(on,err){clearTimeout(loading.t);if(!on){$('loading').hidden=true;return;}
  loading.t=setTimeout(()=>{$('loading').hidden=false;$('loadingText').textContent=err?T('这一集没加载出来','This episode did not load'):T('正在加载…','Loading…');$('retry').hidden=!err;$('retry').textContent=T('重试','Retry');$('loading').querySelector('.spinner').hidden=!!err;},err?0:500);}
$('retry').onclick=()=>{const t=v.currentTime;v.src=src(cur);play(cur,{at:t});loading(false);};
function setIcon(){$('playIco').innerHTML=v.paused?'<path d="M8 5.5v13l10.5-6.5z"/>':'<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>';$('playBtn').setAttribute('aria-label',v.paused?'Play':'Pause');}
function toggle(){if(v.paused){v.play();}else v.pause();}
$('playBtn').onclick=e=>{e.stopPropagation();toggle();};
$('tap').onclick=()=>{if(!$('menu').hidden){openMenu(false);return;}if(document.body.classList.contains('ui')||v.paused)toggle();else showUI();};
v.addEventListener('timeupdate',()=>{if(dragging)return;draw(v.currentTime);});
function draw(t){const d=v.duration||EPS[cur]?.dur||1;const p=Math.min(100,t/d*100);$('fill').style.width=p+'%';$('knob').style.left=p+'%';$('time').textContent=fmt(t)+' / '+fmt(d);$('track').setAttribute('aria-valuenow',Math.round(p));}
const tr=$('track');
const seekAt=x=>{const r=tr.getBoundingClientRect();return Math.min(1,Math.max(0,(x-r.left)/r.width))*(v.duration||0);};
tr.addEventListener('pointerdown',e=>{dragging=true;tr.classList.add('drag');tr.setPointerCapture(e.pointerId);draw(seekAt(e.clientX));showUI(6000);});
tr.addEventListener('pointermove',e=>{if(dragging)draw(seekAt(e.clientX));});
tr.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;tr.classList.remove('drag');v.currentTime=seekAt(e.clientX);showUI();});
tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight')v.currentTime+=5;else if(e.key==='ArrowLeft')v.currentTime-=5;else return;e.preventDefault();showUI();});
$('menuBtn').onclick=e=>{e.stopPropagation();openMenu($('menu').hidden);};
$('epsBtn').onclick=e=>{e.stopPropagation();openMenu(true);};
$('epList').onclick=e=>{const b=e.target.closest('.ep');if(b)play(+b.dataset.i);};
$('startBtn').onclick=()=>play(0);
$('startEps').onclick=()=>openMenu(true);
$('endEps').onclick=()=>openMenu(true);
$('endRestart').onclick=()=>play(0);
$('epGo').onclick=()=>play(+$('epGo').dataset.i);
document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false);else if(e.key===' '&&document.body.classList.contains('playing')&&e.target===document.body){e.preventDefault();toggle();}});
// 继续上次看到的那一集
const last=+safeRead(KEY+'-ep');
function continueLabel(){if(last>0&&last<EPS.length){const b=$('continueBtn');b.hidden=false;b.textContent=T(`继续看第 ${last+1} 集`,`Continue · Episode ${last+1}`);b.onclick=()=>play(last);}}
continueLabel();
// 切换语言：换成另一种字幕的同一集，接着当前时间点播（暂停就保持暂停）
function setLang(en){
  en=!!en;if(en===EN)return;EN=en;applyLang();renderList();continueLabel();
  if(cur>=0){$('epName').textContent=EPS[cur].ep+' · '+title(EPS[cur]);
    if(!$('epCard').hidden){const n=+$('epGo').dataset.i;$('epT').textContent=EN?EPS[n].en:EPS[n].zh;$('epTe').textContent=EN?'':EPS[n].en;$('epTe').hidden=EN;$('epDone').textContent=T(`第 ${cur+1} 集 · 看完了`,`Episode ${cur+1} · done`);}
    if(document.body.classList.contains('playing')){const t=v.currentTime,was=!v.paused;curLang=EN;v.src=src(cur);
      v.addEventListener('loadedmetadata',()=>{v.currentTime=t;if(was){const p=v.play();if(p)p.catch(()=>{});}},{once:true});}
  }
  toast(T('已切换：中英双语字幕','Switched to English subtitles'));
}
$('langBtn').onclick=e=>{e.stopPropagation();setLang(!EN);};
// 作品集切换语言时发来 {type:'vicky-language', lang:'zh'|'en'}
addEventListener('message',e=>{const d=e.data;if(d&&d.type==='vicky-language'&&(d.lang==='en'||d.lang==='zh'))setLang(d.lang==='en');});
// 链接里带 #ep=5 / ?ep=5 直接打开某一集
const deep=+(new URLSearchParams(location.search).get('ep')||(location.hash.match(/ep=(\d+)/)||[])[1]||0);
if(deep>=1&&deep<=EPS.length)$('startBtn').onclick=()=>play(deep-1);
renderList();
