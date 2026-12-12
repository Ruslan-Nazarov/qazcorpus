import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {evidenceByStudy,historicalByStudy,sourceMetadata} from "../expression-evidence.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const html=read("index.html"), grammar=read("grammar-editorial.html");
const extract=(s,re)=>{const m=s.match(re);if(!m)throw Error("Missing data source");return JSON.parse(m[1])};
const corpus=extract(html,/<script id="seed" type="application\/json">([\s\S]*?)<\/script>/);
const editorial=extract(grammar,/<script[^>]*id="knowledge"[^>]*>([\s\S]*?)<\/script>/);
if(!Array.isArray(corpus)||!corpus.length||!editorial.cards?.length||!editorial.topics?.length)throw Error("Empty data");
const revision=createHash("sha256").update(JSON.stringify([corpus,editorial])).digest("hex").slice(0,16);
const data={corpus,editorial:{topics:editorial.topics,sentences:editorial.sentences,cards:editorial.cards,sources:editorial.sources},revision};
writeFileSync(new URL("./generated.mjs",import.meta.url),"export default "+JSON.stringify(data)+";\n");
mkdirSync(new URL("./public/",import.meta.url),{recursive:true});
for(const p of ["corpus-open.html","grammar-editorial.html","nature-explorer-v06.js","expression.html","expression-data.mjs","expression-evidence.mjs"])copyFileSync(new URL("../"+p,import.meta.url),new URL("./public/"+p,import.meta.url));
const byRecord=new Map(corpus.map(s=>[s.id,s]));
const evidenceRecords={};for(const ref of [...evidenceByStudy.flat(),...historicalByStudy]){const s=byRecord.get(ref.id);if(!s||!sourceMetadata[ref.document]||!s.text.toLowerCase().includes(ref.match.toLowerCase()))throw Error("Unverified evidence: "+ref.id);evidenceRecords[ref.id]={id:s.id,text:s.text,tokens:s.tokens.map(t=>({id:t[0],form:t[1],lemma:t[2],upos:t[3],features:t[4],head:t[5],deprel:t[6]}))};}
writeFileSync(new URL("./public/expression-evidence-records.mjs",import.meta.url),"// UD Kazakh-KTB r2.18 · CC BY-SA 4.0\nexport const evidenceRecords="+JSON.stringify(evidenceRecords)+";\n");
const old="Поисковое ядро работает в браузере. Локальные HTTP API и MCP испытаны; публичный шлюз и MCP пока не развёрнуты. Внешние источники доступны по ссылкам, автоматическое подключение отключено.";
if(!html.includes(old)||!html.includes("<h2>API / MCP</h2>"))throw Error("Resources section changed: review integration");
const cloud=html.replace('<script src="nature-explorer-v06.js?v=07"></script>','<script src="nature-explorer-v06.js?v=07"></script><script>document.addEventListener("DOMContentLoaded",()=>{const app=document.getElementById("app");if(!app)return;const add=()=>{if(location.hash!=="#nature"||app.querySelector("[data-expression-entry]"))return;const a=document.createElement("a");a.href="./expression.html";a.dataset.expressionEntry="1";a.className="action";a.textContent=document.documentElement.lang==="kk"?"Ойыңызды қазақша қалай жеткізесіз?":"Что вы хотите выразить?";app.prepend(a)};new MutationObserver(add).observe(app,{childList:true});add()})</script>').replace(old,"Локальные функции сохранены. Откройте шлюз для проверки текущего состояния API и поиска на сервере. Оригинальный корпус пока не подключён.")
.replace("Іздеу ядросы браузерде жұмыс істейді. Жергілікті HTTP API және MCP сыналды, жалпыға қолжетімді шлюз әлі іске қосылмаған. Сыртқы дереккөздер сілтемелер арқылы ашылады.","API күйін тексеру және серверден іздеу үшін шлюзді ашыңыз. Түпнұсқа корпус әзірге қосылмаған.")
.replace("<h2>API / MCP</h2>",'<h2>API / MCP</h2><p><a href="/gateway.html" style="color:inherit;text-decoration:underline">Рабочий шлюз · API / MCP ↗</a></p>');
writeFileSync(new URL("./public/index.html",import.meta.url),cloud.replace('Рабочий шлюз · API / MCP ↗</a></p>','Рабочий шлюз · API / MCP ↗</a></p><p><a href="/gateway.html#parallel" style="color:inherit;text-decoration:underline">Параллельные тексты · Tatoeba ↗</a></p><p><a href="/gateway.html#dictionary" style="color:inherit;text-decoration:underline">Казахский словарь · Wiktionary ↗</a></p><p><a href="/gateway.html#entities" style="color:inherit;text-decoration:underline">Имена и сущности · KazNERD ↗</a></p><p><a href="/gateway.html#sources" style="color:inherit;text-decoration:underline">Реестр источников и покрытия ↗</a></p>'));
copyFileSync(new URL("./gateway.html",import.meta.url),new URL("./public/gateway.html",import.meta.url));
console.log(JSON.stringify({revision,sentences:corpus.length,tokens:corpus.reduce((n,s)=>n+s.tokens.length,0),topics:editorial.topics.length,cards:editorial.cards.length}));
