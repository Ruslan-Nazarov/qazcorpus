// Assemble the same site shell for all primary sections. The original index remains
// the source of the design tokens, brand, ornament, navigation and legacy tools.
export const destinations={nature:"./expression.html",practice:"./research-workspace.html#literacy",culture:"./research-workspace.html#culture",research:"./research-workspace.html#lab",resources:"./research-workspace.html#ai"};
const labels={nature:["Природа языка","Тіл табиғаты"],practice:["Грамотность","Сауаттылық"],culture:["Язык и культура","Тіл және мәдениет"],research:["Исследования","Зерттеулер"],resources:["Ресурсы / ИИ","Ресурстар / ЖИ"]};
const tabs={practice:"literacy",culture:"culture",research:"lab",resources:"ai"};
const safe=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;");
const sharedStyle=`
/* Site-wide identity: original QazCorpus sky blue and gold, typography and ornament. */
:root{--accent:#007a96;--muted:#585750;--white:#fffdf8}
body{background:var(--paper);color:var(--ink);font:16px/1.5 var(--sans)}
header.wrap,footer.wrap,main.wrap{max-width:1500px;margin:auto}
header.mast{border-bottom:0;justify-content:space-between;flex-wrap:wrap}
header.mast a.brand{font-size:15px;font-weight:800;line-height:1.16}
header.mast a:not(.brand){font-size:14px;font-weight:400;color:inherit}
header.mast .brand svg{width:46px;height:46px}
header.mast .lang,header.mast .menu{border:0;background:transparent}
main.wrap{padding-top:30px!important;padding-bottom:56px!important}
.workspace-inner{max-width:1120px;margin:0 auto;min-width:0}
.workspace-inner h1{font:400 clamp(35px,5vw,64px)/1.06 var(--serif);letter-spacing:-.04em}
.workspace-inner h2{font:400 clamp(23px,3vw,32px)/1.2 var(--serif);letter-spacing:-.025em}
.workspace-inner p{margin:8px 0}.workspace-inner .titleband{padding:0 0 14px}
.workspace-inner .titleband h1{margin:0}.workspace-inner .ornline{margin:10px 0}
.workspace-inner .panel{border-radius:0;border:1px solid var(--line);background:var(--white);padding:clamp(16px,3vw,26px);min-width:0}
.workspace-inner button,.workspace-inner select,.workspace-inner input,.workspace-inner textarea{border-radius:0}
.workspace-inner button.primary{background:var(--gold);border-color:var(--gold);color:var(--ink);font-weight:700}
.workspace-inner button.active,.workspace-inner button[aria-pressed=true]{background:var(--gold);border-color:#b48b14;color:var(--ink)}
.workspace-inner a{color:#00566b}.workspace-inner .affix{color:#a73b0d}
.workspace-inner .morph button{background:#fff3cf}.workspace-inner .morph button:first-child{background:#e4f4f7}
.workspace-inner .morph button.active{background:var(--gold)}
.workspace-inner .sentence{font-family:var(--serif);letter-spacing:-.025em;overflow-wrap:anywhere;font-size:clamp(27px,4vw,44px)}
.workspace-inner .sentence.compact{font-size:clamp(20px,3vw,28px)}
.workspace-inner .sentence button.active{background:var(--gold);color:var(--ink)}
.workspace-inner .sentence button{padding:4px 6px;border:0;line-height:1.3}
.workspace-inner .switch input:checked{background:#007a96}
.workspace-inner #study{background:var(--blue);border:0;padding:clamp(18px,3vw,32px)}.workspace-inner #study .panel{background:var(--white)}
.workspace-inner #study .tag,.workspace-inner #study small{color:#203c44}
.workspace-inner #word{background:#fffdf8;border-top:5px solid var(--gold)}
.workspace-inner #extra{border-top:5px solid var(--blue)}
.workspace-inner .entry-panel{background:var(--gold);padding:clamp(14px,2vw,24px);margin:0 0 16px}
.workspace-inner .entry-panel label{font-weight:700;display:block;margin-bottom:8px}
.workspace-inner .entry-panel button.primary{background:var(--ink);color:white;border-color:var(--ink)}
.workspace-inner .entry-panel #query{background:var(--white);flex:1;min-width:0;width:auto}
.workspace-inner .entry-panel select{max-width:100%}
.workspace-inner .entry-panel .muted{color:#443b23}
.workspace-inner .tools-strip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px;justify-content:space-between}
.workspace-inner .tools-strip a{font-size:14px}
.workspace-inner .tools-strip button{padding:7px 12px}
.workspace-inner #intro{margin:0 0 18px}
.workspace-inner #workspace>.panel:first-child{border-top:6px solid var(--blue)}
.workspace-inner #workspace>.panel:nth-child(2){border-top:6px solid var(--gold)}
.workspace-inner .stat{border-color:var(--blue)}
.workspace-inner .barline i{background:#007a96}
.workspace-inner .case-list button{padding:12px;background:#fffdf8}
.workspace-inner .case-list button[aria-pressed=true]{background:var(--gold)}
.workspace-inner #ai-output{max-width:100%;overflow-wrap:anywhere;white-space:pre-wrap}
.workspace-inner .graph svg{min-width:0}
.workspace-inner .row{min-width:0}
.workspace-inner .sentence{min-width:0}
@media(max-width:650px){header.mast a.brand{font-size:12px}header.mast .brand svg{width:35px;height:35px}.workspace-inner .entry-panel form{gap:6px}.workspace-inner .entry-panel #query{flex-basis:100%}.workspace-inner .tools-strip{gap:8px}.workspace-inner .titleband h1{font-size:clamp(32px,8vw,45px)}}
`;
export function shellPage(original, page, kind){
 const originalCss=original.match(/<style>([\s\S]*?)<\/style>/)?.[1];
 const header=original.match(/<header class="wrap mast">[\s\S]*?<\/header>/)?.[0];
 const footer=original.match(/<footer class="wrap">[\s\S]*?<\/footer>/)?.[0];
 if(!originalCss||!header||!footer)throw Error("Original shell unavailable");
 const nav=Object.entries(destinations).map(([k,url])=>'<a href="'+url+'" data-section="'+k+'" '+(tabs[k]?'data-tab="'+tabs[k]+'"':'')+'>'+labels[k][0]+'</a>').join("");
 const aboutNav='<a id="about-nav" href="./about.html">О проекте</a>';
 const shell=header.replace('href="#home"','href="./index.html#home"').replace('<nav id="nav" class="topnav"></nav>','<nav id="nav" class="topnav">'+nav+aboutNav+'</nav>');
 const foot=footer.replace('<a href="#resources">API · MCP</a>','<a href="./publications.html">Публикации / Жарияланымдар</a> &nbsp; · &nbsp; <a href="#resources">API · MCP</a>').replace('href="#resources"','href="./research-workspace.html#ai"').replace('<span id="disclaimer"></span>','<span id="disclaimer">Независимая демонстрационная концепция · не официальный ресурс</span>');
 const ornament='<div class="ornline"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 1Q3 12 15 15Q27 12 15 1M15 29Q3 18 15 15Q27 18 15 29M1 15Q12 3 15 15Q12 27 1 15M29 15Q18 3 15 15Q18 27 29 15" stroke="currentColor" fill="none" stroke-width="1.3"/></svg></div>';
 const title=(id,label)=>'<div class="titleband"><div><h1 id="'+id+'">'+label+'</h1>'+ornament+'</div><div class="accent" aria-hidden="true"></div></div>';
 const toolLink='<a id="legacy-tools" href="./index.html?tools=1#'+(kind==="nature"?"nature":"research")+'">Дополнительные инструменты</a>';
 let p=page.replace(/<style>([\s\S]*?)<\/style>/,(_m,css)=>'<style>'+originalCss+'\n'+css.replace(/:root\{[^}]*\}/,"")+'\n'+sharedStyle+'</style>');
 p=p.replace(/<header>[\s\S]*?<\/header>/,shell+'<div class="headerline"></div>').replace(/<footer>[\s\S]*?<\/footer>/,foot).replace('<main>','<main class="wrap"><div class="workspace-inner">').replace('</main>','</div></main>');
 if(kind==="nature"){
  p=p.replace('<div id="saved" hidden class="panel"></div><h1>Что вы хотите выразить?</h1>',''+title("section-title","Природа языка")+'<div class="tools-strip"><div class="row"><button id="history">История</button><button id="favorites">Избранное</button></div>'+toolLink+'</div><div id="saved" hidden class="panel"></div><div class="entry-panel"><label for="query" id="entry-label">Что вы хотите выразить?</label>');
  p=p.replace('<select id="examples"></select>','<select id="examples"></select></div>');
  p=p.replace('placeholder="Напишите предложение"','placeholder="Напишите предложение"');
  p=p.replace('Демонстрация: 15 подготовленных исследований. Свободная генерация не подключена.','15 подготовленных исследований. Для других слов и предложений доступен поиск по корпусу.');
  p=p.replace('else $("notice").textContent="Для этого предложения исследование ещё не подготовлено. Выберите один из 15 примеров; произвольная генерация не подключена."','else {const a=document.createElement("a");a.href="./index.html?tools=1&word="+encodeURIComponent($("query").value.trim())+"#nature";a.textContent="Исследовать в корпусе";$("notice").replaceChildren("Подготовленного исследования нет. ",a);$("legacy-tools").href=a.href}');
  p=p.replace('visit(Number.isInteger(requested)&&requested>=0&&requested<studies.length?requested:0);','visit(Number.isInteger(requested)&&requested>=0&&requested<studies.length?requested:0);const initialQuery=new URLSearchParams(location.search).get("q");if(initialQuery){$("query").value=initialQuery.slice(0,240);$("search").requestSubmit()}');
 }else{
  p=p.replace(/<nav class="row" aria-label="Разделы">[\s\S]*?<\/nav><h1 id="heading"><\/h1>/,title("heading","")+'<div class="tools-strip">'+toolLink+'</div>');
  p=p.replace('history.replaceState(null,"","#"+name);','history.replaceState(null,"","#"+name);const section=({literacy:"practice",culture:"culture",lab:"research",ai:"resources"})[name];$("legacy-tools").href="./index.html?tools=1#"+section;document.querySelectorAll("[data-section]").forEach(a=>{if(a.dataset.section===section)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});');
  p=p.replace('const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.tab)choose(d.tab);','const b=e.target.closest("button,a[data-tab]");if(!b)return;const d=b.dataset;if(d.tab){e.preventDefault();choose(d.tab);document.getElementById("nav").classList.remove("open");document.getElementById("menu").setAttribute("aria-expanded","false");window.scrollTo(0,0)}');
  p=p.replace('choose(location.hash.slice(1)||"literacy");','window.addEventListener("hashchange",()=>choose(location.hash.slice(1)||"literacy"));choose(location.hash.slice(1)||"literacy");');
  p=p.replace('href="./index.html#research"','href="./index.html?tools=1#research"');
 }
 // Exactly the original brand and nav, with the original language preference.
 const boot='<script>(()=>{const labels='+JSON.stringify(labels)+';let lang="ru";try{lang=localStorage.getItem("qz-language")||"ru"}catch{}const sync=()=>{document.querySelectorAll("[data-section]").forEach(a=>a.textContent=labels[a.dataset.section][lang==="kk"?1:0]);const l=document.getElementById("lang");l.innerHTML=lang==="kk"?"<u>ҚАЗ</u> / РУС":"ҚАЗ / <u>РУС</u>";document.getElementById("disclaimer").textContent=lang==="kk"?"Тәуелсіз демонстрациялық тұжырымдама · ресми ресурс емес":"Независимая демонстрационная концепция · не официальный ресурс";const about=document.getElementById("about-nav");if(about){about.textContent=lang==="kk"?"Жоба туралы":"О проекте";about.href=lang==="kk"?"./about-kk.html":"./about.html"};const a=document.getElementById("legacy-tools");if(a)a.textContent=lang==="kk"?"Қосымша құралдар":"Дополнительные инструменты";const h=document.getElementById("section-title");if(h)h.textContent=labels.nature[lang==="kk"?1:0];const e=document.getElementById("entry-label");if(e)e.textContent=lang==="kk"?"Нені жеткізгіңіз келеді?":"Что вы хотите выразить?"};const m=document.getElementById("menu"),n=document.getElementById("nav");m.onclick=()=>m.setAttribute("aria-expanded",String(n.classList.toggle("open")));document.getElementById("lang").onclick=()=>{lang=lang==="kk"?"ru":"kk";try{localStorage.setItem("qz-language",lang)}catch{}sync()};'+(kind==="nature"?'n.querySelector("[data-section=nature]").setAttribute("aria-current","page");':'')+'sync()})();</script>';
 return p.replace("</body>",boot+"</body>");
}
export function integrateIndex(html){
 const anchor='app.innerHTML=renderers[route]();';
 if(!html.includes(anchor))throw Error("Missing index renderer");
 const routing='const primaryRoutes='+JSON.stringify(destinations)+';const legacyView=new URLSearchParams(location.search).get("tools")==="1";';
 html=html.replace("function render(){",routing+'\nfunction render(){if(primaryRoutes[route]&&!legacyView){location.replace(primaryRoutes[route]);return;}');
 // Existing in-section tools remain available. Site navigation always returns to the primary sections.
 html=html.replace("'<a href=\"#'+k+'\"", "'<a href=\"'+(primaryRoutes[k]||('#'+k))+'\"");
 // Home search carries the user input to the new primary research workspace; unprepared queries can use corpus search.
 html=html.replace('if(route==="home"){nStart(q);return}','if(route==="home"){location.href="./expression.html?q="+encodeURIComponent(q);return}');
 // Main mosaic links are navigation, not intermediary buttons.
 const start=html.indexOf("function home(){"),end=html.indexOf("\n\nlet nq=",start);
 if(start<0||end<0)throw Error("Home renderer missing");
 let home=html.slice(start,end);for(const [route,url] of Object.entries(destinations))home=home.replaceAll('href="#'+route+'"','href="'+url+'"');
 html=html.slice(0,start)+home+html.slice(end);
 // Add the standalone project description without changing any renderer or route.
 html=html.replace('label(k)+\'</a>\').join("");$("disclaimer")','label(k)+\'</a>\').join("")+\'<a href="\'+tr("./about.html","./about-kk.html")+\'">\'+tr("О проекте","Жоба туралы")+\'</a>\';$("disclaimer")');
 if(!html.includes('tr("О проекте","Жоба туралы")'))throw Error("About navigation not integrated");
 // Publication catalogue: footer link, no additional route or menu crowding.
 html=html.replace('<a href="#resources">API · MCP</a>','<a href="./publications.html">Публикации / Жарияланымдар</a> &nbsp; · &nbsp; <a href="#resources">API · MCP</a>');
 // Header brand always returns to the real home, clearing the tools flag.
 html=html.replace('class="brand" href="#home"','class="brand" href="./index.html#home"');
 return html;
}
