import { bindCopy, onLanguageChange, translate } from "./language";

export function initializeUi() {
const $ = <T extends Element = HTMLElement>(selector: string, context: ParentNode = document): T[] =>
  Array.from(context.querySelectorAll<T>(selector));
const $1 = <T extends Element = HTMLElement>(selector: string, context: ParentNode = document): T => {
  const element = context.querySelector<T>(selector);
  if (!element) throw new Error(`Required page element was not found: ${selector}`);
  return element;
};
const B = document.body;
/* Real stock photos: a hosted page blocks remote images, so scenes below are drawn in SVG.
   In a downloaded copy, set e.g. PHOTOS[0]="https://images.unsplash.com/..." (index = data-s). */
const PHOTOS: Record<string,string>={
0:"assets/marelle-hero-studio.jpg",1:"assets/marelle-villa.jpg",2:"assets/marelle-amenity-pool.jpg",
3:"assets/marelle-living.jpg",4:"assets/marelle-dining.jpg",5:"assets/marelle-bedroom.jpg",6:"assets/marelle-bath.jpg",7:"assets/marelle-terrace.jpg",
8:"assets/marelle-arrival.jpg",9:"assets/marelle-amenity-central-park.jpg",10:"assets/marelle-terrace.jpg",
11:"assets/marelle-hero-studio.jpg",12:"assets/marelle-villa.jpg",
13:"assets/marelle-villa.jpg",15:"assets/marelle-townhouse.jpg",17:"assets/marelle-bungalow.jpg",18:"assets/marelle-apartment.jpg",
19:"assets/marelle-amenity-central-park.jpg",21:"assets/marelle-apartment.jpg",22:"assets/marelle-arrival.jpg",23:"assets/milton-educational-university.jpg",24:"assets/milton-nearby-hospital.jpg",25:"assets/milton-community-clubhouse.jpg",26:"assets/milton-mini-supermarket.jpg",27:"assets/milton-community-gym.jpg",
28:"assets/milton-lig-g3-apartments.jpg",29:"assets/milton-ews-row-housing.jpg",30:"assets/milton-lig-living-room.jpg",31:"assets/milton-lig-dining-room.jpg",32:"assets/milton-lig-kitchen.jpg",33:"assets/milton-lig-master-bedroom.jpg",34:"assets/milton-lig-kids-bedroom.jpg",35:"assets/milton-lig-bath-toilet.jpg",36:"assets/milton-lig-balcony.jpg",37:"assets/milton-lig-utility.jpg",38:"assets/milton-amenity-community-park.jpg",39:"assets/milton-community-pavilion.jpg",40:"assets/milton-bungalow-collection.jpg",
hero:"assets/marelle-hero-studio.jpg",residence:"assets/marelle-villa.jpg",arrival:"assets/marelle-arrival.jpg",
park:"assets/marelle-amenity-central-park.jpg",clubhouse:"assets/marelle-amenity-clubhouse.jpg",play:"assets/marelle-amenity-play-area.jpg",path:"assets/marelle-amenity-jogging-track.jpg",court:"assets/marelle-amenity-sports-court.jpg"
};
Object.assign(PHOTOS,{0:PHOTOS[28],1:PHOTOS[29],2:PHOTOS[38],7:PHOTOS[39],8:PHOTOS[28],10:PHOTOS[24],11:PHOTOS[38],12:PHOTOS[28],hero:PHOTOS[28]});
const LOCATION_PHOTOS:Record<string,{wide:string;mobile:string}>={
  homes:{wide:"assets/milton-location-homes-wide.jpg",mobile:"assets/milton-location-homes-mobile.jpg"},
  park:{wide:"assets/milton-location-park-wide.jpg",mobile:"assets/milton-location-park-mobile.jpg"},
  nearby:{wide:"assets/milton-location-nearby-wide.jpg",mobile:"assets/milton-location-nearby-mobile.jpg"}
};
const R=(seed:number)=>()=>(seed=seed*16807%2147483647)/2147483647;
const PAL:Record<string,string[]>={sun:["#15122b","#6a3358","#d9653a","#ffb35e","#ffe0aa"],dusk:["#0d1530","#2c3d6b","#8a6a8f","#e69a6a","#ffd2a0"],day:["#5d93c8","#93bde0","#cfe1ea","#f3ead8","#fbf3e2"],night:["#05070f","#0e1a33","#25365a","#5a5f7e","#a98a78"]};
const SC:Array<[string,string,number]>=[["sun","villa",11],["dusk","villa",23],["sun","pool",7],["sun","in",5],["dusk","in",9],["night","in",14],["day","in",3],["sun","pano",31],["sun","villa",42],["dusk","pano",8],["sun","pano",19],["dusk","pool",27],['sun','pool',2],['sun','villa',51],['dusk','pano',61],['sun','in',71],['dusk','villa',81],['sun','pool',91],['dusk','in',33],['sun','pano',44],['night','villa',55],['sun','in',66],['dusk','pool',77]];
const cache:Record<string,string>={};let nt=0;
function scene(i:number){
const ky=i+'-'+nt;if(cache[ky])return cache[ky];
const[k0,t,sd]=SC[i],k=nt?'night':k0,r=R(sd),p=PAL[k],W=1200,H=800,hz=t=="in"?440:t=="pano"?400:470,ni=k=="night",dy=k=="day",gl=dy?"#a9cbe0":"#f0a35a",sx=250+r()*700|0,sy=hz-25-r()*45|0;
let s=`<svg xmlns="http://www.w3.org/2000/svg" width='${W}' height='${H}' viewBox='0 0 ${W} ${H}' preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x2="0" y2="1">${p.map((c,j)=>`<stop offset="${[0,.35,.6,.82,1][j]}" stop-color="${c}"/>`).join("")}</linearGradient><linearGradient id="d" x2="0" y2="1"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".8"/></linearGradient><radialGradient id="g"><stop stop-color="#fff0c4"/><stop offset=".3" stop-color="#ffbf70" stop-opacity=".65"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient><filter id="n"><feTurbulence baseFrequency=".85" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .9 0 0 0 -.25"/></filter></defs><rect width="${W}" height="${hz+40}" fill="url(#a)"/>`;
if(!dy&&!ni)s+=`<circle cx="${sx}" cy="${sy}" r="300" fill="url(#g)"/><circle cx="${sx}" cy="${sy}" r="24" fill="#fff3d2"/>`;
for(let x=0;x<W;x+=22+r()*14){const h=14+r()*(t=="pano"?150:80);s+=`<rect x="${x|0}" y="${hz-h|0}" width="${16+r()*20|0}" height="${h+60|0}" fill="${ni?"#0b1020":"#3a2a46"}" opacity=".5"/>`}
s+=`<rect y="${hz}" width="${W}" height="${H-hz}" fill="${dy?"#6b7a6a":"#0e0d12"}"/>`;
const tr=(n,l)=>{for(let j=0;j<n;j++){const h=150+r()*200;s+=`<ellipse cx="${(l?r()*280:W-r()*280)|0}" cy="${H-h/2-30|0}" rx="${14+r()*16|0}" ry="${h|0}" fill="#0a100b"/>`}};
if(t=="villa"||t=="pool"){const b=hz-10,x=t=="pool"?90:170,py=b+(t=="pool"?44:96);
s+=`<rect x="${x}" y="${b-210}" width="660" height="24" fill="#16110f"/><rect x="${x+40}" y="${b-186}" width="520" height="190" fill="${gl}"/><rect x="${x+40}" y="${b-186}" width="520" height="190" fill="url(#g)" opacity=".45"/><rect x="${x+560}" y="${b-250}" width="190" height="260" fill="#3b2b24"/><rect x="${x-60}" y="${b+4}" width="860" height="16" fill="#1d1613"/><rect x="60" y="${py}" width="1080" height="${H-py-50}" fill="url(#a)" opacity=".6"/><rect x="${x+40}" y="${py+8}" width="520" height="70" fill="${gl}" opacity=".3"/>`;
for(let j=0;j<=6;j++)s+=`<rect x="${x+40+j*86}" y="${b-186}" width="5" height="190" fill="#1a130f"/>`;tr(3,1);tr(3,0)}
if(t=="in"){s+=`<rect width="${W}" height="90" fill="#1a110d"/><rect width="120" height="${H}" fill="#1a110d"/><rect x="1080" width="120" height="${H}" fill="#1a110d"/><rect y="${hz+110}" width="${W}" height="${H}" fill="#241711"/>`;
for(let j=1;j<4;j++)s+=`<rect x="${120+j*240}" y="90" width="7" height="${hz+20}" fill="#1a110d"/>`;
s+=`<rect x="250" y="${hz+10}" width="460" height="90" rx="14" fill="#0f0a08"/><rect x="250" y="${hz-40}" width="460" height="70" rx="10" fill="#17100c"/><circle cx="850" cy="${hz+60}" r="34" fill="#120c09"/><circle cx="930" cy="${hz-60}" r="70" fill="url(#g)" opacity=".7"/>`}
if(t=="pano"){s+=`<rect y="${hz}" width="${W}" height="150" fill="url(#a)" opacity=".55"/>`;
if(!dy)for(let j=0;j<9;j++)s+=`<rect x="${sx-70+r()*140|0}" y="${hz+6+j*15}" width="${24+r()*90|0}" height="3" fill="#ffd9a0" opacity=".45"/>`;
s+=`<rect y="${H-150}" width="${W}" height="150" fill="#0a0a0d"/><rect y="${H-176}" width="620" height="26" fill="#17110e"/>`;tr(5,1);tr(4,0)}
s+=`<rect y="${H-260}" width="${W}" height="260" fill="url(#d)"/><rect width="${W}" height="${H}" filter="url(#n)" opacity=".16"/></svg>`;
return cache[ky]=`url("data:image/svg+xml,${encodeURIComponent(s)}")`}
const heroPhoto = (mobile: boolean): string =>
  mobile ? "assets/milton-mobile-hero.jpg" : "assets/milton-hero-desktop-v2.jpg";
const assetPath = (file: string): string => `${import.meta.env.BASE_URL}${file}`;

const img = (element: HTMLElement, index: number): void => {
  const mobile = matchMedia("(max-width:760px)").matches;
  const location = element.closest<HTMLElement>(".lc-c")?.dataset.location;
  const locationPhoto = location ? LOCATION_PHOTOS[location] : undefined;
  let photo = PHOTOS[element.dataset.photo || ""] || PHOTOS[index];
  if (locationPhoto) photo = mobile ? locationPhoto.mobile : locationPhoto.wide;
  else if (element.closest(".hero")) photo = heroPhoto(mobile);

  const source = photo ? `url("${assetPath(photo)}")` : scene(index);
  if (element.classList.contains("pn")) {
    element.style.backgroundImage = "none";
    element.style.setProperty("--panel-image", source);
  } else {
    element.style.backgroundImage = source;
  }
};
$("[data-s]").forEach(e=>{if(e.tagName!=="LI")img(e,+(e.dataset.s||"0"))});
addEventListener("resize",()=>{const hero=document.querySelector<HTMLElement>(".hero>.im");if(hero)img(hero,+(hero.dataset.s||"0"));document.querySelectorAll<HTMLElement>(".lc-c>.im").forEach(e=>img(e,+(e.dataset.s||"0")))});
const headings = $<HTMLElement & { _w?: HTMLElement[] }>(".rv");
const wordGroups: Array<{ container: HTMLElement; english: string }> = [];
for (const heading of [...headings, ...$(".rv .rs-ln")]) {
  for (const node of Array.from(heading.childNodes)) {
    if (node instanceof HTMLElement && node.classList.contains("inl")) node.classList.add("w");
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
    const container = document.createElement("span");
    container.className = "heading-words";
    wordGroups.push({ container, english: node.textContent });
    node.replaceWith(container);
  }
}
const locationHeadings = $(".spl").map((heading) => ({ heading, english: heading.textContent ?? "" }));
function renderHeadings() {
  for (const { container, english } of wordGroups) {
    const words = translate(english).split(/(\s+)/).map((part) => {
      if (!part.trim()) return document.createTextNode(part);
      const word = document.createElement("span");
      word.className = "w";
      word.textContent = part;
      return word;
    });
    container.replaceChildren(...words);
  }
  headings.forEach((heading) => { heading._w = $(".w", heading); });
  locationHeadings.forEach(({ heading, english }) => {
    const label = translate(english);
    heading.setAttribute("aria-label", label);
    const parts = document.documentElement.lang === "mr" ? [label] : Array.from(label);
    heading.replaceChildren(...parts.map((part, index) => {
      const character = document.createElement("i");
      character.setAttribute("aria-hidden", "true");
      character.style.setProperty("--d", String(index));
      character.textContent = part === " " ? "\u00a0" : part;
      return character;
    }));
  });
}
renderHeadings();
onLanguageChange(() => { renderHeadings(); tick(); });
const preloader = $1<HTMLElement>(".pre");

function finishLoading(immediate = false): void {
  if (B.classList.contains("ready")) return;
  if (immediate) preloader.remove();
  else {
    preloader.classList.add("out");
    window.setTimeout(() => preloader.remove(), 240);
  }
  B.classList.remove("lock");
  B.classList.add("ready");
  // Shared section links can resolve before React has mounted the page.
  const section = document.getElementById(location.hash.slice(1));
  if (section?.matches("header, section")) section.scrollIntoView({ behavior: "instant" });
  dispatchEvent(new Event("rdy"));
  tick();
}

function startPre(): void {
  let seen = false;
  try {
    seen = sessionStorage.getItem("ms-pre") === "1";
    sessionStorage.setItem("ms-pre", "1");
  } catch {
    // The loader works without browser storage.
  }
  if (seen || matchMedia("(prefers-reduced-motion:reduce)").matches) {
    finishLoading(true);
    return;
  }

  const image = new Image();
  image.fetchPriority = "high";
  image.src = assetPath(heroPhoto(matchMedia("(max-width:760px)").matches));
  const timeout = window.setTimeout(finishLoading, 650);
  void image.decode().catch(() => undefined).finally(() => {
    window.clearTimeout(timeout);
    finishLoading();
  });
}
const rv=headings,navA=$<HTMLAnchorElement>('#nv-links a[href^="#"]:not([aria-current="page"])'),secs=navA.map(a=>$1<HTMLElement>(a.hash));
const quickActions = $1(".quick-actions");
// Keep the fixed shortcuts clear of controls and copy, including the sticky location dial.
const protectedContent = $(
  ".hero-actions .pill, .stats, .rs-in, .rs-side, .rs-values, .rs-c figcaption, #architecture .acc, " +
  ".lt-head, .lq, .pp > div, .pjw, .tg-head, .tc, .amenity-controls, .mp-layout, " +
  ".lc-ring, .faq ul, .ct-grid, .ft-main, .ft-links"
);
function positionQuickActions() {
  const shortcuts = quickActions.getBoundingClientRect();
  const overlaps = protectedContent.some(element => {
    const rect = element.getBoundingClientRect();
    return rect.right > shortcuts.left - 6 && rect.top < shortcuts.bottom + 6 && rect.bottom > shortcuts.top - 6;
  });
  quickActions.classList.toggle("over-content", overlaps);
}
const shortcutObserver = new ResizeObserver(positionQuickActions);
shortcutObserver.observe(quickActions);
shortcutObserver.observe(B);
function tick(){const vh=innerHeight;
  positionQuickActions();
rv.forEach(h=>{const r=h.getBoundingClientRect(),p=Math.min(1,Math.max(0,(vh*.92-r.top)/(vh*.6))),words=h._w||[],n=words.length;words.forEach((w,i)=>w.classList.toggle("on",p*(n+1)>i+.5))});
let c=-1,bt=-1e9;secs.forEach((s,i)=>{const t=s.getBoundingClientRect().top;if(t<vh*.5&&t>bt){bt=t;c=i}});let ls=null,lt2=-1e9;$('section').forEach(s=>{const t=s.getBoundingClientRect().top;if(t<vh*.5&&t>lt2){lt2=t;ls=s}});if(ls&&!secs.includes(ls))c=-1;navA.forEach((a,i)=>a.classList.toggle("on",i==c))}
let q=0;const go=()=>{if(!q){q=1;requestAnimationFrame(()=>{tick();q=0})}};
addEventListener("scroll",go,{passive:true});addEventListener("resize",go);tick();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const target=e.target as HTMLElement,n=+(target.dataset.n||"0"),t0=performance.now();(function f(t:number){const p=Math.min(1,(t-t0)/1800);target.textContent=String(Math.round(n*(1-Math.pow(1-p,3))));p<1&&requestAnimationFrame(f)})(t0)}));
$("[data-n].num").forEach(e=>io.observe(e));
const pn=$(".pn");pn.forEach(p=>{const on=()=>pn.forEach(x=>{x.classList.toggle("on",x===p);x.setAttribute("aria-expanded",String(x===p))});p.onclick=on;p.onfocus=on;p.onmouseenter=()=>{if(matchMedia("(hover:hover)").matches)on()}});
const li=$(".faq li"),fi=$1<HTMLElement>(".fim");
let faqCaption = "Affordable living";
const renderFaqCaption = () => { (fi.firstElementChild as HTMLElement).textContent = translate(faqCaption); };
onLanguageChange(renderFaqCaption);
li.forEach(l=>{const trigger=l.firstElementChild as HTMLElement;trigger.onclick=()=>{const o=l.classList.contains("on");li.forEach(x=>{x.classList.remove("on");(x.firstElementChild as HTMLElement).setAttribute("aria-expanded","false")});if(!o){l.classList.add("on");trigger.setAttribute("aria-expanded","true");fi.style.opacity="0";setTimeout(()=>{fi.dataset.s=l.dataset.s||"";img(fi,+(l.dataset.s||"0"));faqCaption=l.dataset.c||"";renderFaqCaption();fi.style.opacity="1"},300)}}});
if (matchMedia("(hover:hover)").matches) {
  const cursor = $1<HTMLElement>(".cur");
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let cursorVisible = false;
  addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    const target = event.target instanceof Element ? event.target : null;
    const showCue = target && !target.closest(".pjl") ? target.closest<HTMLElement>("[data-cur]") : null;
    if (showCue && !cursorVisible) {
      x = targetX;
      y = targetY;
    }
    cursorVisible = Boolean(showCue);
    cursor.classList.toggle("big", cursorVisible);
    cursor.textContent = translate(showCue?.dataset.cur || "");
  });
  document.documentElement.addEventListener("pointerleave", () => {
    cursorVisible = false;
    cursor.classList.remove("big");
  });
  function moveCursor() {
    x += (targetX - x) * .18;
    y += (targetY - y) * .18;
    if (cursorVisible) cursor.style.transform = `translate(${x}px,${y}px)`;
    requestAnimationFrame(moveCursor);
  }
  requestAnimationFrame(moveCursor);
}
const L=(a:number,b:number,t:number)=>a+(b-a)*t,cl=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,fx:Array<(dt:number)=>void>=[];let pjr:()=>void=()=>{},lt=performance.now();(function lp(n:number){requestAnimationFrame(lp);const dt=Math.min(.05,(n-lt)/1e3);lt=n;fx.forEach(f=>{try{f(dt)}catch(e){}})})(lt);
/* Residence parallax + Location pinned track: one smoothed loop */
{const ss=(a:number,b:number,x:number)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},par=$<HTMLElement & {_y?:number}>('[data-p]'),hs=$1<HTMLElement>('.lc'),trk=$1<HTMLElement>('.lc-t'),cs=$('.lc-c'),stk=$1<HTMLElement>('.lc-k'),rn=$1<HTMLElement>('.lc-n'),pf=$1<HTMLElement>('.lc-pg b'),fg=$1<SVGCircleElement>('.lc-ring .fg'),el=$1<HTMLElement>('.lc-el'),vt=$1<HTMLElement>('.lc-v'),RO=['I','II','III'],N=cs.length;let sp=0,ai=-1,fs=1;
const renderLocation = () => {
  const selected = cs[Math.max(0, ai)];
  el.textContent = translate(selected.dataset.el || "");
  vt.textContent = translate(selected.dataset.vt || "");
};
onLanguageChange(renderLocation);
const rsf=$1('.rs-fl'),rsi=$('.rs-i'),rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){rsi.forEach(x=>x.classList.add('in'));rio.disconnect()}}),{threshold:0,rootMargin:'0px 0px -10% 0px'});rsf?rio.observe(rsf):rsi.forEach(x=>x.classList.add('in'));
fx.push(dt=>{const vh=innerHeight,k=1-Math.exp(-dt*8);
par.forEach(e=>{const r=(e.parentElement||e).getBoundingClientRect(),t=(r.top+r.height/2-vh/2)*Number(e.dataset.p||0);e._y=e._y==null||RM?t:L(e._y,t,k);e.style.transform=`translate3d(0,${e._y.toFixed(1)}px,0)`});
const r=hs.getBoundingClientRect(),p=cl(-r.top/(r.height-vh));sp=fs||RM?p:L(sp,p,1-Math.exp(-dt*6));fs=0;
 const x=-.5+sp*N,xc=cl(x,0,N-1),kk=Math.min(Math.floor(xc),N-2),T=kk+ss(.34,.66,xc-kk),st=100;
trk.style.transform=`translate3d(${(-T*st).toFixed(3)}vw,0,0)`;
let mx=0;cs.forEach((c,i)=>{const e=1-ss(.2,.46,Math.abs(x-i));mx=Math.max(mx,e);c.style.setProperty('--e',e.toFixed(3));c.style.zIndex=String(e>.95?9:i+1);c.classList.toggle('in',e>.8)});
stk.classList.toggle('inv',mx>.55);
const a=cl(Math.round(xc),0,N-1);if(a!=ai){ai=a;rn.textContent=RO[a];renderLocation()}
pf.style.transform=`scaleX(${cl(x/(N-1)).toFixed(3)})`;fg.style.strokeDashoffset=(214*(1-sp)).toFixed(1)})}

{
  const tabs=$<HTMLButtonElement>('.rs-connect-tabs [role="tab"]'),panel=$1<HTMLElement>('#rs-connect-panel');
  const entries:Record<string,Array<{name:string;distance?:string;icon:string}>>={
    education:[
      {name:'ZPPS Hingani',distance:'3.9 km',icon:'M2 9 12 4l10 5-10 5L2 9zm4 2v5c3 2 9 2 12 0v-5m4-2v6'},
      {name:'Marathi School',distance:'3.8 km',icon:'M3 21V8l9-5 9 5v13M8 21v-7h8v7M6 10h.01M18 10h.01'},
      {name:'New English, Dhokmoda',distance:'5.2 km',icon:'M3 5.5A2.5 2.5 0 0 1 5.5 3H11v18H5.5A2.5 2.5 0 0 0 3 23zm18 0A2.5 2.5 0 0 0 18.5 3H13v18h5.5a2.5 2.5 0 0 1 2.5 2z'}
    ],
    healthcare:[
      {name:'Govt Hospital',distance:'3.7 km',icon:'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M10 9h4m-2-2v4'},
      {name:'Arogya Centre, Lingiwari',distance:'5 km',icon:'M4 21h16M6 21V9h12v12M12 11v6m-3-3h6'},
      {name:'PHC Mhaswad',distance:'9.7 km',icon:'M5 21V6h14v15M3 21h18M12 9v6m-3-3h6'}
    ],
    accessibility:[
      {name:'National Highway',icon:'M5 3 2 21m17-18 3 18M12 4v3m0 4v3m0 4v3'},
      {name:'Bus Stand',icon:'M5 17h14l1-7H4l1 7zm0 0v3m14-3v3M4 10l1-5c.2-1 1-2 2-2h10c1 0 1.8 1 2 2l1 5M7 13h.01M17 13h.01'},
      {name:'Railway Station',icon:'M6 3h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 9h16m-13 6-2 3m11-3 2 3M8 7h.01M16 7h.01'}
    ]
  };
  const svgNs='http://www.w3.org/2000/svg';
  function selectConnectivity(index:number,focus=false){
    const tab=tabs[index];if(!tab)return;
    tabs.forEach((item,i)=>{item.setAttribute('aria-selected',String(i===index));item.tabIndex=i===index?0:-1});
    panel.setAttribute('aria-labelledby',tab.id);
    const list=document.createElement('ol');list.className='rs-connect-list';
    (entries[tab.dataset.connectivity||'education']||entries.education).forEach(entry=>{
      const row=document.createElement('li'),icon=document.createElement('span'),svg=document.createElementNS(svgNs,'svg'),path=document.createElementNS(svgNs,'path'),name=document.createElement('span');
      icon.className='rs-connect-icon';icon.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');path.setAttribute('d',entry.icon);svg.append(path);icon.append(svg);
      name.className='rs-connect-name';name.textContent=translate(entry.name);row.append(icon,name);
      if(entry.distance){const distance=document.createElement('span');distance.className='rs-connect-distance';distance.textContent=translate(entry.distance);row.append(distance)}
      list.append(row);
    });
    panel.replaceChildren(list);
    if(focus)tab.focus();
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>selectConnectivity(index));
    tab.addEventListener('keydown',event=>{
      const next=event.key==='ArrowRight'?(index+1)%tabs.length:event.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:-1;
      if(next<0)return;event.preventDefault();selectConnectivity(next,true);
    });
  });
  const renderConnectivity = () => selectConnectivity(Math.max(0,tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true')));
  renderConnectivity();
  onLanguageChange(renderConnectivity);
}

$('.sk').forEach(b=>{
  const renderThemeLabel = () => { (b.firstElementChild as HTMLElement).textContent = translate(nt ? 'Day' : 'Night'); };
  onLanguageChange(renderThemeLabel);
  b.onclick=()=>{nt^=1;document.documentElement.dataset.theme=nt?'dark':'light';const themeColor=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');if(themeColor)themeColor.content=nt?'#08090a':'#efede8';b.setAttribute('aria-pressed',String(!!nt));renderThemeLabel();$('[data-s]').forEach(e=>{if(e.tagName!=='LI')img(e,+(e.dataset.s||"0"))});pjr()};
});
{const r=$1<HTMLAnchorElement>('.rot'),s=r.firstElementChild as SVGElement;let a=0,k=1;fx.push(dt=>{const target=r.matches(':hover,:focus-visible')?4:1;k+=(target-k)*(1-Math.exp(-dt*8));if(!RM){a=(a+dt*360/14*k)%360;s.style.transform=`rotate(${a}deg)`}})}
{
  const residences = [
    {
      title: "EWS Row Home",
      label: "EWS",
      subtitle: "A home of your own.",
      description: "Compact row homes, thoughtfully planned for essential family living.",
      details: [["484 sq ft", "built-up"], ["420 sq ft", "carpet area"], ["EWS", "row home"]],
      image: 29,
      icon: "M3 11l9-7 9 7v9H3z",
    },
    {
      title: "LIG Apartment",
      label: "LIG",
      subtitle: "G+3 low-rise living.",
      description: "A practical two-bedroom layout with distinct living, dining, kitchen and utility spaces.",
      details: [["645 sq ft", "unit size"], ["520 sq ft", "carpet area"], ["G+3", "low-rise"]],
      image: 28,
      icon: "M5 21V7h6v14M11 21V11h8v10M3 21h18",
    },
    {
      title: "Amenities",
      label: "Amenities",
      subtitle: "Every Moment, Enriched.",
      description: "Planned shared spaces include a park and jogging track, with a supermarket, mini theatre and health club.",
      details: [["Supermarket", "Daily needs"], ["Mini Theatre", "30-seater"], ["Health Club", "Wellness"]],
      image: 38,
      icon: "M3 21h18M5 8l7-4 7 4v13H5zM9 12h6M9 16h6",
    },
    {
      title: "Bungalow",
      label: "Bungalow",
      subtitle: "Your own bungalow. Your own world.",
      description: "Explore the bungalow concept, with spaces designed for privacy and outdoor living.",
      details: [["Private", "garden"], ["Open-plan", "living"], ["Pool", "terrace"]],
      image: 40,
      icon: "M3 20h18M5 20v-8l7-6 7 6v8M10 20v-5h4v5M17 9V5h2v6",
    },
  ];

  const tabs = $1<HTMLElement>("#residence-types .tb");
  const panel = $1<HTMLElement>("#residence-panel");
  const background = $1<SVGPathElement>("#residence-types .bm path");
  tabs.innerHTML = residences.map((residence, index) => `
    <button type="button" role="tab" id="t${index}" aria-controls="residence-panel" aria-label="${residence.title}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${residence.icon}"/></svg>
      <span>${residence.label}</span>
    </button>`).join("");

  const tabButtons = $<HTMLButtonElement>('[role="tab"]', tabs);
  const renderTabs = bindCopy(tabs);
  let renderPanel = () => {};
  let activeIndex = 0;
  let left = 0, right = 0, leftSpeed = 0, rightSpeed = 0;
  let targetLeft = 0, targetRight = 0, leftEase = .2, rightEase = .2;

  function updateTabBounds() {
    const button = tabButtons[activeIndex];
    targetLeft = button.offsetLeft;
    targetRight = button.offsetLeft + button.offsetWidth;
  }

  function selectResidence(index: number, immediate = false) {
    const movingRight = index > activeIndex;
    activeIndex = index;
    tabButtons.forEach((button, buttonIndex) => {
      const selected = buttonIndex === index;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });

    updateTabBounds();
    leftEase = movingRight ? .07 : .2;
    rightEase = movingRight ? .2 : .07;
    if (immediate || RM) {
      left = targetLeft;
      right = targetRight;
    }

    const residence = residences[index];
    panel.setAttribute("aria-labelledby", tabButtons[index].id);
    panel.innerHTML = `
      <div>
        <h3>${residence.title}.<br>${residence.subtitle}</h3>
        <p>${residence.description}</p>
        <dl>${residence.details.map(([value, label]) => `<div><dt>${value}</dt><dd>${label}</dd></div>`).join("")}</dl>
        <button class="pill" type="button" data-enq="${residence.title}" data-ev="residence_cta">Get price &amp; plan <span aria-hidden="true">→</span></button>
      </div>
      <div class="im" data-s="${residence.image}"></div>`;
    renderPanel = bindCopy(panel);
    img(panel.lastElementChild as HTMLElement, residence.image);
    panel.classList.remove("in");
    void panel.offsetWidth;
    panel.classList.add("in");
  }

  tabButtons.forEach((button, index) => button.addEventListener("click", () => selectResidence(index)));
  tabs.addEventListener("keydown", (event) => {
    const count = tabButtons.length;
    const index = {
      ArrowRight: (activeIndex + 1) % count,
      ArrowLeft: (activeIndex + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    selectResidence(index);
    tabButtons[index].focus();
  });

  fx.push((dt) => {
    const step = dt * 60;
    const damping = Math.pow(.72, step);
    leftSpeed = (leftSpeed + (targetLeft - left) * leftEase * step) * damping;
    rightSpeed = (rightSpeed + (targetRight - right) * rightEase * step) * damping;
    left += leftSpeed * step;
    right += rightSpeed * step;
    background.setAttribute("d",
      `M${left - 14} 56Q${left} 56 ${left} 42V24Q${left} 6 ${left + 18} 6H${right - 18}Q${right} 6 ${right} 24V42Q${right} 56 ${right + 14} 56Z`);
  });
  addEventListener("resize", () => {
    updateTabBounds();
    left = targetLeft;
    right = targetRight;
  });
  onLanguageChange(() => {
    renderTabs();
    renderPanel();
    updateTabBounds();
  });
  selectResidence(0, true);
  // The active tab can move when the web font finishes loading.
  void document.fonts.ready.then(updateTabBounds);
}
{const P: Array<[string,string,number]>=[['Educational University','A place for learning and growth.',23],['Hospital','Healthcare within easy reach.',24],['Clubhouse','A shared place to meet and unwind.',25],['Mini supermarket','Planned daily essentials, close to home.',26],['Gym','Planned health club and fitness space.',27]],ls=$1<HTMLOListElement>('.pjl'),cv=$1<HTMLCanvasElement>('.pjv canvas'),pv=$1<HTMLElement>('.pjv'),c=cv.getContext('2d')!,W=cv.width,H=cv.height,sm=document.createElement('canvas'),sc=sm.getContext('2d')!,ims:Record<string,HTMLImageElement>={};let cur=0,tg=-1,pf=0;ls.innerHTML=P.map((p,i)=>`<li><button class='pr' data-cur='view'><i>0${i+1}</i><b>${p[0]}</b><span>${p[1]}</span></button></li>`).join('');const rows=Array.from(ls.querySelectorAll<HTMLButtonElement>('.pr'));
const renderNearbyRows = bindCopy(ls);
const renderNearbyCaption = (index: number) => {
  const [name, description] = P[index].map((part) => translate(String(part)));
  $1('.pjc').textContent = `${name} — ${description}`;
  cv.setAttribute('aria-label', `${name}. ${description}`);
};
onLanguageChange(() => {
  renderNearbyRows();
  renderNearbyCaption(tg >= 0 ? tg : cur);
});
const dr=(m,b)=>{if(!m.complete||!m.naturalWidth)return;const w=Math.max(1,W/b|0),h=Math.max(1,H/b|0),iw=m.naturalWidth,ih=m.naturalHeight,s=Math.max(w/iw,h/ih),a=w/s,d=h/s;sm.width=w;sm.height=h;sc.drawImage(m,(iw-a)/2,(ih-d)/2,a,d,0,0,w,h);c.imageSmoothingEnabled=false;c.drawImage(sm,0,0,w,h,0,0,W,H)};const ld=i=>{const k=i+'-'+nt;if(!ims[k]){const m=new Image();m.onload=()=>{if(tg<0&&P[cur][2]==i)dr(m,1)};m.src=PHOTOS[i]?assetPath(PHOTOS[i]):scene(i).slice(5,-2);ims[k]=m}return ims[k]};pjr=()=>dr(ld(P[cur][2]),1);const pick=i=>{if(i==tg||(i==cur&&tg<0))return;tg=i;pf=0;rows.forEach((r,j)=>r.classList.toggle('on',j==i));renderNearbyCaption(i)};rows.forEach((r,i)=>{r.onclick=()=>pick(i);r.onfocus=()=>pick(i);r.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)pick(i)}});P.forEach(p=>ld(p[2]));rows[0].classList.add('on');renderNearbyCaption(0);fx.push(dt=>{if(tg<0)return;pf+=dt/(RM?.01:.9);const e=pf<.5?pf*2:Math.max(0,(1-pf)*2);if(pf>=.5)cur=tg;dr(ld(P[cur][2]),1+(Math.pow(e,1.5)*47|0));if(pf>=1){tg=-1;pjr()}});pv.onpointermove=e=>{const r=pv.getBoundingClientRect();cv.style.transform=`scale(1.06) translate(${((e.clientX-r.left)/r.width-.5)*-16}px,${((e.clientY-r.top)/r.height-.5)*-16}px)`};pv.onpointerleave=()=>cv.style.transform=''}
{
  const G: Array<[number,string,string]>=[
    [9,'Central park','park'],
    [3,'Clubhouse','clubhouse'],
    [8,'Jogging track','path'],
    [4,"Children’s play area",'play'],
    [5,'Multi-sports court','court']
  ],tc=$1('.tc'),dots=$1('.amenity-dots');
  tc.innerHTML=G.map((g,i)=>"<figure class='tk im' role='group' aria-roledescription='slide' aria-label='"+g[1]+"' data-s='"+g[0]+"' data-photo='"+g[2]+"'><figcaption><span>0"+(i+1)+" / 0"+G.length+"</span><b>"+g[1]+"</b></figcaption></figure>").join('');
  const ks=Array.from(tc.children) as HTMLElement[],N=ks.length;
  ks.forEach((e,i)=>img(e,G[i][0]));
  dots.innerHTML=G.map((g,i)=>"<button class='amenity-dot' type='button' aria-label='Show "+g[1]+"' aria-pressed='"+(i===0)+"'></button>").join('');
  const db=Array.from(dots.children) as HTMLButtonElement[];
  const renderSlides = bindCopy(tc);
  const renderDots = bindCopy(dots);
  onLanguageChange(() => {
    renderSlides();
    renderDots();
  });
  let p=0,target=0,springV=0,drag: {x:number;p:number;t:number;v:number}|null=null,moved=false,hover=false,focus=false,tm=0;
  const unit=()=>Math.max(1,ks[0].getBoundingClientRect().width*.86);
  const offset=(i,pos)=>{let d=i-pos;return ((((d+N/2)%N)+N)%N)-N/2};
  const go=n=>{target=n;tm=0};
  const step=d=>go(Math.round(p)+d);
  const pick=i=>go(Math.round(p+offset(i,p)));
  tc.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    drag={x:e.clientX,p,t:performance.now(),v:0};
    moved=false;springV=0;tm=0;
    tc.setPointerCapture(e.pointerId);
  };
  tc.onpointermove=e=>{
    if(!drag)return;
    const now=performance.now(),next=drag.p-(e.clientX-drag.x)/unit(),dt=Math.max(1,now-drag.t);
    if(Math.abs(e.clientX-drag.x)>6)moved=true;
    drag.v=drag.v*.6+((next-p)/dt)*1000*.4;
    drag.t=now;p=target=next;
  };
  const release=e=>{
    if(!drag)return;
    const g=drag;drag=null;
    if(!moved&&e.type!=='pointercancel'){
      const r=tc.getBoundingClientRect(),side=e.clientX-(r.left+r.width/2);
      if(Math.abs(side)>unit()/2)go(Math.round(p)+Math.sign(side));
      else go(Math.round(p));
    }else if(e.type==='pointercancel')go(Math.round(p));
    else go(Math.round(p+cl(g.v*.18,-3,3)));
    if(tc.hasPointerCapture(e.pointerId))tc.releasePointerCapture(e.pointerId);
  };
  tc.onpointerup=release;tc.onpointercancel=release;tc.onlostpointercapture=release;
  tc.onpointerenter=()=>{hover=true;tm=0};
  tc.onpointerleave=()=>{hover=false;tm=0};
  tc.addEventListener('focusin',()=>{focus=true;tm=0});
  tc.addEventListener('focusout',()=>{focus=false;tm=0});
  tc.onkeydown=e=>{
    if(e.key==='ArrowRight'){e.preventDefault();step(1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
    else if(e.key==='Home'){e.preventDefault();go(Math.round(p+offset(0,p)))}
    else if(e.key==='End'){e.preventDefault();go(Math.round(p+offset(N-1,p)))}
  };
  dots.addEventListener('focusin',()=>{focus=true;tm=0});dots.addEventListener('focusout',()=>{focus=false;tm=0});
  dots.onpointerenter=()=>{hover=true;tm=0};dots.onpointerleave=()=>{hover=false;tm=0};
  db.forEach((b,i)=>b.onclick=()=>pick(i));
  fx.push(dt=>{
    if(!RM&&!hover&&!focus&&!drag&&(tm+=dt)>=3)step(1);
    const frame=Math.min(dt,.05);
    if(drag||RM){p=target;springV=0}
    else{
      springV+=(target-p)*260*frame;
      springV*=Math.exp(-30*frame);
      p+=springV*frame;
      if(Math.abs(target-p)<.001&&Math.abs(springV)<.001){p=target;springV=0}
    }
    const w=ks[0].getBoundingClientRect().width||1;
    let active=((Math.round(p)%N)+N)%N;
    ks.forEach((e,i)=>{
      const d=offset(i,p),a=Math.abs(d),x=Math.sign(d)*(Math.min(a,1)*w*.86+Math.max(0,a-1)*w*.52);
      const z=-Math.min(3,a)*60,scale=1-.14*Math.min(1,a),tilt=-cl(d,-1,1)*40;
      const brightness=1-Math.min(.28,a*.14),blur=Math.max(0,Math.min(2.5,(a-.6)*1.6));
      e.style.transform="translate(-50%,-50%) translate3d("+x.toFixed(2)+"px,0,"+z.toFixed(1)+"px) rotateY("+tilt.toFixed(1)+"deg) scale("+scale.toFixed(3)+")";
      e.style.opacity=String(cl(3.4-a,0,1));
      e.style.filter=RM?"none":"brightness("+brightness.toFixed(2)+") blur("+blur.toFixed(2)+"px)";
      e.style.zIndex=String(100-Math.round(a*10));
      e.classList.toggle('is-current',a<.5);
      e.setAttribute('aria-current',a<.5?'true':'false');
    });
    db.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  });
}

{
  const dialog = $1<HTMLDialogElement>("#mp-viewer");
  const viewport = $1<HTMLElement>(".mp-viewport", dialog);
  const zoomIn = $1<HTMLButtonElement>(".mp-plus", dialog);
  const zoomOut = $1<HTMLButtonElement>(".mp-minus", dialog);
  let zoom = 1;

  function setZoom(next: number) {
    // Keep the same area of the plan in view as its dimensions change.
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
    zoom = next;
    viewport.style.setProperty("--zoom", String(zoom));
    viewport.classList.toggle("is-zoomed", zoom > 1);
    zoomOut.disabled = zoom === 1;
    zoomIn.disabled = zoom === 8;
    viewport.scrollLeft = x * viewport.scrollWidth - viewport.clientWidth / 2;
    viewport.scrollTop = y * viewport.scrollHeight - viewport.clientHeight / 2;
  }

  $1(".mp-sheet").onclick = () => {
    dialog.showModal();
    setZoom(1);
    if (viewport.clientWidth < 760) setZoom(2);
  };
  zoomIn.onclick = () => setZoom(zoom * 2);
  zoomOut.onclick = () => setZoom(zoom / 2);
  $1(".mp-fit", dialog).onclick = () => setZoom(1);
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };

  // Touch devices pan by scrolling the viewport natively.
  viewport.onpointerdown = event => {
    if (zoom === 1 || event.pointerType !== "mouse" || event.button !== 0) return;
    viewport.setPointerCapture(event.pointerId);
    const startX = event.clientX + viewport.scrollLeft;
    const startY = event.clientY + viewport.scrollTop;
    viewport.onpointermove = move => {
      viewport.scrollLeft = startX - move.clientX;
      viewport.scrollTop = startY - move.clientY;
    };
  };
  viewport.onlostpointercapture = () => { viewport.onpointermove = null; };
}

startPre();
}
