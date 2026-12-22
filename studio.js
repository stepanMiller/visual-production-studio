const $ = (selector,root=document) => root.querySelector(selector);
const all = (selector,root=document) => Array.from(root.querySelectorAll(selector));
const header=$('#header'), menu=$('#hamb'), nav=$('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  document.body.classList.toggle('menu-open',open);
  nav.classList.toggle('open',open);
  if(open)$('a',nav).focus({preventScroll:true});
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&nav.classList.contains('open'))setMenu(false)});
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget)&&nav.classList.contains('open'))setMenu(false)});
matchMedia('(max-width:950px)').addEventListener('change',()=>setMenu(false));
function scrollState(){header.classList.toggle('scrolled',window.scrollY>38)}
scrollState();
addEventListener('scroll',scrollState,{passive:true});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[
 ['reel','Видео для','брендов.','Рекламные и объясняющие ролики.','От сценария до монтажа и звука.','Смотреть шоурил','00:24'],
 ['race','Ночная','гонка.','Спортивный концепт без звука.','Пять секунд на мокрой трассе.','Смотреть ролик','00:05'],
 ['home','Путь','домой.','Архитектурный концепт.','Вечерняя прогулка по жилому кварталу.','Смотреть ролик','00:07'],
 ['brain','Память','и B12.','Объясняющий фильм.','Как показать работу нервных волокон.','Смотреть фильм','01:30']
];
let current=0, paused=reduce.matches, inView=true;
const scenesBtn=all('[data-frame]'), backdrops=all('.backdrop'), race=$('.race'), control=$('.motion-toggle'), watch=$('.watch');
function playBackground(){
  const play=current===1&&!paused&&inView&&!document.hidden&&!$('dialog[open]');
  control.hidden=current!==1;
  control.classList.toggle('paused',paused);
  control.setAttribute('aria-label',paused?'Воспроизвести фон':'Остановить фон');
  if(play){
    if(!race.hasAttribute('src'))race.src=race.dataset.src;
    race.play().catch(()=>{if(current===1&&inView&&!document.hidden&&!$('dialog[open]')){paused=true;control.classList.add('paused');control.setAttribute('aria-label','Воспроизвести фон')}});
  }else race.pause();
}
control.onclick=()=>{paused=!paused;playBackground()};
reduce.addEventListener('change',()=>{paused=reduce.matches;playBackground()});
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;playBackground()}).observe($('#top'));
document.addEventListener('visibilitychange',playBackground);
function switchScene(n){
 if(current===n)return;
 current=n;
 $('#top').classList.toggle('showing-race',n===1);
 const [id,first,second,line1,line2,cta,duration]=scenes[n];
 scenesBtn.forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===n));backdrops[i].classList.toggle('is-current',i===n)});
 $('.stage').classList.toggle('alt',n!==0);
 $('h1').innerHTML=first+'<br><em>'+second+'</em>';
 $('.lead').innerHTML=line1+'<br>'+line2;
 watch.dataset.film=id;
 $('.watch-label').textContent=cta;
 $('time',watch).textContent=duration;
 if(!reduce.matches)$('#hero-title').animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:390,easing:'ease-out'});
 playBackground();
}
scenesBtn.forEach((button,i)=>{
 button.onclick=()=>switchScene(i);
 button.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:-1)+scenes.length)%scenes.length;switchScene(next);scenesBtn[next].focus()}};
});

const cards=all('.piece'), filters=all('[data-filter]'), expand=$('#expand');
function filterItems(filter) {
  let count=0;
  cards.forEach((el,i)=>{
    const visible=filter==='all'||filter===el.dataset.group||(filter==='best'&&i<4);
    el.hidden=!visible;
    if(visible) count++;
  });
  filters.forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.filter)));
  expand.parentElement.hidden=filter!=='best';
  $('#result').textContent='Работ в подборке: '+count;
}
filters.forEach(b=>b.addEventListener('click',()=>filterItems(b.dataset.filter)));
expand.addEventListener('click',()=>{
  const next=cards[4];
  filterItems('all');
  const target=next||cards[0];
  $('a,button',target).focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
});
filterItems('best');
function restoreAnchor(){
  const aliases={'#healthcare':'case-healthcare','#content':'top'};
  const target=document.getElementById(aliases[location.hash]||location.hash.slice(1));
  if(!target)return;
  if(target.hidden&&target.classList.contains('piece'))filterItems('all');
  if(target.classList.contains('piece')||aliases[location.hash])target.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',restoreAnchor);
restoreAnchor();
const comparisons=all('[data-before]');
comparisons.forEach(button=>button.onclick=()=>{
 const old=button.dataset.before==='true';
 $('.before').hidden=!old;
 $('.virden img:first-child').hidden=old;
 comparisons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
});
const films={
  "reel": {
    "title": "Шоурил MILLER",
    "file": "assets/miller-showreel-v4-24s.mp4",
    "cover": "assets/editorial-woman.jpg",
    "tm": "00:24",
    "desc": "Три истории за 24 секунды. Сыворотка AURELIA, вечер в жилом квартале и фильм о сердце.",
    "silent": false
  },
  "race": {
    "title": "Ночная гонка",
    "file": "assets/hero-race-web.mp4",
    "cover": "assets/hero-race-poster.jpg",
    "tm": "00:05",
    "desc": "Камера идёт за болидом на мокрой трассе. Свет прожекторов скользит по кузову и отражается в асфальте.",
    "silent": true
  },
  "home": {
    "title": "Путь домой",
    "file": "assets/development-residential-music.mp4",
    "cover": "assets/development-residential-poster.jpg",
    "tm": "00:07",
    "desc": "Ракурс прохожего и свет в окнах помогают представить, каково возвращаться сюда вечером.",
    "silent": false
  },
  "brain": {
    "title": "Память и витамин B12",
    "file": "assets/healthcare-memory-b12.mp4",
    "cover": "assets/healthcare-memory-b12-poster.jpg",
    "tm": "01:30",
    "desc": "Начинаем с повседневной ситуации, затем показываем мозг, кровоток и нервные волокна с помощью трёхмерной графики.",
    "silent": false
  },
  "axis07": {
    "title": "AXIS 07",
    "file": "assets/axis-07-web.mp4",
    "cover": "assets/axis-07-poster.webp",
    "tm": "00:20",
    "desc": "Промышленный CGI-концепт: показываем конструкцию турбокомпрессора через разборку, макропланы деталей и сборку. Пример визуализации сложного технического продукта.",
    "silent": false
  },
  "otklik": {
    "title": "ОТКЛИК",
    "file": "assets/otklik-web.mp4",
    "cover": "assets/otklik-poster.webp",
    "tm": "00:20",
    "desc": "Водолаз и светящаяся колония медуз в затопленном зале. Оригинальный 3D-мир, управляемая камера, процедурная анимация и пространственный звук. Для полного впечатления рекомендуем наушники.",
    "silent": false
  },
  "heart": {
    "title": "Сердце до симптомов",
    "file": "assets/healthcare-heart-music.mp4",
    "cover": "assets/heart-frame.jpg",
    "tm": "00:28",
    "desc": "Камера движется внутри сосуда и выходит к общему плану сердца. В интерактивной версии зритель сам выбирает темп просмотра.",
    "silent": false
  },
  "aurelia": {
    "title": "AURELIA",
    "file": "assets/aurelia-wellness-calm.mp4",
    "cover": "assets/aurelia-wellness-poster.jpg",
    "tm": "00:16",
    "desc": "От матового стекла к капле сыворотки и движению руки. Так за 16 секунд зритель знакомится с продуктом и видит, как им пользуются.",
    "silent": false
  },
  "fmcg": {
    "title": "В разрезе",
    "file": "assets/product-fmcg-music.mp4",
    "cover": "assets/product-fmcg-poster.jpg",
    "tm": "00:15",
    "desc": "Крупный план показывает разницу между хрупкой шоколадной глазурью и мягкой творожной начинкой.",
    "silent": false
  },
  "forest": {
    "title": "Forest",
    "file": "assets/healthcare-forest-music.mp4",
    "cover": "assets/forest-film-poster.jpg",
    "tm": "00:26",
    "desc": "Ещё одна визуальная версия истории о сердце. Название и логотип бренда скрыты.",
    "silent": false
  },
  "hotel": {
    "title": "Номер с видом",
    "file": "assets/product-motion/hotel.mp4",
    "cover": "assets/product-motion/hotel-poster.webp",
    "tm": "00:10",
    "desc": "Тёплый свет и отражение заката в окнах гостиничного номера.",
    "silent": true
  },
  "can": {
    "title": "Лёд и металл",
    "file": "assets/product-motion/can.mp4",
    "cover": "assets/product-motion/can-poster.webp",
    "tm": "00:10",
    "desc": "Холодный контровой свет отделяет силуэт банки от тёмного фона.",
    "silent": true
  },
  "tumbler": {
    "title": "Термокружка",
    "file": "assets/product-motion/tumbler.mp4",
    "cover": "assets/product-motion/tumbler-poster.webp",
    "tm": "00:10",
    "desc": "Стальной ободок и матовый корпус термокружки в направленном свете.",
    "silent": true
  },
  "perfume": {
    "title": "Парфюм",
    "file": "assets/product-motion/perfume.mp4",
    "cover": "assets/product-motion/perfume-poster.webp",
    "tm": "00:10",
    "desc": "Янтарный флакон на тёмном камне в лучах закатного света.",
    "silent": true
  }
};
const dialog=$('#player'),movie=$('#movie'),plan=$('#plan'),info=$('#synopsis'),mediaTitle=$('#media-title'),errorBox=$('#error');
const originSite='https://millervisual.ru/';
let caller=null, playing='';
function showDialog(btn,title,description){
 caller=btn;
 mediaTitle.textContent=title;
 info.textContent=description;
 errorBox.hidden=true;
 dialog.showModal();
 playBackground();
}
function openFilm(btn){
  playing=btn.dataset.film;
  const item=films[playing];
  movie.hidden=false;
  plan.hidden=true;
  movie.muted=item.silent;
  movie.poster=item.cover;
  movie.src=item.file;
  $('#source').href=originSite+item.file;
  showDialog(btn,item.title+' · '+item.tm+(item.silent?' · Без звука':''),item.desc);
  movie.play().catch(()=>{ /* Native controls remain available on restricted autoplay. */ });
}
movie.addEventListener('error',()=>{
 if(!dialog.open||!playing||!movie.hasAttribute('src'))return;
 const alt=originSite+films[playing].file;
 if(movie.src!==alt){
   movie.src=alt;
   movie.play().catch(()=>{});
   return;
 }
 errorBox.hidden=false;
});
function openPlan(btn){
  const male=btn.dataset.plan==='male';
  const name=male?'Мужская версия':'Женская версия';
  playing='';
  plan.hidden=false;
  movie.hidden=true;
  plan.alt='Персональный план. '+name;
  plan.src='assets/patient-plan-'+btn.dataset.plan+'.png';
  showDialog(btn,name,'Обезличенный пример информационного дизайна. Содержание показано только для оценки оформления.');
}
all('[data-film]').forEach(btn=>btn.onclick=()=>openFilm(btn));
all('[data-plan]').forEach(btn=>btn.onclick=()=>openPlan(btn));
$('#close').onclick=()=>dialog.close();
$('#discuss').onclick=()=>{caller=null;dialog.close()};
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{
  playing='';
  movie.pause();
  movie.removeAttribute('src');
  movie.removeAttribute('poster');
  movie.load();
  plan.removeAttribute('src');
  if(caller)caller.focus({preventScroll:true});
  caller=null;
  playBackground();
});
function goal(name){
 if(location.hostname==='millervisual.ru'&&typeof window.ym==='function')window.ym(113157226,'reachGoal',name);
}
let reelCounted = false;
movie.addEventListener('playing',()=>{
 if(playing==='reel'&&!reelCounted){reelCounted=true;goal('showreel_play')}
});
dialog.addEventListener('close',()=>{reelCounted=false});
$('.primary').addEventListener('click',()=>goal('contact_max'));
const anchors=all('nav a').map(el=>[el,$(el.hash)]);
function currentSection(){
 let active=null;
 for(const [a,target] of anchors)if(target.getBoundingClientRect().top<=window.innerHeight*.40)active=a;
 for(const [a] of anchors)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
addEventListener('scroll',currentSection,{passive:true});
currentSection();

