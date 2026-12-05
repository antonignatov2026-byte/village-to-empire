'use strict';
const KEY='dawn-empire-v1', labels={food:'Еда',wood:'Дерево',stone:'Камень',gold:'Золото'}, icons={food:'🌾',wood:'🪵',stone:'🪨',gold:'◈'};
const buildings={
farm:{name:'Поля',icon:'🌾',desc:'Еда для жителей и воинов',base:{wood:20,gold:8}},
wood:{name:'Лесопилка',icon:'♧',desc:'+12 дерева за уровень / день',base:{wood:18,stone:8}},
quarry:{name:'Каменоломня',icon:'⛰',desc:'+9 камня за уровень / день',base:{wood:22,gold:10}},
house:{name:'Жилые дома',icon:'⌂',desc:'+12 мест; жители приносят налоги',base:{wood:25,stone:12}},
barracks:{name:'Казармы',icon:'⚔',desc:'Повышают силу каждого воина',base:{wood:30,stone:25,gold:15}},
keep:{name:'Цитадель',icon:'♜',desc:'Защита от набегов и путь к империи',base:{wood:40,stone:45,gold:30}}};
const lands=[{name:'Лесной край',power:24,reward:{wood:60,gold:40},tribute:'дерево'},{name:'Серый утёс',power:65,reward:{stone:90,gold:65},tribute:'камень'},{name:'Алый престол',power:135,reward:{gold:140,food:100},tribute:'золото'}];
function fresh(){return {v:1,day:1,r:{food:100,wood:85,stone:65,gold:65},b:{farm:1,wood:1,quarry:1,house:1,barracks:0,keep:1},pop:12,army:0,hp:100,quest:0,owned:0,scouts:[false,false,false],anger:0,hunger:0,actions:3,end:null,log:['Вы основали Рассвет. Сначала улучшите поля: зима не ждёт.']}}
let s=fresh(),tab='build',selected=0,loaded=false;
try{const raw=JSON.parse(localStorage.getItem(KEY));if(raw&&raw.v===1&&raw.b&&raw.r&&Number.isFinite(raw.day)){s=raw;loaded=true}}catch(e){}
const $=id=>document.getElementById(id);
function cost(k){return Object.fromEntries(Object.entries(buildings[k].base).map(([r,n])=>[r,Math.ceil(n*Math.pow(1.65,s.b[k]))]))}
function price(c){return Object.entries(c).map(([r,n])=>icons[r]+' '+n).join(' · ')}
function can(c){return Object.entries(c).every(([r,n])=>s.r[r]>=n)}
function pay(c){if(!can(c))return false;for(const r in c)s.r[r]-=c[r];return true}
function gain(c){for(const r in c)s.r[r]+=c[r]}
function season(){return Math.floor((s.day-1)/7)%4}
function production(){return {food:s.b.farm*(season()===3?14:28)+s.owned*4,wood:s.b.wood*12+(s.owned>=1?7:0),stone:s.b.quarry*9+(s.owned>=2?7:0),gold:Math.floor(s.pop/3)+(s.owned>=3?12:0)}}
function consume(){return Math.ceil(s.pop/2)+Math.ceil(s.army/3)}
function power(){return Math.floor(s.army*(5+s.b.barracks*1.5))}
function enemy(i){return lands[i].power+Math.floor((s.day-1)/14)*3}
function log(t){s.log.unshift('День '+s.day+' · '+t);s.log=s.log.slice(0,12)}
function toast(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('toast').style.display='none',3000)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));$('saveStatus').textContent='✓ Сохранено на этом устройстве · день '+s.day}catch(e){$('saveStatus').textContent='Сохранение недоступно: не закрывайте вкладку.'}}
function show(title,body){$('modalBody').innerHTML='<small>ЗЕМЛИ РАССВЕТА</small><h2>'+title+'</h2>'+body;$('modal').showModal()}
const quests=[
{title:'Хлеб всему начало',text:'Улучшите поля до 2 уровня.',done:()=>s.b.farm>=2,reward:{wood:40,gold:25}},
{title:'Огни в окнах',text:'Улучшите дома до 2 уровня и доведите население до 18.',done:()=>s.b.house>=2&&s.pop>=18,reward:{food:60,stone:45}},
{title:'Стража Рассвета',text:'Постройте казармы и наймите 8 воинов.',done:()=>s.b.barracks>=1&&s.army>=8,reward:{gold:60,food:70}},
{title:'За рекой',text:'Захватите Лесной край.',done:()=>s.owned>=1,reward:{stone:100,gold:70}},
{title:'Каменная корона',text:'Цитадель 3 уровня и две захваченные земли.',done:()=>s.b.keep>=3&&s.owned>=2,reward:{gold:130,food:150}},
{title:'От деревни до империи',text:'Покорите все 3 земли, возведите цитадель 4 уровня и соберите 30 жителей. Получите награду, чтобы принять корону.',done:()=>s.owned===3&&s.b.keep>=4&&s.pop>=30,reward:{gold:200}}];
function checkEnd(){if(s.hp<=0||s.hunger>=4||s.pop<=0){s.end='lost';show('Рассвет погас','<p>Королевство пало. Четыре голодных дня подряд или разрушенная цитадель заканчивают правление. В новом походе запасайте еду и укрепляйте защиту.</p>')}}
function render(){
const p=production();$('stats').innerHTML=Object.keys(labels).map(r=>'<div class="stat"><span>'+icons[r]+' '+labels[r]+'</span><b>'+s.r[r]+'</b></div>').join('')+'<div class="stat"><span>♙ Жители</span><b>'+s.pop+'/'+(s.b.house*12+4)+'</b></div><div class="stat"><span>⚔ Воины</span><b>'+s.army+'</b></div>';
$('date').textContent='День '+s.day+' · '+['Весна','Лето','Осень','Зима'][season()];$('era').textContent=s.owned===3?'ИМПЕРСКИЕ ЗЕМЛИ':s.b.keep>=3?'КОРОЛЕВСТВО':'МАЛОЕ ПОСЕЛЕНИЕ';
$('forecast').innerHTML='За день: 🌾 '+(p.food-consume()>=0?'+':'')+(p.food-consume())+' · 🪵 +'+p.wood+' · 🪨 +'+p.stone+' · ◈ +'+p.gold+'<br>Цитадель '+s.hp+'% · действий '+s.actions+'/3'+(s.anger?' · набег через '+(s.anger-s.day)+' дн.':'');
$('next').disabled=!!s.end;document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));document.querySelectorAll('[data-land]').forEach(b=>b.classList.toggle('conquered',+b.dataset.land<s.owned));
const q=quests[s.quest];$('questTitle').textContent=q?q.title:'Корона Рассвета';$('questText').textContent=q?q.text+' Награда: '+price(q.reward):'Все указы исполнены. Империя помнит ваше имя.';$('claim').disabled=!q||!q.done()||!!s.end;
let html='';
if(tab==='build')html='<h2>Город у реки</h2><p class="muted">Улучшения не тратят действия. Доход приходит после смены дня.</p>'+Object.keys(buildings).map(k=>{const b=buildings[k],max=s.b[k]>=6;return '<div class="row"><div><h3>'+b.icon+' '+b.name+' <small>ур. '+s.b[k]+'</small></h3><p>'+b.desc+'</p><p>'+ (max?'Достигнут предел':price(cost(k)))+'</p></div><button data-build="'+k+'" '+(max||!can(cost(k))||s.end?'disabled':'')+'>'+(max?'Максимум':s.b[k]?'Улучшить':'Построить')+'</button></div>'}).join('');
if(tab==='army'){const l=lands[selected],locked=selected>s.owned,owned=selected<s.owned;html='<h2>Военный совет</h2><p>Сила армии: <b>'+power()+'</b> · защита: <b>'+(s.b.keep*12+Math.floor(power()/2))+'</b></p><div class="row"><div><h3>Отряд: +4 воина</h3><p>'+price({food:16,gold:20})+' · 1 действие<br>Нужны казармы. Воины едят отдельно от жителей.</p></div><button data-action="recruit" '+(!s.b.barracks||!can({food:16,gold:20})||!s.actions||s.end?'disabled':'')+'>Нанять</button></div><h3>'+l.name+'</h3><p>'+(owned?'Ваши земли. Данники приносят '+l.tribute+' каждый день.':locked?'Сначала покорите предыдущую землю.':s.scouts[selected]?'Сила гарнизона: '+enemy(selected)+'. Победа гарантирована при силе выше гарнизона. Потери: около 20% от силы врага в воинах.':'Разведайте землю перед походом.')+'</p><p class="muted">Захват: '+price(l.reward)+'. Ответный набег через 4 дня. Бой стоит 12 еды и 1 действие.</p><div class="row"><button data-action="scout" '+(owned||locked||s.scouts[selected]||!s.actions||!can({gold:5})||s.end?'disabled':'')+'>Разведка · ◈ 5</button><button data-action="attack" '+(owned||locked||!s.scouts[selected]||!s.army||!s.actions||!can({food:12})||s.end?'disabled':'')+'>Атаковать ⚔</button></div><p class="muted">Выберите другую землю на карте. Набеги прекращаются после покорения всех земель и отражения последнего ответа.</p><button data-action="repair" '+(s.hp>=100||!can({wood:15,stone:15})||s.end?'disabled':'')+'>Починить +25% · 🪵 15 · 🪨 15</button>'}
if(tab==='trade')html='<h2>Торговый двор</h2><p class="muted">Купцы доступны каждый день. Торговля не тратит действия.</p>'+['food','wood','stone'].map(r=>'<div class="row"><div><h3>'+icons[r]+' '+labels[r]+'</h3><p>Партия 20 · покупка ◈ 12 / продажа ◈ 6</p></div><div><button data-buy="'+r+'" '+(s.r.gold<12||s.end?'disabled':'')+'>Купить</button> <button data-sell="'+r+'" '+(s.r[r]<20||s.end?'disabled':'')+'>Продать</button></div></div>').join('')+'<div class="row"><div><h3>Сбор припасов</h3><p>+12 еды и +6 дерева · 1 действие</p></div><button data-action="gather" '+(!s.actions||s.end?'disabled':'')+'>Собрать</button></div>';
if(tab==='quests')html='<h2>Путь к короне</h2>'+quests.map((q,i)=>'<div class="row"><div><h3>'+(i<s.quest?'✓ ':i===s.quest?'✦ ':'○ ')+q.title+'</h3><p>'+q.text+'</p><p>'+price(q.reward)+'</p></div></div>').join('');
$('panel').innerHTML=html;$('log').innerHTML=s.log.slice(0,6).map(t=>'<p>'+t+'</p>').join('');save()}
function nextDay(){if(s.end)return;const p=production();gain(p);const need=consume();if(s.r.food<need){s.r.food=0;s.hunger++;s.pop=Math.max(0,s.pop-2);s.hp=Math.max(0,s.hp-12);log('Голод! Население −2, прочность −12. Купите или соберите еду.')}else{s.r.food-=need;s.hunger=0;if(s.pop<s.b.house*12+4&&s.day%2===0)s.pop++}
s.day++;s.actions=3;
if(s.anger&&s.day>=s.anger){const threat=18+s.owned*14,def=s.b.keep*12+Math.floor(power()/2);if(def>=threat){log('Стража отбила набег. Добыто 12 золота.');s.r.gold+=12}else{const damage=Math.min(35,threat-def);s.hp=Math.max(0,s.hp-damage);s.r.gold=Math.max(0,s.r.gold-15);log('Набег! Цитадель −'+damage+'%, казна −15. Укрепите стены.')}s.anger=0}
if(s.day%7===0){gain({food:15});log('Караван привёз 15 еды. Новый сезон близко.')}checkEnd();render()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
if(b.dataset.tab){tab=b.dataset.tab;render()}if(b.dataset.land!==undefined){selected=+b.dataset.land;tab='army';render()}
if(b.dataset.build){const k=b.dataset.build;if(!s.end&&s.b[k]<6&&pay(cost(k))){s.b[k]++;log(buildings[k].name+': уровень '+s.b[k]+'.');render()}}
if(b.dataset.buy&&!s.end&&pay({gold:12})){gain({[b.dataset.buy]:20});toast('Куплено: '+labels[b.dataset.buy]+' +20');render()}
if(b.dataset.sell&&!s.end&&pay({[b.dataset.sell]:20})){gain({gold:6});toast('Продано за 6 золота');render()}
const a=b.dataset.action;if(!a||s.end)return;
if(a==='repair'&&s.hp<100&&pay({wood:15,stone:15})){s.hp=Math.min(100,s.hp+25);log('Стены восстановлены.')}
if(s.actions>0){
if(a==='gather'){gain({food:12,wood:6});s.actions--;toast('Собрано: 12 еды, 6 дерева')}
if(a==='recruit'&&s.b.barracks&&pay({food:16,gold:20})){s.army+=4;s.actions--;log('Четыре воина вступили в стражу.')}
if(a==='scout'&&selected===s.owned&&!s.scouts[selected]&&pay({gold:5})){s.scouts[selected]=true;s.actions--;log('Разведка: '+lands[selected].name+', сила '+enemy(selected)+'.')}
if(a==='attack'&&selected===s.owned&&s.scouts[selected]&&s.army&&pay({food:12})){const win=power()>enemy(selected),loss=Math.min(s.army,Math.max(1,Math.ceil(enemy(selected)/(win?25:10))));s.army-=loss;s.actions--;if(win){gain(lands[selected].reward);s.owned++;s.anger=s.day+4;log('Победа! '+lands[selected].name+' захвачен. Потери: '+loss+'. Ответ через 4 дня.');toast('Новая земля под вашим знаменем!')}else{log('Отступление. Потери: '+loss+'. Наймите больше воинов.');toast('Не хватило силы. Развивайте казармы и армию.')}}}render()});
$('next').onclick=nextDay;
$('claim').onclick=()=>{const q=quests[s.quest];if(!q||!q.done()||s.end)return;gain(q.reward);log('Указ исполнен: '+q.title+'.');s.quest++;if(s.quest===quests.length){s.end='won';show('Да здравствует империя!','<p>Из речной деревни выросла держава. Все три земли объединились под вашим знаменем за '+s.day+' дней.</p><p>Ваша летопись сохранена. Начните новое правление, чтобы пройти путь быстрее.</p>')}render()};
function help(){show(loaded?'С возвращением, правитель':'Ваш первый день','<p>Постройте империю, выполнив шесть указов. Игра пошаговая: пока вы не нажмёте «Следующий день», время стоит.</p><ol><li>Сначала улучшите поля. Зимой они дают вдвое меньше еды. Жители едят 1 на двоих, воины — 1 на троих.</li><li>Стройте лесопилки и каменоломни. Дома дают место новым жителям, жители платят налоги.</li><li>В казармах наймите армию. Разведайте земли на карте и атакуйте, когда ваша сила больше гарнизона.</li><li>Три действия в день: найм, разведка, бой или сбор припасов на рынке. Строительство и торговля не ограничены действиями.</li><li>После захвата ждите ответного набега через 4 дня. Цитадель и армия защищают город; стены можно чинить во вкладке «Поход».</li></ol><p>Четыре голодных дня подряд, гибель жителей или разрушение стен — поражение. Торгуйте или собирайте припасы, чтобы спастись. Прогресс автоматически сохраняется в этом браузере.</p>')}
$('help').onclick=help;$('close').onclick=()=>$('modal').close();
$('reset').onclick=()=>{if(confirm('Начать новое правление? Текущая летопись будет потеряна.')){s=fresh();tab='build';selected=0;render();help()}};
render();if(!loaded)help();else toast(s.end==='won'?'Ваша империя сохранена':s.end?'Правление завершено. Начните заново.':'Продолжение: день '+s.day);
