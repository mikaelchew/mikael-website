(()=>{
const E=(en,zh)=>({en,zh}), T=o=>o[lang], esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let capture=null,capturePromise=null,captureBusy=false,mutationTail=Promise.resolve(),submissionId=null, submitted=false, pendingPayload=null, ticketURL=null, preloadPhoto=null, ticketFile=null, ticketVersion=0, ticketCredit='';
const motionReduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const API_BASE=location.origin==='https://www.mikaelchew.com'?'https://flight-2027-mikael.mikaelchew.chatgpt.site':'';
const GENERIC_GAME_URL="https://www.mikaelchew.com/flight2027/";
let countdownTimer=0,lastScreen='',wasPlayingBeforeHidden=false;
function setCountdown(){
  clearInterval(countdownTimer);
  const update=()=>{const e=$('#countdown');if(!e)return;const ms=new Date(2027,0,1).getTime()-Date.now();if(ms<=0){e.textContent=tr('2027 has begun','2027 已啟航');clearInterval(countdownTimer);return}const sec=Math.ceil(ms/1000);e.textContent=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':')};
  update();if(new Date(2027,0,1)>new Date())countdownTimer=setInterval(update,1000);
}

let lang=(navigator.language||'').startsWith('zh')?'zh':'en', view='intro', visitor='', quizIndex=0, answers=Array(4).fill(null), ranked=[], seen=new Set, destination=null, travelDate='', dateOffset=0, dayIndex=0, wishes=[], momentRevealed=false,busy=false,sound=true,ac;
const root=document.querySelector('#app'), tr=(en,zh)=>lang==='zh'?zh:en, $=s=>document.querySelector(s);
const p=new URLSearchParams(location.search), h=new URLSearchParams(location.hash.slice(1));if(['en','zh'].includes(p.get('lang')))lang=p.get('lang');visitor=(h.get('name')||p.get('name')||'').trim().slice(0,35);
const cities=typeof DESTINATIONS==='undefined'?[]:DESTINATIONS;
const photos=typeof REAL_PHOTOS==='undefined'?{}:REAL_PHOTOS;
const name=()=>visitor||tr('My friend','親愛的朋友'), hash=s=>{let n=2166136261;for(const c of String(s)){n=Math.imul(n^c.codePointAt(0),16777619)}return n>>>0};
const cityName=d=>lang==='zh'?d.zh||d.en:d.en, country=d=>lang==='zh'?d.countryZh||d.countryEn:d.countryEn;
const Q=[
{title:E('What goes in your bag first?','出門旅行，你會先帶上什麼？'),desc:E('Pick one.','選一樣就好。'),art:'arrival',options:[
['sun','☀',E('Sunglasses','太陽眼鏡'),E('Sunshine and open skies','陽光與晴空'),'coast',['warm','beach','coastal','relax','island']],
['scarf','❄',E('A cosy scarf','溫暖的圍巾'),E('Crisp air and cool evenings','清爽空氣與涼爽夜晚'),'snow',['cool','snow','mountains','scenic','nature']],
['boots','△',E('My hiking boots','登山鞋'),E('Fresh air and a long walk','呼吸新鮮空氣，到處走走'),'forest',['mountains','adventure','nature','scenic','wildlife']],
['camera','◉',E('A camera','相機'),E('Photos worth keeping','想拍下值得留念的照片'),'modern',['city','urban','art','culture','scenic']],
['book','✎',E('A good book','一本好書'),E('A little time to myself','給自己一點時間'),'village',['slow','history','relax','learning','culture']]]},
{title:E('What view would make you jump out of bed?','早上醒來，你最想看到什麼風景？'),desc:E('Picture the perfect morning.','想像你最喜歡的早晨。'),art:'travel',options:[
['sea','≈',E('Endless sea','一望無際的大海'),E('Blue water and ocean air','碧海與海風'),'coast',['beach','coastal','island','warm','scenic']],
['peaks','△',E('Mountain peaks','壯麗山峰'),E('Big skies and open trails','遼闊天空與步道'),'snow',['mountains','nature','cool','snow','adventure']],
['skyline','▥',E('A glowing skyline','璀璨城市天際線'),E('The energy of a big city','大城市的活力'),'modern',['city','urban','luxury','modern','food']],
['oldtown','⌂',E('Beautiful old streets','充滿故事的老街'),E('Hidden corners and history','老街與歷史故事'),'village',['history','culture','art','food','slow']],
['green','✿',E('Lush green gardens','翠綠的大自然'),E('A breath of fresh air','一口清新空氣'),'forest',['nature','scenic','wildlife','slow','relax']]]},
{title:E('It’s 4pm. Nobody can find you. Why?','下午四點，大家都找不到你。為什麼？'),desc:E('You have the whole afternoon to yourself.','這個下午，想做什麼都可以。'),art:'adventure',options:[
['eat','♨',E('Finding the best local food','尋找地道美食'),E('One delicious discovery after another','一路發現好吃的'),'mediterranean',['food','culture','city','social','history']],
['museum','✦',E('Lost in a museum or market','逛博物館或市集'),E('Stories, art and little treasures','藝術、故事與小驚喜'),'village',['art','history','culture','learning','food']],
['climb','△',E('Somewhere on a trail','在山間步道探險'),E('I took the scenic route','我走了風景更美的路'),'forest',['adventure','mountains','nature','scenic','wildlife']],
['nap','☾',E('Enjoying a quiet afternoon','享受安靜的下午'),E('A nap, a view and nowhere to rush','休息、看風景、不趕時間'),'coast',['slow','relax','beach','nature','luxury']],
['wander','✧',E('Exploring wherever I end up','隨心所欲地探索'),E('No itinerary, just curiosity','沒有行程表，只有好奇心'),'urban',['city','urban','culture','adventure','food']]]},
{title:E('What are you hoping for in 2027?','2027年，你最期待的是什麼？'),desc:E('Choose what matters most to you.','選出你最在意的一件事。'),art:'growth',options:[
['together','♡',E('More memories together','和珍惜的人留下回憶'),E('For my favourite people','留給我最珍惜的人'),'mediterranean',['family','social','romantic','scenic','food']],
['freedom','✈',E('A sense of freedom','自由與冒險'),E('Try things I have never tried','去做從未做過的事'),'forest',['adventure','nature','mountains','urban','scenic']],
['peace','☀',E('Time to breathe','放慢腳步，喘口氣'),E('A proper break from work','好好休息，暫時放下工作'),'coast',['slow','relax','nature','beach','scenic']],
['curiosity','✎',E('A fresh perspective','全新的眼光'),E('Learn something unexpected','學習意想不到的新事物'),'village',['culture','history','learning','art','food']],
['special','✦',E('A little magic and luxury','犒賞自己，享受美好'),E('Something worth celebrating','值得好好慶祝的時刻'),'modern',['luxury','city','romantic','food','scenic']]]}
];
const D=[
{time:E('7:00 AM · Dawn','早上七點 · 晨光'),title:E('A morning that belongs to you.','留一個清晨給自己。'),desc:E('A new day is waiting just beyond the curtains. How will you begin?','新的一天，就在窗簾外。你想怎麼開始？'),art:'dawn',icon:'☀',color:'#34765e',category:E('Wellbeing','健康'),actions:[
{label:E('Let the sunshine in','讓陽光進來'),word:E('Energy','活力'),wish:E('May your mornings belong to you, and your energy carry you toward what matters.','願每個清晨都屬於你，讓活力陪你走向真正重要的事。')},
{label:E('Make a little room for rest','給自己一點休息'),word:E('Rest & balance','休息與平衡'),wish:E('May you never feel guilty for resting, and may your quieter moments restore you.','願你不再為休息感到內疚，讓每個安靜的時刻，慢慢為自己充電。')}]},
{time:E('12:00 PM · A table for more','中午十二點 · 共聚一桌'),title:E('There’s an empty chair…','這裡還有一張空椅子……'),desc:E('Who would you like beside you when the best memories happen?','當最美好的回憶發生時，你希望誰坐在你身邊？'),art:'chair',icon:'♡',color:'#a04c61',category:E('Connection','關係'),actions:[
{label:E('Pull up a chair for family','為家人多拉一張椅子'),word:E('Family moments','家人時光'),wish:E('May your table always need one more chair, and may the people you love have a little more of your time.','願你的餐桌永遠多一張椅子，願你把更多時間留給最愛的人。')},
{label:E('Invite my friends','邀請我的朋友'),word:E('Friendships','友情'),wish:E('May your friendships find new stories, familiar laughter and plenty of reasons to meet again.','願友情有新的故事、熟悉的笑聲，以及更多相聚的理由。')}]},
{time:E('3:00 PM · The next step','下午三點 · 下一步'),title:E('What looks like a wall can become a staircase.','看似一道牆，也可以是一級級樓梯。'),desc:E('Make a little move for the thing you hope to build this year.','為今年想實現的事，勇敢踏出一小步。'),art:'steps',icon:'✦',color:'#926f29',category:E('Growth','成長'),actions:[
{label:E('Build the next step','踏上下一級'),word:E('Courage to grow','勇氣與成長'),wish:E('May this year’s wall become next year’s step. One small brave move can change everything.','願今年的阻礙，成為明年的階梯。每一個勇敢的小步，都是新的可能。')},
{label:E('Open a fresh page','翻開新的一頁'),word:E('New beginnings','新的開始'),wish:E('May you keep the courage to begin again, no matter how many chapters you have already lived.','願你永遠保有重新開始的勇氣，不管人生已經走過多少章節。')}]},
{time:E('6:00 PM · The unexpected turn','傍晚六點 · 意外的轉角'),title:E('Your map has a secret.','地圖裡，藏著一個秘密。'),desc:E('Choose how you’ll reach the best view before sunset.','在日落前，選一條通往最美風景的路。'),art:'rooftop',icon:'✧',color:'#2b7194',category:E('Adventure','冒險'),actions:[
{label:E('Take the unexpected turn','走一條意想不到的路'),word:E('New adventures','新的冒險'),wish:E('May your best story start with a wrong turn, and may curiosity lead you to something wonderful.','願最美好的故事，從一個意外的轉角開始。讓好奇心帶你遇見更多精彩。')},
{label:E('Take the scenic route','走一條風景更美的路'),word:E('More beautiful moments','更多美好時光'),wish:E('May you remember that the scenic route is worth taking, even when life feels like a race.','願你記得，即使生活像一場賽跑，風景更美的路也值得慢慢走。')}]},
{time:E('9:00 PM · Light up the night','晚上九點 · 點亮城市'),title:E('One small light can travel far.','一點小小的光，也能照很遠。'),desc:E('Touch the dark city window, or leave a tiny gift for tomorrow.','點亮漆黑的窗戶，或為明天種下一份小禮物。'),art:'lights',icon:'✿',color:'#756098',category:E('Kindness','美好'),actions:[
{label:E('Light up a window','點亮一扇窗'),word:E('Spread kindness','傳遞善意'),wish:E('May your light reach windows you will never see, and may the goodness you share find its way back to you.','願你的光，照亮你看不見的窗。願你分享的善意，也回到自己身邊。')},
{label:E('Plant a little seed','種下一顆小種子'),word:E('Make a difference','帶來改變'),wish:E('May the small good things you do grow into something bigger than you ever expected.','願你做的每一件小小好事，慢慢長成超乎想像的美好。')}]}
];
const cardTags=q=>q.tags||[], norm=t=>String(t).toLowerCase().replace(/[^a-z]/g,'');
// A destination must first match the scenery explicitly requested, then the activity.
// Packing and aspirations are complimentary preferences, not substitutes for geography.
const matchTraits={
 sun:t=>hasAny(t,'warm','beach'),scarf:t=>hasAny(t,'cool','snow'),boots:t=>hasAny(t,'adventure','mountains'),camera:t=>hasAny(t,'scenic','art','city','urban'),book:t=>hasAny(t,'slow','learning','relax'),
 sea:t=>hasAny(t,'beach','coastal','island'),peaks:t=>hasAny(t,'mountains'),skyline:t=>hasAny(t,'city','urban'),oldtown:t=>hasAny(t,'history'),green:t=>hasAny(t,'nature'),
 eat:t=>hasAny(t,'food'),museum:t=>hasAny(t,'art','history'),climb:t=>t.has('adventure')&&hasAny(t,'mountains','nature'),nap:t=>hasAny(t,'relax','slow'),wander:t=>hasAny(t,'culture','adventure','scenic'),
 together:t=>hasAny(t,'family','social','romantic'),freedom:t=>hasAny(t,'adventure','nature'),peace:t=>hasAny(t,'relax','slow'),curiosity:t=>hasAny(t,'culture','learning','history'),special:t=>hasAny(t,'luxury','romantic')
};
function hasAny(tags,...vals){return vals.some(t=>tags.has(t))}
function matches(d,a=answers){const tags=new Set(cardTags(d).map(norm));return a.map(k=>Boolean(matchTraits[k]?.(tags)))}
// Curated beach-holiday destinations, not every city that happens to have a coast.
const beachHolidayIds=new Set('langkawi phuket krabi bali nha-trang boracay maldives santorini honolulu cancun zanzibar mauritius seychelles gold-coast fiji bora-bora redang puerto-vallarta punta-cana tioman-island el-nido phu-quoc hua-hin ko-samui pattaya goa lombok corfu chania key-west montego-bay willemstad bridgetown nassau tulum djerba papeete mo-orea nice palma-de-mallorca antalya'.split(' '));
function score(d){const t=new Set(cardTags(d).map(norm)),[pack,view,activity,wish]=matches(d);let affinities=0;
 // Single bounded conformance score per answer, with no synonym double counting.
 for(let i=0;i<answers.length;i++){const opt=Q[i].options.find(x=>x[0]===answers[i]);if(!opt)continue;const primary=opt[5][0],secondary=opt[5][1];affinities+=(t.has(primary)?2:0)+(t.has(secondary)?1:0)}
 // The two concrete travel choices outweigh the soft preferences. Genuine city
 // skyline and luxury tags refine ties; a seeded tie-break can never defeat fit.
 const urban=hasAny(t,'city','urban');
 const experiencePriority=view?({sea:(!urban?300:0)+(beachHolidayIds.has(d.id)?200:0),peaks:!urban?300:0,skyline:t.has('urban')?300:0,oldtown:t.has('culture')&&!t.has('urban')?300:0,green:!urban&&t.has('scenic')?300:0}[answers[1]]||0):0;
 return (view?10000:0)+(activity?1000:0)+experiencePriority+(pack?20:0)+(wish?20:0)+affinities+(answers[3]==='special'&&t.has('luxury')?2:0);
}
const stableGuestName=()=>typeof visitor==='undefined'?name():(visitor.trim().normalize('NFKC').toLowerCase()||'guest');
function rank(){const seed=stableGuestName()+'|'+answers.join('|');ranked=cities.map(d=>({d,s:score(d),t:hash(seed+'|'+d.id)})).sort((a,b)=>b.s-a.s||a.t-b.t||a.d.id.localeCompare(b.d.id,'en')).map(v=>v.d);seen=new Set()}
function rerollPool(){const close=ranked.filter(d=>{const [,v,a]=matches(d);return v&&a});if(answers[0]==='sun'&&answers[1]==='sea'&&answers[2]==='nap'){const resorts=close.filter(d=>beachHolidayIds.has(d.id));if(resorts.length)return resorts}return close.length?close:ranked}
function style(d){const t=new Set(cardTags(d).map(norm));const any=(...v)=>v.some(x=>t.has(x));if(any('snow','alpine'))return 'snow';if(any('desert'))return 'desert';if(any('island','beach','coastal')&&any('warm','beach','island'))return 'coast';if(any('mountains','nature','wildlife','forest')&&!any('urban','city'))return 'forest';if(any('history','culture','heritage','oldtown')&&!any('city','urban','modern'))return 'village';if(any('coastal','beach'))return 'mediterranean';if(any('modern','urban','city','luxury'))return 'modern';return 'urban'}
function goalDate(){let dates=[];for(let d=new Date(Date.UTC(2027,0,1));d.getUTCFullYear()===2027;d.setUTCDate(d.getUTCDate()+1)){if(d.getUTCDay()===6)dates.push(d.toISOString().slice(0,10))}const seed=hash(stableGuestName()+'|'+destination.id+'|'+answers.join('|')+'|departure');return dates[(seed+dateOffset*17)%dates.length]}
function fmtDate(v){return new Intl.DateTimeFormat(lang==='zh'?'zh-Hant-TW':'en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(v+'T12:00:00Z'))}
function selectDestination(d){destination=d; if(photos[d.id]){preloadPhoto=new Image();preloadPhoto.crossOrigin='anonymous';preloadPhoto.src=API_BASE+'/photo/'+encodeURIComponent(d.id)} seen.add(d.id);dateOffset=0;travelDate=goalDate();momentRevealed=false;wishes=[{category:E('Explore','探索'),word:E(d.en,d.zh||d.en),icon:'✈',color:'#a65b31',wish:E('May every place be glad you came.','願每一個你到過的地方，都留下美好的回憶。')}];dayIndex=0}
function nextDestination(){const pool=rerollPool();let d=pool.find(x=>!seen.has(x.id));if(!d&&pool.length){seen.clear();d=pool[0];toast(tr('You’ve seen your close matches. Explore all places for more choices.','你已看過最符合的目的地。可探索全部地方，尋找更多選擇。'))}if(d){selectDestination(d);view='flight';render()}}
const motif=()=>{const pent=[0,2,4,7,9,12,14,16],seed=hash(name());return Array.from({length:5},(_,i)=>pent[((seed>>>((i*5)%25))+(i*3))%pent.length])};
function syncSound(){const m=$('#bgmusic'),on=sound&&!m.paused;const b=$('#sound');b.textContent=on?'♫':'♫ ×';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?tr('Pause music','暫停音樂'):tr('Play music','播放音樂'));b.title=on?tr('Pause music','暫停音樂'):tr('Play music','播放音樂');}
function playMotif(){if(!sound||document.hidden)return;const m=$('#bgmusic');m.volume=.55;if(m.paused){try{const attempt=m.play();if(attempt?.catch)attempt.catch(()=>syncSound());}catch{syncSound()}}syncSound();}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function render(){
  clearInterval(countdownTimer);
  document.documentElement.lang=lang==='zh'?'zh-Hant':'en';
  $('#lang').textContent=lang==='zh'?'EN':'中文';
  syncSound();
  const screen=view+(view==='quiz'?quizIndex:'');
  const previous=lastScreen;lastScreen=screen;
  document.body.style.setProperty('--dawn-progress',String(view==='intro'?0:view==='quiz'?(quizIndex+1)*.075:view==='flight'?.30:.36));
  if(view==='intro'){intro();setCountdown()}else if(view==='quiz')quiz();else if(view==='flight')flight();else if(view==='reveal')reveal();else if(view==='browse')browse();else if(view==='day')day();else if(view==='final')final();
  window.scrollTo({top:0,behavior:'instant'});
  if(previous&&previous!==screen){
    const heading=root.querySelector('h1,h2');
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
  }
}
function intro(){root.innerHTML='<section class="intro fade"><div class="hero-art"><span class="air">✈</span><div class="kicker">'+tr('A New Year wish from Mikael','Mikael 送你的新年祝福')+'</div></div><h1>'+tr('Where will <span class="title-accent">2027 take you?</span>','2027年，你想<span class="title-accent">去哪裡？</span>')+'</h1><p>'+tr('I made a little New Year game for you. Answer four questions, discover your surprise destination and take home a boarding pass.','我準備了一個新年小遊戲送給你。回答四個問題，看看你可能會去哪裡，帶走一張專屬登機證。')+'</p><div class="board"><div class="boardline"><small>FLIGHT</small><strong>MC 2027 <span class="countdown" id="countdown" aria-hidden="true"></span></strong></div><div class="boardline"><small>'+tr('DESTINATION','目的地')+'</small><strong class="amber">???</strong></div><div class="boardline"><small>'+tr('STATUS','狀態')+'</small><strong class="amber">'+tr('DESTINATION PENDING','目的地待定')+'</strong></div></div><div class="name-field"><label for="visitor">'+tr('Your name (optional)','你的名字（選填）')+'</label><input id="visitor" maxlength="35" autocomplete="given-name" value="'+esc(visitor)+'" placeholder="'+tr('Your first name','你的名字')+'"></div><button class="primary pulse" id="start">'+tr('Let’s check in','開始登機')+'</button><p class="tiny">'+tr('From Mikael Chew · '+cities.length+' destinations · no sign-up · share your result only if you choose','Mikael Chew 的祝福 · '+cities.length+' 個目的地 · 無需登入 · 自願選擇是否分享結果')+'<span class="music-credit">'+tr('Music: Morning Above the Clouds — created with Suno','音樂：《Morning Above the Clouds》— 使用 Suno 創作')+'</span></p></section>';$('#visitor').oninput=e=>visitor=e.target.value.slice(0,35);$('#start').onclick=()=>{if(!cities.length){toast('Destination data unavailable');return}visitor=visitor.trim().slice(0,35);answers.fill(null);quizIndex=0;if(!capture)submissionId=crypto.randomUUID();submitted=false;pendingPayload=null;view='quiz';playMotif();render()}}
function quiz(){let q=Q[quizIndex];root.innerHTML='<section class="question fade"><div class="stage-top"><span>'+tr('BOARDING QUESTION','登機小遊戲')+' '+(quizIndex+1)+' / 4</span><span>'+esc(name())+' · MC2027</span></div><div class="progress">'+Q.map((v,i)=>'<span class="prog '+(i<quizIndex?'done':i===quizIndex?'current':'')+'"></span>').join('')+'</div><div class="stage-art" style="background-image:url(assets/'+q.art+'.jpg)"><span class="label">'+tr('MYSTERY DESTINATION','神秘目的地')+' · ???</span></div><div class="qcard"><h2>'+T(q.title)+'</h2><p>'+T(q.desc)+'</p><div class="qchoices">'+q.options.map(v=>'<button class="qchoice '+(answers[quizIndex]===v[0]?'selected':'')+'" data-answer="'+v[0]+'" aria-pressed="'+(answers[quizIndex]===v[0])+'"><div class="qthumb" style="background-image:url(assets/'+v[4]+'.jpg)"><span>'+v[1]+'</span></div><div class="qcaption"><strong>'+esc(T(v[2]))+'</strong><small>'+esc(T(v[3]))+'</small></div></button>').join('')+'</div><div class="actions"><button class="back" id="back">'+tr('Back','返回')+'</button><button class="primary" id="continue" '+(answers[quizIndex]?'':'disabled')+'>'+tr(quizIndex===3?'Find my destination':'Next','繼續旅程')+'</button></div></div></section>';root.querySelectorAll('[data-answer]').forEach(e=>e.onclick=()=>{answers[quizIndex]=e.dataset.answer;root.querySelectorAll('[data-answer]').forEach(x=>{const a=x===e;x.classList.toggle('selected',a);x.setAttribute('aria-pressed',String(a))});$('#continue').disabled=false;playMotif(1)});$('#back').onclick=()=>{if(quizIndex===0)view='intro';else quizIndex--;render()};$('#continue').onclick=()=>{if(!answers[quizIndex])return;if(quizIndex<3){quizIndex++;render()}else{rank();nextDestination()}}}
let flightTimer;
function flight(){
  clearInterval(flightTimer);
  const d=destination;
  const mysteryPhoto=photoHTML(d,true);
  root.innerHTML='<section class="flight-scene fade"><div class="kicker">'+tr('IT’S TIME TO TAKE OFF','準備起飛')+'</div><h1>'+tr('Ready to see where<br>you’re going?','準備好看看<br>你要去哪裡了嗎？')+'</h1><div class="flipboard" aria-label="MC 2027 · '+tr('Destination pending','目的地待定')+'"><span>MC 2027 · </span><span id="flapcode" class="flapcode" aria-hidden="true"><i>?</i><i>?</i><i>?</i></span></div><div class="window cabin-window"><div class="cabin-view" aria-hidden="true">'+mysteryPhoto+'</div><div class="windowline"></div><div class="shade" id="shade"><button class="shadehandle" id="lift">'+tr('Lift the window shade','拉開窗簾')+'</button></div></div><p class="copy">'+tr('Drag up or tap anywhere on the shade.','向上拉，或點按遮陽板任何位置。')+'</p></section>';
  bindPhoto(d,true);playMotif();
  const shade=$('#shade'),board=$('#flapcode'),windowEl=root.querySelector('.cabin-window');
  let startY=0,travel=0,pointer=null;
  function settle(){shade.classList.remove('dragging');shade.style.transform='translateY(0)';travel=0;pointer=null}
  const revealIt=()=>{
    if(busy)return;busy=true;
    const reduced=motionReduced(),code=String(d.code||'2027').toUpperCase();
    shade.classList.remove('dragging');shade.classList.add('open');shade.style.transform='translateY(-101%)';
    windowEl.classList.add('arriving');
    board.innerHTML=[...code].map((c,i)=>'<i style="--flap-delay:'+(i*45)+'ms">'+esc(c)+'</i>').join('');
    board.classList.add('arrived');board.parentElement.setAttribute('aria-label','MC 2027 · '+cityName(d)+' · '+code);
    const finish=()=>{busy=false;view='reveal';render()};
    if(reduced)finish();else setTimeout(finish,820);
  };
  shade.addEventListener('pointerdown',e=>{if(busy||e.button!==0)return;pointer=e.pointerId;startY=e.clientY;travel=0;try{shade.setPointerCapture(pointer)}catch{}shade.classList.add('dragging')});
  shade.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||busy)return;travel=Math.max(0,Math.min(shade.offsetHeight,startY-e.clientY));shade.style.transform='translateY(-'+travel+'px)'});
  shade.addEventListener('pointerup',e=>{if(pointer!==e.pointerId||busy)return;const moved=startY-e.clientY;pointer=null;if(moved>=shade.offsetHeight*.30||Math.abs(moved)<8)revealIt();else settle()});
  shade.addEventListener('pointercancel',()=>{if(!busy)settle()});
  $('#lift').onclick=e=>{if(e.detail===0)revealIt()};
}

const tagLabel={warm:E('Warm sunshine','溫暖陽光'),cool:E('Cool breeze','涼爽微風'),beach:E('Beach escapes','海邊假期'),mountains:E('Mountain views','山景'),city:E('City energy','城市活力'),urban:E('City energy','城市活力'),culture:E('Culture & stories','文化與故事'),food:E('Local flavours','地道美食'),nature:E('Nature','自然風景'),art:E('Art & creativity','藝術與創意'),adventure:E('Adventure','冒險'),slow:E('Slow moments','慢生活'),family:E('Family memories','家庭回憶'),luxury:E('Little luxuries','享受生活'),history:E('Living history','歷史故事'),snow:E('Winter wonder','雪地風景'),coastal:E('Coastal scenery','海岸風景'),scenic:E('Beautiful scenery','美麗風景'),relax:E('Time to rest','悠閒時光'),island:E('Island life','海島生活'),romantic:E('Romantic moments','浪漫時光'),learning:E('Fresh perspectives','新的眼光'),wildlife:E('Wild nature','野生自然'),modern:E('Modern design','現代風情'),desert:E('Golden landscapes','金色風景'),social:E('Shared memories','共享回憶')};
function photoHTML(d,hidden=false){
  const m=photos[d.id],map='<div class="real-map-fallback'+(m?' map-underlay':'')+'" '+(hidden?'aria-hidden="true"':'')+'>'+cityMap(d)+'</div>';
  if(!m)return map;
  return map+'<img class="real-destination-photo photo-loading" crossorigin="anonymous" src="'+API_BASE+'/photo/'+esc(d.id)+'" alt="'+(hidden?'':esc(cityName(d)))+'">';
}
function cityMap(d){const cx=(Number(d.lon)+180)*1000/360,cy=(90-Number(d.lat))*500/180;return '<svg viewBox="0 0 1000 500" role="img" aria-label="'+esc(cityName(d))+'"><rect width="1000" height="500" fill="#b5d0d4"/>'+NE_LAND.map(p=>'<path d="'+p+'" fill="#7fae9d" stroke="#6c9689" stroke-width=".7"/>').join('')+'<circle cx="'+cx+'" cy="'+cy+'" r="15" fill="#e6a74c" stroke="#fff" stroke-width="5"/><circle cx="'+cx+'" cy="'+cy+'" r="33" fill="none" stroke="#fff7dc" stroke-width="4"/></svg>'}
function photoCredit(d){
  const m=photos[d.id];
  return m?'<div class="photo-credit" data-loading="true"><span class="photo-wait">'+tr('Map while the verified photo loads…','已驗證照片載入中，先顯示地圖……')+'</span><span class="photo-meta"><a href="'+esc(m.sourceUrl)+'" rel="noopener noreferrer" target="_blank" title="'+esc(m.fileTitle)+'">'+tr('Photo','照片')+'</a> · '+esc(m.author)+' · <a href="'+esc(m.licenseUrl||m.sourceUrl)+'" rel="noopener noreferrer" target="_blank">'+esc(m.license)+'</a> · '+tr('Wikimedia Commons; cropped','Wikimedia Commons；已裁切')+'</span></div>':'<div class="photo-credit">'+tr('Accurate destination map · verified photo unavailable.','真實目的地地圖 · 尚無已驗證照片。')+'</div>';
}
function bindPhoto(d,hidden=false){
  const img=root.querySelector('.real-destination-photo');if(!img)return;
  let timer;
  const ok=()=>{if(!img.isConnected||destination!==d)return;clearTimeout(timer);img.classList.remove('photo-loading');img.classList.add('photo-loaded');const map=img.previousElementSibling;if(map?.classList.contains('map-underlay'))map.setAttribute('aria-hidden','true');root.querySelector('.photo-credit')?.removeAttribute('data-loading')};
  const fallback=()=>{
    clearTimeout(timer);if(!img.isConnected||destination!==d)return;
    const map=img.previousElementSibling;
    if(map?.classList.contains('map-underlay')){map.classList.remove('map-underlay');if(!hidden)map.removeAttribute('aria-hidden')}
    img.remove();
    const credit=root.querySelector('.photo-credit');
    if(credit){credit.removeAttribute('data-loading');credit.textContent=tr('Destination map · photo temporarily unavailable.','目的地地圖 · 照片暫時無法載入。')}
  };
  img.addEventListener('load',ok,{once:true});img.addEventListener('error',fallback,{once:true});
  timer=setTimeout(fallback,21000);
  if(img.complete){if(img.naturalWidth>0)ok();else fallback()}
}
const storyWords=[
 {sun:E('sunglasses','太陽眼鏡'),scarf:E('a cosy scarf','溫暖的圍巾'),boots:E('hiking boots','登山鞋'),camera:E('a camera','相機'),book:E('a good book','一本好書')},
 {sea:E('the open sea','一片大海'),peaks:E('mountain peaks','壯麗山峰'),skyline:E('city lights','城市燈火'),oldtown:E('old streets','充滿故事的老街'),green:E('green gardens','翠綠花園')},
 {eat:E('local flavours','品嚐地道美食'),museum:E('a museum or market','逛博物館或市集'),climb:E('a trail adventure','步道探險'),nap:E('a quiet afternoon','享受寧靜午後'),wander:E('a little wandering','隨心探索')}
];
const viewMatchWords={sea:E('sea views','海景'),peaks:E('mountain views','山景'),skyline:E('city life','城市風情'),oldtown:E('history','歷史風情'),green:E('nature','自然風景')};
const activityMatchWords={eat:E('local food','地道美食'),museum:E('culture and history','文化歷史'),climb:E('outdoor adventure','戶外探險'),nap:E('unhurried moments','悠閒時光'),wander:E('room to explore','隨心探索')};
function matchedStory(){
 const [,v,a]=matches(destination),features=[];
 if(v&&viewMatchWords[answers[1]])features.push(T(viewMatchWords[answers[1]]));
 if(a&&activityMatchWords[answers[2]])features.push(T(activityMatchWords[answers[2]]));
 if(features.length===2)return tr('Your match: '+features.join(' · ')+'.','你的旅行配對：'+features.join(' · ')+'。');
 if(features.length===1)return tr('An alternative for '+features[0]+'.','適合'+features[0]+'的另一個選擇。');
 return tr('A different place to discover.','另一個值得探索的地方。');
}
function reveal(){const d=destination,dt=new Set(cardTags(d).map(norm)),chosen=Q.flatMap((q,i)=>(q.options.find(v=>v[0]===answers[i])||[])[5]||[]),mt=[...new Set(chosen.filter(x=>dt.has(norm(x))))].slice(0,4);root.innerHTML='<section class="result fade"><div class="kicker">'+tr('YOUR 2027 MYSTERY DESTINATION','你的 2027 神秘目的地')+'</div><div class="result-card"><div class="result-art real-art">'+photoHTML(d)+'<div class="result-title"><h1>'+esc(cityName(d))+'</h1><p>'+esc(country(d))+' · '+esc(d.code||'2027')+'</p></div></div>'+photoCredit(d)+'<div class="result-copy"><p class="reason">'+esc(lang==='zh'?d.reasonZh||d.reasonEn:d.reasonEn)+'</p><p class="match-story">'+esc(matchedStory())+'</p><div class="label">'+tr('Your suggested travel date','建議出發日期')+'</div><strong style="font-size:1.35rem">'+esc(fmtDate(travelDate))+'</strong><button class="primary" id="accept" style="margin-top:14px">'+tr('Get my boarding pass','領取我的登機證')+'</button><div class="subactions"><button id="reroll">'+tr('Try another destination','換一個目的地')+'</button><button id="browse">'+tr('Explore all '+cities.length+' places','探索全部 '+cities.length+' 個地方')+'</button><button id="retry">'+tr('Play again','重新玩')+'</button></div></div></div></section>';bindPhoto(d);$('#accept').onclick=beginPass;$('#reroll').onclick=nextDestination;$('#browse').onclick=()=>{region='all';query='';view='browse';render()};$('#retry').onclick=()=>{quizIndex=0;answers.fill(null);view='quiz';render()}}

let region='all',query='';
const rlabels={'East Asia':'東亞','Southeast Asia':'東南亞','South Asia':'南亞','Central Asia':'中亞','Asia':'亞洲','Europe':'歐洲','North America':'北美洲','Central America':'中美洲','South America':'南美洲','Americas':'美洲','Middle East':'中東','Africa & Middle East':'非洲與中東','Africa':'非洲','Oceania':'大洋洲','Caribbean':'加勒比海','West Asia':'西亞','Asia-Pacific':'亞太區'};
const R=r=>r==='all'?tr('All regions','全部地區'):lang==='zh'?rlabels[r]||r:r;
const xy=d=>[(Number(d.lon)+180)*1000/360,(90-Number(d.lat))*500/180];
function mapHTML(items){let groups=[...new Set(cities.map(d=>d.region))];let pins='',viewBox='0 0 1000 500';if(region==='all'&&!query){pins=groups.map(r=>{let a=cities.filter(d=>d.region===r);let xx=a.reduce((n,d)=>n+xy(d)[0],0)/a.length,yy=a.reduce((n,d)=>n+xy(d)[1],0)/a.length;return '<g role="button" tabindex="0" data-region="'+esc(r)+'" aria-label="'+esc(R(r))+'"><circle class="cluster" cx="'+xx+'" cy="'+yy+'" r="15"/><text class="clustertext" x="'+xx+'" y="'+(yy+6)+'">'+a.length+'</text><title>'+esc(R(r))+'</title></g>'}).join('')}else{if(region!=='all'&&items.length>0){let x=items.map(d=>xy(d)[0]),y=items.map(d=>xy(d)[1]);let x1=Math.max(0,Math.min(...x)-60),x2=Math.min(1000,Math.max(...x)+60),y1=Math.max(0,Math.min(...y)-55),y2=Math.min(500,Math.max(...y)+55);if(x2-x1<350){let m=(x1+x2)/2;x1=Math.max(0,m-175);x2=Math.min(1000,m+175)}if(y2-y1<175){let m=(y1+y2)/2;y1=Math.max(0,m-87.5);y2=Math.min(500,m+87.5)}viewBox=[x1,y1,x2-x1,y2-y1].join(' ')}pins=items.map(d=>{let [x,y]=xy(d);return '<circle class="pin" role="button" tabindex="0" aria-label="'+esc(cityName(d))+'" data-pin="'+esc(d.id)+'" cx="'+x+'" cy="'+y+'" r="6"><title>'+esc(cityName(d))+'</title></circle>'}).join('')}
return '<svg class="map" viewBox="'+viewBox+'" aria-label="'+tr('World map','世界地圖')+'" role="img">'+NE_LAND.map(x=>'<path class="land" d="'+x+'"/>').join('')+pins+'</svg>'}
function browse(){let groups=[...new Set(cities.map(d=>d.region))].sort();root.innerHTML='<section class="browse fade"><div class="kicker">'+tr('FIND YOUR OWN DREAM DESTINATION','尋找你的夢想目的地')+'</div><h1>'+cities.length+' '+tr('places to explore.','個地方等你探索。')+'</h1><div class="browse-panel"><label class="region-select"><span>'+tr('Region','地區')+'</span><select id="regionSelect">'+['all',...groups].map(r=>'<option value="'+esc(r)+'" '+(region===r?'selected':'')+'>'+esc(R(r))+'</option>').join('')+'</select></label><div class="regions">'+['all',...groups].map(r=>'<button data-filter="'+esc(r)+'" class="'+(region===r?'active':'')+'">'+esc(R(r))+'</button>').join('')+'</div><input id="search" placeholder="'+tr('Search cities or countries','搜尋城市或國家')+'" value="'+esc(query)+'"><div id="mapbox"></div><div id="counts" class="map-tip"></div><div id="list" class="city-list"></div><button class="back" id="return" style="margin-top:12px">'+tr('Return to my suggestion','返回建議的目的地')+'</button></div><p class="note">Natural Earth · '+tr('Choose a region or search the list. The map shows where each city is.','選擇區域或搜尋清單，地圖會顯示城市位置。')+'</p></section>';const refresh=()=>{let items=cities.filter(d=>(region==='all'||d.region===region)&&(!query||[d.en,d.zh,d.countryEn,d.countryZh,d.code].some(s=>String(s||'').toLowerCase().includes(query.toLowerCase()))));$('#mapbox').innerHTML=mapHTML(items);$('#counts').textContent=items.length+' '+tr('matching destinations','個目的地');$('#list').innerHTML=items.map(d=>'<button class="city-tile" data-city="'+esc(d.id)+'"><div><strong>'+esc(cityName(d))+'</strong><small>'+esc(country(d))+'</small></div><em>'+esc(d.code||'✈')+'</em></button>').join('');const choose=id=>{let d=cities.find(x=>x.id===id);if(d){selectDestination(d);view='reveal';render()}};root.querySelectorAll('[data-city]').forEach(e=>e.onclick=()=>choose(e.dataset.city));root.querySelectorAll('[data-pin]').forEach(e=>{e.onclick=()=>choose(e.dataset.pin);e.onkeydown=k=>{if(['Enter',' '].includes(k.key)){k.preventDefault();choose(e.dataset.pin)}}});root.querySelectorAll('[data-region]').forEach(e=>{e.onclick=()=>{region=e.dataset.region;query='';render()};e.onkeydown=k=>{if(['Enter',' '].includes(k.key)){k.preventDefault();e.click()}}})};$('#search').oninput=e=>{query=e.target.value;refresh()};$('#regionSelect').onchange=e=>{region=e.target.value;query='';render()};root.querySelectorAll('[data-filter]').forEach(e=>e.onclick=()=>{region=e.dataset.filter;query='';render()});$('#return').onclick=()=>{view='reveal';render()};refresh()}
function stampBar(){return '<div class="day-progress">'+['✈',...D.map(d=>d.icon)].map((s,i)=>'<span class="'+(i<wishes.length?'filled':'')+'">'+(i<wishes.length?s:'·')+'</span>').join('')+'</div>'}
function day(){let d=D[dayIndex],art=d.art;root.innerHTML='<section class="day-scene fade"><div class="timebar"><span>'+esc(T(d.time))+'</span><span>'+esc(cityName(destination))+' · '+(dayIndex+1)+' / 5</span></div>'+stampBar()+'<div id="scene" class="scene-art" style="background-image:url(assets/'+art+'.jpg)"><span class="scene-time">'+esc(T(d.time))+'</span><div class="animated-sun" id="sun"></div><div class="chair-party" id="party">🪑 🪑 🪑</div><div class="steps" id="stair"></div><div class="secret" id="secret"></div><div class="citylights" id="lights"></div><div id="flourish" class="flourish"></div><button class="float-action pulse" id="act" data-moment="0">'+esc(T(d.actions[0].label))+'</button><button class="float-action alt" id="alternate" data-moment="1">'+esc(T(d.actions[1].label))+'</button></div><h2>'+T(d.title)+'</h2><p class="copy">'+T(d.desc)+'</p><div id="wishbox"></div><p class="tiny">'+tr('A little wish is waiting to be discovered.','一個小小的願望，正等你發現。')+'</p></section>';const action=i=>{if(busy||momentRevealed)return;busy=true;momentRevealed=true;let a=d.actions[i];$('#act').remove();$('#alternate').remove();if(dayIndex===0)$('#sun').classList.add('rise');if(dayIndex===1)$('#party').classList.add('arrive');if(dayIndex===2){let e=$('#stair');for(let j=0;j<7;j++){let v=document.createElement('i');v.style.height=(18+j*10)+'%';v.style.animationDelay=j*65+'ms';e.appendChild(v)}e.classList.add('open')}if(dayIndex===3)$('#secret').classList.add('open');if(dayIndex===4){for(let j=0;j<16;j++){let e=document.createElement('i');e.style.left=(12+(j*17.7)%78)+'%';e.style.top=(15+(j*11.1)%65)+'%';e.style.animationDelay=j*45+'ms';$('#lights').appendChild(e)}}for(let j=0;j<10;j++){let e=document.createElement('b');e.textContent=d.icon;e.style.left=(8+j*9)+'%';e.style.animationDelay=j*55+'ms';$('#flourish').appendChild(e)}playMotif(dayIndex+2);wishes.push({category:d.category,word:a.word,wish:a.wish,icon:d.icon,color:d.color});setTimeout(()=>{$('#wishbox').innerHTML='<div class="wishreveal"><div class="stampmark">'+d.icon+' '+tr('STAMP FOUND','找到願望印章')+' · '+esc(T(d.category))+'</div><p class="wishword">'+esc(T(a.wish))+'</p><button class="primary" id="nextwish">'+tr(dayIndex===4?'Open my midnight surprise':'Keep exploring',dayIndex===4?'開啟午夜驚喜':'繼續探索')+'</button></div>';busy=false;$('#nextwish').onclick=()=>{if(dayIndex===4){view='final';playMotif(6,true);render();confetti()}else{dayIndex++;momentRevealed=false;render()}}},650)};root.querySelectorAll('[data-moment]').forEach(e=>e.onclick=()=>action(Number(e.dataset.moment)))}
function confetti(){if(motionReduced())return;let d=document.createElement('div');d.className='confetti';document.body.appendChild(d);setTimeout(()=>d.remove(),1)}
function stampMoment(d){
 if(motionReduced())return;
 const fx=$('#stampfx');fx.innerHTML='<div class="big-stamp show"><div>'+esc(String(d.code||'2027'))+'<span>2027 · '+tr('DREAM','夢想')+'</span></div></div>';
 setTimeout(()=>{if(fx)fx.replaceChildren()},650);
}
function personalWish(){const key=answers[3];const en={together:'I hope you get more time to laugh, share meals and make memories with the people you love.',freedom:'I hope 2027 brings you adventures worth telling stories about, and the courage to take them.',peace:'I hope you find more time for yourself this year, and come home from your next holiday rested.',curiosity:'I hope you discover something this year that surprises you, makes you smile and stays with you.',special:'Wishing you good health, lovely surprises and plenty of reasons to celebrate in 2027.'};const zh={together:'希望新的一年，你能多和家人朋友聚聚，吃頓飯、聊聊天，留下更多回憶。',freedom:'希望2027年，你有勇氣去試試一直想做的事，多去看看沒去過的地方。',peace:'希望新的一年，你能多留時間給自己，好好休息、出去走走，回來後更有精神。',curiosity:'希望新的一年，你能遇見意想不到的人和事，學到新東西，留下難忘的回憶。',special:'祝你2027年身體健康，生活多一點驚喜，也有更多值得慶祝的日子。'};return lang==='zh'?(zh[key]||'祝你和家人新的一年身體健康、平安快樂，也有更多時間好好相聚。'):(en[key]||'Wishing you and your loved ones health, happiness and time together this year.')}

/* Pass generation is private by default. An optional explicit consent is the only
   trigger for an initial record. The secret is remembered only in this tab after consent. */
const CAPTURE_KEY='flight2027-consented-pass-v3';
const CAPTURE_VERSION='2027-pass-v3';
function persistCapture(){try{if(capture)sessionStorage.setItem(CAPTURE_KEY,JSON.stringify(capture));else sessionStorage.removeItem(CAPTURE_KEY)}catch{}}
function restoreCapture(){
 try{let saved=JSON.parse(sessionStorage.getItem(CAPTURE_KEY)||'null');if(!saved||!saved.payload||!['saved','pending','error'].includes(saved.phase)||!/^([0-9a-f]{64})$/.test(saved.token)||saved.payload.consentVersion!==CAPTURE_VERSION)return;const d=cities.find(x=>x.id===saved.payload.destinationId);if(!d||!saved.payload.answers?.every((x,i)=>Q[i].options.some(o=>o[0]===x.id)))return;capture=saved;if(capture.phase==='pending')capture.phase='error';visitor=saved.payload.name;answers=saved.payload.answers.map(x=>x.id);if(!['en','zh'].includes(p.get('lang')))lang=saved.payload.language;rank();destination=d;seen.add(d.id);travelDate=saved.desiredDate||saved.payload.departureDate;view='final';}catch{capture=null}
}
function labels(){return answers.map((v,i)=>{let o=Q[i].options.find(x=>x[0]===v);return {id:v,en:o?.[2].en||v,zh:o?.[2].zh||v}})}
async function newCapture(n,extra={}){
 const bytes=crypto.getRandomValues(new Uint8Array(32)),token=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('Flight2027-pass-v3:'+token)));
 let hex=Array.from(digest.slice(0,16),x=>x.toString(16).padStart(2,'0')).join(''),id=[hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20,32)].join('-');
 const payload={id,editToken:token,name:n,contact:extra.mayContact?extra.contact:'',mayContact:!!extra.mayContact,language:lang,destinationId:destination.id,departureDate:travelDate,answers:labels(),wish:extra.wish||'',consent:true,consentVersion:CAPTURE_VERSION};
 capture={token,payload,phase:'pending',desiredDate:travelDate,wish:payload.wish,contact:payload.contact,mayContact:payload.mayContact};persistCapture();
}
function visibilityStatus(){
 const t=$('#captureStatus'),retry=$('#retryCapture'),remove=$('#withdrawCapture');
 if(!t)return;
 let text=tr('Private pass · nothing shared with Mikael','私人登機證 · 未與 Mikael 分享');
 if(capture){
  text=capture.phase==='saved'?tr('Pass shared privately with Mikael','登機證已私下分享給 Mikael'):capture.phase==='pending'?tr('Saving privately…','正在私下儲存……'):tr('Not confirmed saved · retry or remove in More options','尚未確認儲存 · 可在更多選項重試或撤回');
  if(capture.updateFailed)text=tr('Pass saved · latest change not confirmed','登機證已儲存 · 最新更改尚未確認');
 }
 t.textContent=text;
 if(retry){retry.hidden=!capture||capture.phase==='saved'&&!capture.updateFailed;retry.disabled=!!capturePromise||captureBusy}
 if(remove){remove.hidden=!capture;remove.disabled=!!capturePromise||captureBusy}
}
async function captureRequest(method,body){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{let r=await fetch(API_BASE+'/api/results',{method,credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal}),j=await r.json();if(!r.ok||!j.ok)throw Object.assign(Error(j.error||'Could not confirm'),{status:r.status});return j}finally{clearTimeout(timer)}}
function saveCapture(){
 if(!capture)return Promise.resolve(false);
 if(capturePromise)return capturePromise;
 if(capture.phase==='saved')return Promise.resolve(true);
 const c=capture;c.phase='pending';persistCapture();visibilityStatus();
 capturePromise=(async()=>{try{await captureRequest('POST',c.payload);if(capture===c){c.phase='saved';persistCapture()}return true}catch(e){if(capture===c){c.phase='error';persistCapture()}return false}finally{capturePromise=null;visibilityStatus()}})();visibilityStatus();return capturePromise;
}
function patchCapture(mode,values){const current=capture;const work=()=>capture===current?performPatch(mode,values):false;const p=mutationTail.then(work,work);mutationTail=p.catch(()=>false);return p}
async function performPatch(mode,values){
 if(!capture)return false;
 const c=capture; if(!(await saveCapture())||capture!==c)return false;
 if(capturePromise)await capturePromise;
 captureBusy=true;visibilityStatus();
 try{await captureRequest('PATCH',{id:c.payload.id,editToken:c.token,consent:true,consentVersion:CAPTURE_VERSION,mode,...values});if(capture!==c)return false;
 if(mode==='date')c.savedDate=values.departureDate;else{c.wish=values.wish;c.contact=values.mayContact?values.contact:'';c.mayContact=values.mayContact}
 c.updateFailed=false;c.failedUpdate=null;persistCapture();return true}catch{if(capture===c){c.updateFailed=true;c.failedUpdate={mode,values};persistCapture()}return false}finally{captureBusy=false;visibilityStatus()}
}
function syncSharedDate(){if(!capture)return;capture.desiredDate=travelDate;persistCapture();patchCapture('date',{departureDate:travelDate});}
async function retryCaptureNow(){if(!capture||captureBusy)return;const ok=await saveCapture();if(ok&&capture){if(capture.failedUpdate)await patchCapture(capture.failedUpdate.mode,capture.failedUpdate.values);if(capture&&capture.desiredDate!==(capture.savedDate||capture.payload.departureDate))await patchCapture('date',{departureDate:capture.desiredDate||travelDate})}visibilityStatus();}
async function withdrawCapture(){
 if(!capture||captureBusy)return;const c=capture;if(!window.confirm(tr('Remove your shared result from Mikael’s private list?','從 Mikael 的私人名單移除你的分享紀錄？')))return;
 if(capturePromise)await capturePromise;await mutationTail;captureBusy=true;visibilityStatus();
 try{await captureRequest('DELETE',{id:c.payload.id,editToken:c.token,confirm:true});if(capture===c){capture=null;persistCapture()}toast(tr('Your shared result was removed. Your pass stays here.','分享紀錄已移除，登機證仍保留。'))}catch{toast(tr('Removal not confirmed. Please retry or message Mikael.','尚未確認移除，請重試或聯絡 Mikael。'))}finally{captureBusy=false;visibilityStatus()}
}
function beginPass(){
 if(capture){view='final';render();return}
 if($('#passConsentDialog')){$('#passConsentDialog').showModal();return}
 const dialog=document.createElement('dialog');dialog.id='passConsentDialog';dialog.className='pass-consent';dialog.setAttribute('aria-labelledby','passConsentTitle');
 dialog.innerHTML='<button class="dialog-close" id="closePassConsent" aria-label="'+tr('Close','關閉')+'">✕</button><h2 id="passConsentTitle">'+tr('Your boarding pass is ready','你的登機證準備好了')+'</h2><p>'+tr('Choose how to generate your boarding pass.','選擇如何生成你的登機證。')+'</p><label class="pass-name" for="passName">'+tr('Your name (optional if private)','你的名字（私人生成可留空）')+'</label><input id="passName" maxlength="35" autocomplete="given-name" value="'+esc(visitor)+'" placeholder="'+tr('Your first name','你的名字')+'"><p class="pass-disclosure" id="passDisclosure">'+tr('Sharing lets Mikael privately keep your name, four answers, destination and date for one year, for this personal New Year greeting only. No marketing or contact details.','選擇分享即讓 Mikael 私下保存你的姓名、四個答案、目的地及日期一年，僅作這次個人新年祝福。不作行銷，也不收集聯絡方式。')+'</p><div class="pass-choices"><button id="generateShared" class="primary" aria-describedby="passDisclosure" disabled>'+tr('Generate pass & share with Mikael','生成登機證並分享給 Mikael')+'</button><button id="generatePrivate" class="private-pass">'+tr('Generate my pass privately','只生成我的私人登機證')+'</button></div><p class="pass-privacy">'+tr('Both are free. Remove a shared result in More options, or contact Mikael later.','兩種方式都免費。分享後可在更多選項撤回，或聯絡 Mikael。')+'</p>';
 root.append(dialog);const n=$('#passName'),send=$('#generateShared');const allow=()=>send.disabled=!n.value.trim();n.oninput=allow;allow();$('#closePassConsent').onclick=()=>dialog.close();
 function finishPass(){visitor=n.value.trim().slice(0,35);dialog.close();view='final';playMotif();render();stampMoment(destination)}
 $('#generatePrivate').onclick=()=>finishPass();
 send.onclick=async()=>{if(send.disabled)return;send.disabled=true;$('#generatePrivate').disabled=true;try{await newCapture(n.value.trim());finishPass();saveCapture()}catch{send.disabled=false;$('#generatePrivate').disabled=false;toast(tr('Could not prepare private sharing; you can still generate privately.','暫時無法準備分享，你仍可生成私人登機證。'))}};
 dialog.showModal();
}
function shareCaption(){
 const url=GENERIC_GAME_URL;
 return tr('My 2027 mystery flight picked '+cityName(destination)+', '+country(destination)+'! ✈️ My dream departure date is '+fmtDate(travelDate)+'.\n\nHere’s the New Year wish Mikael gave me: '+personalWish()+' Happy New Year! 🥳\n\nWant to see where yours takes you? '+url,'我的2027神秘航班抽到了'+cityName(destination)+'，'+country(destination)+'！✈️ 夢想出發日：'+fmtDate(travelDate)+'。\n\n這是 Mikael 送給我的新年祝福：'+personalWish()+' 新年快樂！🥳\n\n你也來看看自己的航班會飛去哪裡吧！'+url)+ticketCredit;
}
function portraitModel(){
 const d=destination;
 return {destination:{id:d.id,code:d.code,lat:d.lat,lon:d.lon},photo:cities.includes(d)?photos[d.id]:null,land:NE_LAND,lang,name:name(),city:cityName(d),country:country(d),dateText:fmtDate(travelDate),wish:personalWish()};
}
async function updateTicket(){
  const version=++ticketVersion;
  ticketFile=null;ticketCredit='';
  const share=$('#sharepass'),saveBtn=$('#savepass'),preview=$('#ticketpreview');
  if(!share||!saveBtn||!preview)return;
  const captionPreview=$('#captionPreview');if(captionPreview)captionPreview.textContent=shareCaption();
  share.disabled=saveBtn.disabled=true;
  preview.parentElement.setAttribute('aria-busy','true');
  const model=portraitModel();
  try{
    // Claude Code portrait renderer stays source-isolated. The landscape preview never waits for the photo.
    const portraitJob=Promise.resolve().then(()=>PortraitTicket.create(model)).catch(()=>null);
    const current=()=>view==='final'&&version===ticketVersion&&preview.isConnected;
    const b=await ticketCanvas();
    if(!b||!current())return;
    if(ticketURL)URL.revokeObjectURL(ticketURL);
    ticketURL=URL.createObjectURL(b);
    preview.src=ticketURL;
    preview.parentElement.classList.add('ticket-ready');
    const card=await portraitJob;
    if(!current())return;
    ticketFile=card?new File([card.blob],'Flight-2027-Boarding-Pass.jpg',{type:card.blob.type}):new File([b],'Flight-2027-Boarding-Pass.png',{type:'image/png'});
    ticketCredit=card?.caption?'\n\n'+card.caption:'';
    $('#captionPreview').textContent=shareCaption();
    share.disabled=saveBtn.disabled=false;
    preview.parentElement.setAttribute('aria-busy','false');
  }catch{
    if(version===ticketVersion&&preview.isConnected){
      preview.parentElement.setAttribute('aria-busy','false');
      toast(tr('Boarding pass could not be prepared. Try changing the dream date.','暫時無法準備登機證，請試試更改夢想日期。'));
    }
  }
}
function final(){let d=destination,headingName=visitor?name():tr('my friend','親愛的朋友');root.innerHTML='<section class="finish fade"><div class="kicker">'+tr('READY TO BOARD · YOUR 2027 DREAM','準備登機 · 你的 2027 夢想')+'</div><h1>'+tr('Happy New Year,','新年快樂，')+'<br><span class="title-accent" title="'+esc(headingName)+'!" aria-label="'+esc(headingName)+'!">'+esc(headingName)+'!</span></h1><p class="greeting">'+esc(personalWish())+'<span class="signed">Mikael Chew</span></p><div class="ticket-image"><img id="ticketpreview" alt="'+tr('Your personalized 2027 boarding pass','你的專屬 2027 登機證')+'"></div><p id="captureStatus" class="capture-status" role="status"></p><p class="date-summary" id="dateSummary">'+tr('Dream departure','夢想出發日')+' · '+esc(fmtDate(travelDate))+'</p><div class="finish-actions"><button class="primary full" id="sharepass">'+tr('Share boarding pass &amp; wish','分享登機證與祝福')+'</button></div><button id="moreActions" class="more-actions" aria-haspopup="dialog">'+tr('More options','更多選項')+' <span aria-hidden="true">⌄</span></button><dialog id="actionDialog" class="action-dialog" aria-labelledby="actionTitle"><button class="dialog-close" id="closeActions" aria-label="'+tr('Close','關閉')+'">✕</button><h2 id="actionTitle">'+tr('Your boarding pass','你的登機證')+'</h2><a class="wiki-action" href="'+esc(d.wikiUrl)+'" rel="noopener noreferrer" target="_blank">'+tr('About '+cityName(d)+' on Wikipedia','在維基百科了解'+cityName(d))+' <span aria-hidden="true">↗</span></a><div class="dateedit final-date"><div><label for="dateInput">'+tr('Dream departure','夢想出發日')+'</label><strong id="dateLabel">'+esc(fmtDate(travelDate))+'</strong></div><input type="date" id="dateInput" min="2027-01-01" max="2027-12-31" value="'+esc(travelDate)+'" aria-label="'+tr('Dream departure date','夢想出發日期')+'"><button id="newdate">'+tr('Pick another date','換個出發日期')+'</button></div><div class="capture-options"><button id="retryCapture" hidden>'+tr('Retry saving changes','重試儲存更改')+'</button><button id="withdrawCapture" hidden>'+tr('Remove my shared result','撤回我的分享紀錄')+'</button></div><div class="menu-grid"><button id="savepass">'+tr('Save boarding pass','儲存登機證')+'</button><button id="copycaption">'+tr('Copy message and link','複製分享文字和連結')+'</button></div><details class="share-preview"><summary>'+tr('Your share message','你的分享文字')+'</summary><p id="captionPreview">'+esc(shareCaption())+'</p></details><button class="wish-open" type="button" id="openWish" aria-haspopup="dialog">'+tr('Share a wish privately with Mikael','私下與 Mikael 分享願望')+'</button><div class="final-footer"><button class="iconbtn" id="again">'+tr('Play again','再玩一次')+'</button><button class="iconbtn" id="invite">'+tr('Invite a friend','邀請朋友')+'</button></div></dialog><dialog id="wishDialog" class="wish-share" aria-labelledby="wishTitle"><button class="dialog-close" id="closeWish" aria-label="'+tr('Close','關閉')+'">✕</button><div class="kicker">'+tr('A NEW YEAR NOTE','給 Mikael 的新年留言')+'</div><h2 id="wishTitle">'+tr('Would you like to share your dream with me?','想不想把你的夢想分享給我？')+'</h2><p>'+tr('If you’d like, tell me one thing you hope to achieve in 2027. I’d love to hear from you.','如果你願意，告訴我2027年你想實現的一件事吧！我很想聽聽你的想法。')+'</p><form id="resultform"><label>'+tr('Your name','你的名字')+'<input id="shareName" autocomplete="given-name" maxlength="70" value="'+esc(visitor)+'" placeholder="'+tr('Name','名字')+'" required></label><label>'+tr('One more wish for 2027 (optional)','2027 年還有什麼願望？（選填）')+'<textarea id="wishText" rows="2" maxlength="500" placeholder="'+tr('A wish, a goal or a little dream. Please don’t include sensitive information.','一個願望、一個目標或一個小夢想，請勿填入敏感資料。')+'"></textarea></label><label>'+tr('WhatsApp or email (optional)','WhatsApp 或電郵（選填）')+'<input id="contact" maxlength="120" disabled placeholder="'+tr('Tick follow-up permission first','先勾選允許聯繫')+'"></label><label class="tick"><input type="checkbox" id="consent" required><span>'+tr('I agree Mikael may keep my name, choices, destination, date and optional wish privately for one year solely for this personal New Year greeting.','我同意 Mikael 私下保存我的姓名、選擇、目的地、日期及選填願望一年，僅用於這次個人的新年祝福。')+'</span></label><label class="tick"><input type="checkbox" id="mayContact"><span>'+tr('I separately agree Mikael may keep my contact details to reply personally to my New Year wish.','我另外同意 Mikael 保存我的聯絡方式，親自回覆我的新年願望。')+'</span></label><button class="primary" id="submitWish" type="submit">'+tr('Share my wish with Mikael','把願望分享給 Mikael')+'</button><p id="submitStatus" role="status"></p></form><p class="privacy-note">'+tr('Sharing is entirely optional and never used for prospecting or marketing. Expired entries are removed during the next service check. To access or remove yours sooner, message Mikael through the channel where you received this game.','分享完全自願，絕不作招募、銷售或行銷用途。到期紀錄於下一次服務檢查時移除。若要提早查閱或刪除，請透過收到遊戲的原本管道聯絡 Mikael。')+'</p></dialog></section>';updateTicket();visibilityStatus();$('#retryCapture').onclick=retryCaptureNow;$('#withdrawCapture').onclick=withdrawCapture;$('#moreActions').onclick=()=>$('#actionDialog').showModal();$('#closeActions').onclick=()=>$('#actionDialog').close();$('#openWish').onclick=()=>{$('#actionDialog').close();if(capture){$('#shareName').value=capture.payload.name;$('#shareName').readOnly=true;$('#wishText').value=capture.wish||'';$('#mayContact').checked=!!capture.mayContact;$('#contact').disabled=!capture.mayContact;$('#contact').value=capture.contact||''}$('#wishDialog').showModal()};$('#wishDialog').addEventListener('close',()=>{$('#moreActions')?.focus({preventScroll:true})});$('#closeWish').onclick=()=>$('#wishDialog').close();$('#dateInput').onchange=e=>{if(/^2027-\d{2}-\d{2}$/.test(e.target.value)){travelDate=e.target.value;$('#dateLabel').textContent=fmtDate(travelDate);$('#dateSummary').textContent=tr('Dream departure','夢想出發日')+' · '+fmtDate(travelDate);updateTicket();syncSharedDate()}else e.target.value=travelDate};$('#newdate').onclick=()=>{dateOffset++;travelDate=goalDate();$('#dateInput').value=travelDate;$('#dateLabel').textContent=fmtDate(travelDate);$('#dateSummary').textContent=tr('Dream departure','夢想出發日')+' · '+fmtDate(travelDate);updateTicket();syncSharedDate()};$('#sharepass').onclick=()=>save('pass',true);$('#savepass').onclick=()=>save('pass',false);$('#copycaption').onclick=async()=>{let success=false;try{await navigator.clipboard.writeText(shareCaption());success=true}catch(e){try{let t=document.createElement('textarea');t.value=shareCaption();t.style.position='fixed';t.style.left='0';t.style.top='0';t.style.opacity='0';document.body.append(t);t.focus();t.select();success=document.execCommand('copy');t.remove()}catch{}}if(success)toast(tr('Caption and link copied','已複製祝福與連結'));else{const d=root.querySelector('.share-preview');d.open=true;const r=document.createRange();r.selectNodeContents($('#captionPreview'));let sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);toast(tr('Caption selected; use Copy.','已選取祝福文字，請複製。'))}};$('#again').onclick=()=>{if(capture&&(capture.phase!=='saved'||captureBusy)){toast(tr('Please confirm saving or remove the shared result first.','請先確認儲存或撤回分享紀錄。'));return}capture=null;persistCapture();view='intro';render()};$('#invite').onclick=shareLink;$('#mayContact').onchange=e=>{const contact=$('#contact');contact.disabled=!e.target.checked;if(contact.disabled)contact.value=''};$('#resultform').onsubmit=submitResult;}

async function submitResult(e){
 e.preventDefault();const b=$('#submitWish'),status=$('#submitStatus'),n=$('#shareName').value.trim(),may=$('#mayContact').checked,contact=$('#contact').value.trim(),wish=$('#wishText').value.trim();
 if(!n||!$('#consent').checked)return;
 if(may&&!contact){status.textContent=tr('Please enter a contact or uncheck follow-up permission.','請填寫聯絡方式，或取消允許聯繫。');return}
 b.disabled=true;status.textContent=tr('Saving privately…','正在私下儲存……');
 try{
  let ok;
  if(!capture){await newCapture(n,{mayContact:may,contact,wish});ok=await saveCapture()}else{ok=await patchCapture('wish',{wish,contact,mayContact:may})}
  if(!ok)throw Error('Not confirmed');
  status.textContent=tr('Shared privately with Mikael. Thank you!','已私下分享給 Mikael，謝謝！');
  $('#consent').checked=false;
 }catch{status.textContent=tr('Save not confirmed. Try again or use More options to remove your result.','尚未確認儲存。請重試，或在更多選項撤回。')}finally{b.disabled=false;visibilityStatus()}
}
function round(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function fit(ctx,t,max,size,bold=true){let s=size;ctx.font=(bold?'bold ':'')+s+'px sans-serif';while(ctx.measureText(t).width>max&&s>17){s-=2;ctx.font=(bold?'bold ':'')+s+'px sans-serif'}return s}
function ticketCanvas(){return new Promise(resolve=>{const cv=document.createElement('canvas');cv.width=1600;cv.height=920;const x=cv.getContext('2d'),d=destination,code=(d.code||'2027').toUpperCase(),ref='WISH-'+(hash(name()+d.id+travelDate)%1000000).toString().padStart(6,'0');const bg=x.createLinearGradient(0,0,1600,920);bg.addColorStop(0,'#122842');bg.addColorStop(.52,'#263b54');bg.addColorStop(1,'#122139');x.fillStyle=bg;x.fillRect(0,0,1600,920);x.shadowColor='#0008';x.shadowBlur=45;x.shadowOffsetY=18;round(x,65,105,1470,690,35,'#f8f0dd','#dcb875');x.shadowColor='transparent';x.save();x.beginPath();x.roundRect(65,105,1470,690,35);x.clip();x.fillStyle='#172b47';x.fillRect(65,105,1470,142);x.fillStyle='#e9c37d';x.fillRect(65,245,1470,8);x.fillStyle='#f2e2c0';x.fillRect(1125,253,410,542);x.globalAlpha=.09;x.save();x.translate(150,280);x.scale(.82,.82);x.fillStyle='#547a88';for(const path of NE_LAND){x.fill(new Path2D(path))}x.restore();x.globalAlpha=1;
x.textAlign='left';x.fillStyle='#f9d592';x.font='bold 51px sans-serif';x.fillText('✈',102,190);x.fillStyle='#fff1d7';x.font='bold 43px sans-serif';x.fillText('FLIGHT 2027',176,169);x.font='bold 21px sans-serif';x.fillText(tr('A NEW YEAR SURPRISE FROM MIKAEL','MIKAEL 送你的新年驚喜'),180,208);x.textAlign='right';x.font='bold 30px sans-serif';x.fillText(tr('DREAM BOARDING PASS','夢想登機證'),1092,172);x.font='18px sans-serif';x.fillStyle='#edc786';x.fillText('MC 2027  ·  VISION TICKET',1092,209);x.textAlign='center';x.fillStyle='#f6d48e';x.font='bold 24px sans-serif';x.fillText(tr('PASSENGER COPY','旅客存根'),1325,165);x.fillStyle='#fff4dd';x.font='bold 34px sans-serif';x.fillText('MC 2027',1325,207);
function field(label,value,xx,yy,max=440,size=34){x.textAlign='left';x.fillStyle='#706c64';x.font='bold 18px sans-serif';x.fillText(label,xx,yy);x.fillStyle='#1d314d';fit(x,String(value),max,size);let shown=String(value);if(x.measureText(shown).width>max){let chars=[...shown];while(chars.length&&x.measureText(chars.join('')+'…').width>max)chars.pop();shown=chars.join('')+'…'}x.fillText(shown,xx,yy+43)}
field(tr('PASSENGER NAME','旅客姓名'),name(),110,305,850,44);x.textAlign='left';x.fillStyle='#6c6b65';x.font='bold 19px sans-serif';x.fillText(tr('FROM','出發地'),110,415);x.font='bold 19px sans-serif';x.fillText(tr('TO · YOUR DREAM DESTINATION','目的地 · 你的旅行願望'),560,415);x.fillStyle='#1d314d';x.font='bold 80px sans-serif';x.fillText('HOME',110,500);x.fillStyle='#ad7936';x.font='52px sans-serif';x.fillText('✈',430,486);x.fillStyle='#1d314d';x.font='bold 80px sans-serif';x.fillText(code,560,500);fit(x,cityName(d)+', '+country(d),520,40);x.fillText(cityName(d)+', '+country(d),560,553);x.strokeStyle='#d0baa0';x.lineWidth=2;x.beginPath();x.moveTo(110,581);x.lineTo(1090,581);x.stroke();field(tr('DREAM DEPARTURE','夢想出發日'),fmtDate(travelDate),110,618,430,32);field(tr('GATE','閘門'),'27',565,618,120,35);field(tr('SEAT','座位'),'27A',715,618,135,35);field(tr('CLASS','艙等'),tr('Dreamer','夢想家'),878,618,205,32);x.fillStyle='#a77d3c';x.font='bold 21px sans-serif';x.textAlign='left';x.fillText(tr('YOUR DREAM TRIP IN 2027','你的2027夢想之旅'),110,730);x.fillStyle='#27394d';x.font='italic 29px Georgia,serif';x.fillText(tr('May your next journey be your best one yet.','願你下一段旅程，比以往更精彩。'),110,767);
x.setLineDash([10,10]);x.strokeStyle='#b39973';x.lineWidth=2;x.beginPath();x.moveTo(1125,253);x.lineTo(1125,790);x.stroke();x.setLineDash([]);field(tr('PASSENGER','旅客'),name(),1163,306,330,31);field(tr('DESTINATION','目的地'),cityName(d),1163,398,330,36);field(tr('DEPARTURE','出發日'),fmtDate(travelDate),1163,494,330,27);field(tr('GATE / SEAT','閘門 / 座位'),'27 / 27A',1163,580,330,29);x.fillStyle='#22344e';for(let i=0;i<51;i++){const a=hash(ref+i)%6;if(a>1)x.fillRect(1167+i*6,650,a,67)}x.font='bold 17px monospace';x.textAlign='center';x.fillText(ref,1329,746);x.restore();x.fillStyle='#182e49';for(const y of [253,795]){x.beginPath();x.arc(1125,y,12,0,Math.PI*2);x.fill()};x.font='bold 22px sans-serif';x.textAlign='center';x.fillStyle='#efd39c';x.fillText(tr('HAPPY NEW YEAR  ·  WITH WARM WISHES, MIKAEL CHEW','新年快樂  ·  衷心祝福，MIKAEL CHEW'),800,850);x.font='18px sans-serif';x.fillStyle='#b8c2d0';x.fillText(tr('YOUR DREAM · YOUR 2027','你的夢想 · 你的 2027'),800,883);x.save();x.translate(1450,855);x.rotate(-.14);x.strokeStyle='#d7b779';x.lineWidth=3;x.beginPath();x.arc(0,0,40,0,Math.PI*2);x.stroke();x.fillStyle='#f0cc83';x.font='bold 19px sans-serif';x.textAlign='center';x.fillText(code,0,-2);x.font='12px sans-serif';x.fillText('2027',0,16);x.restore();cv.toBlob(resolve,'image/png')})}

function saveCanvas(kind){if(kind==="pass")return ticketCanvas();return new Promise(resolve=>{const cv=document.createElement('canvas'),d=destination,x=cv.getContext('2d');cv.width=1080;cv.height=kind==='pass'?1350:1530;x.fillStyle='#14253f';x.fillRect(0,0,cv.width,cv.height);x.lineWidth=3;round(x,35,35,1010,cv.height-70,32,'#f5e6c8','#d5aa60');x.textAlign='center';x.fillStyle='#20354e';x.font='bold 36px sans-serif';x.fillText('✈  FLIGHT MC 2027',540,110);x.font='bold 58px sans-serif';x.fillText(tr(kind==='pass'?'DREAM BOARDING PASS':'WISH PASSPORT',kind==='pass'?'夢想登機證':'願望護照'),540,192);x.font='24px sans-serif';x.fillStyle='#5b6881';x.fillText(tr('ISSUED TO','持有人'),540,248);x.fillStyle='#20354e';fit(x,name(),900,52);x.fillText(name(),540,307);
if(kind==='pass'){x.fillStyle='#c49a55';x.fillRect(90,350,900,2);x.font='bold 32px sans-serif';x.fillStyle='#7d693a';x.fillText(tr('YOUR 2027 DREAM DESTINATION','你的 2027 夢想目的地'),540,410);fit(x,cityName(d),900,88);x.fillStyle='#223b57';x.fillText(cityName(d),540,525);fit(x,country(d),830,36);x.fillText(country(d),540,577);x.font='bold 57px sans-serif';x.fillText('2026   ✈   '+(d.code||'2027'),540,685);x.fillStyle='#b58a3e';x.font='bold 28px sans-serif';x.fillText(tr('DREAM DEPARTURE','夢想出發日'),540,750);x.fillStyle='#21354e';fit(x,fmtDate(travelDate),850,44);x.fillText(fmtDate(travelDate),540,806);x.font='bold 26px sans-serif';x.fillText('GATE 27   ·   SEAT 27A   ·   DREAMER',540,874);x.setLineDash([18,11]);x.strokeStyle='#b89a62';x.beginPath();x.moveTo(60,930);x.lineTo(1020,930);x.stroke();x.setLineDash([]);for(let i=0;i<70;i++){const a=hash(name()+d.id+i)%9;x.fillStyle='#22334d';if(a>2)x.fillRect(130+i*11,975,a+1,67)}x.fillStyle='#a4773b';x.font='bold 29px sans-serif';x.fillText(tr('YOUR 2027 TRAVEL GOAL','你的 2027 旅行目標'),540,1090);x.fillStyle='#21354e';x.font='italic 35px Georgia,serif';x.fillText(tr('With warm wishes, Mikael Chew','衷心祝福，Mikael Chew'),540,1160);x.font='20px sans-serif';x.fillText(tr('Symbolic keepsake · Not an airline ticket','象徵性紀念品 · 並非實際機票'),540,1260)}
else{x.font='bold 34px sans-serif';x.fillText(fmtDate(travelDate)+' · '+(d.code||'2027'),540,370);x.strokeStyle='#c7ab7e';x.lineWidth=2;x.beginPath();x.moveTo(90,410);x.lineTo(990,410);x.stroke();wishes.forEach((w,i)=>{let cx=305+(i%2)*470,cy=565+Math.floor(i/2)*270;x.save();x.translate(cx,cy);x.rotate((i%2?-1:1)*.055);x.lineWidth=7;round(x,-205,-110,410,224,22,'#fff7e4',w.color);x.lineWidth=2;round(x,-193,-98,386,200,16,null,w.color);x.fillStyle=w.color;x.font='bold 54px sans-serif';x.fillText(w.icon,0,-35);x.font='bold 23px sans-serif';x.fillText(T(w.category).toUpperCase(),0,4);fit(x,T(w.word),365,40);x.fillText(T(w.word),0,52);x.font='bold 22px sans-serif';x.fillText('2027 · '+(i+1),0,83);x.restore()});x.fillStyle='#926f29';x.font='bold 28px sans-serif';x.fillText(tr('Six wishes. One beautiful journey.','六個願望 · 一段美好旅程'),540,1350);x.font='italic 32px Georgia,serif';x.fillStyle='#24334b';x.fillText(tr('With warm wishes, Mikael Chew','衷心祝福，Mikael Chew'),540,1415)}cv.toBlob(resolve,'image/png')})}
async function save(kind,share){
  // The current boarding pass is pre-rendered so native sharing is invoked
  // directly inside the button's user gesture (no canvas await before share).
  let file=kind==='pass'?ticketFile:null;
  if(!file&&kind==='pass'){toast(tr('Preparing your boarding pass…','正在準備登機證……'));return}
  if(!file){const b=await saveCanvas(kind);if(!b)return;file=new File([b],'Flight-2027-Wish-Passport.png',{type:'image/png'})}
  const caption=shareCaption();
  if(share&&navigator.share){
    const shareData={files:[file],title:'Flight 2027 · My dream destination',text:caption};
    try{if(!navigator.canShare||navigator.canShare(shareData)){await navigator.share(shareData);return}}
    catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  if(share){
    try{await navigator.clipboard.writeText(caption);toast(tr('Caption and link copied; attach the saved boarding pass.','已複製祝福及連結，請附上已儲存的登機證。'))}
    catch{const dialog=$('#actionDialog');if(dialog&&!dialog.open)dialog.showModal();const details=root.querySelector('.share-preview');if(details)details.open=true;toast(tr('If no file downloaded, press and hold the pass. Copy the caption and link to share.','若未下載，請長按登機證。複製祝福及連結分享。'))}
  }else toast(tr('If no file downloaded, press and hold the boarding pass.','若未下載檔案，請長按登機證儲存。'));
}
async function shareLink(){const url=GENERIC_GAME_URL;try{if(navigator.share){await navigator.share({title:'Flight 2027',text:tr('Where will your 2027 mystery flight take you?','你的 2027 神秘航班會帶你去哪裡？'),url})}else{await navigator.clipboard.writeText(url);toast(tr('Invitation link copied','已複製邀請連結'))}}catch(e){if(e.name!=='AbortError')toast(tr('Copy the page link to share.','請複製網頁連結分享。'))}}
$('#lang').onclick=()=>{if(busy||view==='day'&&momentRevealed)return;lang=lang==='en'?'zh':'en';render()};$('#sound').onclick=()=>{const m=$('#bgmusic');if(!m.paused){sound=false;m.pause();syncSound()}else{sound=true;playMotif()}};$('#home').onclick=e=>{e.preventDefault();if(busy||capture&&(capture.phase!=='saved'||captureBusy))return;capture=null;persistCapture();view='intro';render()};
for(const event of ['play','playing','pause','ended','error','abort'])$('#bgmusic').addEventListener(event,syncSound);
document.addEventListener('visibilitychange',()=>{const m=$('#bgmusic');if(document.hidden){wasPlayingBeforeHidden=!m.paused;m.pause()}else if(sound&&wasPlayingBeforeHidden){wasPlayingBeforeHidden=false;playMotif()}});
restoreCapture();render();
})();
