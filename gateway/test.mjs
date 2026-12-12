import test from "node:test";
import assert from "node:assert/strict";
import data from "./generated.mjs";
import {makeCore} from "./core.mjs";
import worker from "./worker.mjs";
import {searchParallel,searchParallelSnapshot} from "./external.mjs";
const core=makeCore(data),base="https://qazcorpus.example",env={ASSETS:{fetch:()=>new Response("site")}};
const get=path=>worker.fetch(new Request(base+path),env);
const rpc=(m,extra={})=>worker.fetch(new Request(base+"/mcp",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream",...extra},body:JSON.stringify(m)}),env);
test("source counts and records",()=>{const c=core.catalogue();assert.equal(c.scope.sentences,data.corpus.length);assert.equal(c.editorial.cards,data.editorial.cards.length);assert.equal(new Set(data.corpus.map(s=>s.id)).size,data.corpus.length);for(const s of data.corpus)assert.equal(core.call("get_context",{id:s.id}).sentence.text,s.text)});
test("search with same-token filters and counts",()=>{const x=core.call("search_corpus",{pos:"VERB",feature:"Tense=Past",limit:20});assert.ok(x.total>0);for(const r of x.results){const s=data.corpus.find(z=>z.id===r.id);for(const id of r.matchTokenIds){const t=s.tokens.find(t=>t[0]===id);assert.equal(t[3],"VERB");assert.ok(t[4].split("|").includes("Tense=Past"))}}assert.equal(core.call("get_statistics",{pos:"VERB",feature:"Tense=Past"}).matchedSentences,x.total);assert.equal(core.call("search_corpus",{q:"zzzznotkazakh"}).total,0);assert.throws(()=>core.call("search_corpus",{limit:10000}));assert.throws(()=>core.call("search_corpus",{q:"x",limit:21}));assert.throws(()=>core.call("search_corpus",{q:"x",unknown:true}))});
test("all editorial cards and topics",()=>{for(const c of data.editorial.cards)assert.equal(core.call("get_word_analysis",{id:c.tokenId}).card.tokenId,c.tokenId);for(const t of data.editorial.topics)assert.equal(core.call("get_grammar_concept",{id:t.id}).topic.id,t.id)});
test("HTTP route, CORS, static fallback",async()=>{assert.equal((await get("/")).status,200);assert.equal((await get("/api/health")).status,200);assert.equal((await get("/api/v1/search?q=кітап")).status,200);assert.equal((await get("/api/v1/search")).status,400);assert.equal((await get("/api/v1/search?q=a&limit=999")).status,400);assert.equal((await get("/api/v1/context?id=unknown")).status,404);assert.equal((await worker.fetch(new Request(base+"/api/health",{headers:{Origin:"https://evil.example"}}),env)).status,403);assert.equal((await worker.fetch(new Request(base+"/api/health",{method:"POST"}),env)).status,405)});
test("MCP negotiation and identical result",async()=>{const m={jsonrpc:"2.0",id:1};let r=await rpc({...m,method:"initialize",params:{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"test",version:"1"}}});assert.equal((await r.json()).result.protocolVersion,"2025-11-25");assert.equal((await rpc({jsonrpc:"2.0",method:"notifications/initialized"})).status,202);r=await rpc({...m,method:"tools/list"});assert.equal((await r.json()).result.tools.length,20);const args={q:"кітап"};r=await rpc({...m,method:"tools/call",params:{name:"search_corpus",arguments:args}});const j=await r.json();assert.deepEqual(j.result.structuredContent,await(await get("/api/v1/search?q=кітап")).json());assert.equal((await rpc({...m,method:"tools/call",params:{name:"search_corpus",arguments:{}}})).status,200);assert.equal((await rpc({...m,method:"ping"},{"MCP-Protocol-Version":"nonsense"})).status,400);assert.equal((await get("/mcp")).status,405);assert.equal((await rpc({...m,method:"ping"},{Origin:"https://evil.example"})).status,403)});

test("external source contract, direct links and attribution",async()=>{const good={id:10,text:"кітап",lang:"kaz",license:"CC BY 2.0 FR",owner:"example",is_unapproved:false,translations:[{id:11,text:"книга",lang:"rus",license:"CC BY 2.0 FR",owner:"translator",is_direct:true},{id:12,text:"книга",lang:"rus",license:"CC BY 2.0 FR",owner:"other",is_direct:false},{id:13,text:"книга",lang:"rus",license:"unknown",owner:"other",is_direct:true}]};const d=await searchParallel({q:"кітап"},async u=>{const a=new URL(u);assert.equal(a.hostname,"api.tatoeba.org");assert.equal(a.searchParams.get("trans:is_direct"),"yes");return Response.json({data:[good,{...good,id:14,owner:null}],paging:{total:2}})});assert.equal(d.returned,1);assert.equal(d.results[0].translations.length,1);assert.equal(d.results[0].translations[0].author,"translator");await assert.rejects(searchParallel({q:"a",language:"eng",target:"rus"}));await assert.rejects(searchParallel({q:"a",limit:11}));await assert.rejects(searchParallel({q:"a"},async()=>new Response("",{status:429})));assert.equal((await get("/api/v1/sources")).status,200)});

test("snapshot search retains direct links and correct denominator",async()=>{const data={kaz:{10:["кітап","a","date"],20:["кітап емес","b","date"]},other:{11:["книга","c","date"]},links:[[10,11],[20,11]]};const manifest={snapshotFetchedAt:"fixture",pairs:{rus:{directLinks:2}}};const assets={fetch:r=>Promise.resolve(Response.json(r.url.includes("manifest")?manifest:data))};const a=await searchParallelSnapshot({q:"кітап",limit:1},assets,base);assert.equal(a.total,2);assert.equal(a.returned,1);assert.equal(a.results[0].translations[0].sourceId,11);const b=await searchParallelSnapshot({q:"книга",language:"rus",target:"kaz"},assets,base);assert.equal(b.total,1);assert.equal(b.results[0].translations.length,2)});

test("dictionary exact lookup and attribution",async()=>{const {lookupDictionary}=await import("./dictionary.mjs");const fixture={"кітап":[{word:"кітап",pos:"noun",senses:[{glosses:["fixture"]}],forms:[{form:"кітаптар"}]}]};const assets={fetch:r=>Promise.resolve(Response.json(r.url.includes("manifest")?{license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",distinctLookupKeys:1,entries:1,senseRecords:1}:fixture))};const d=await lookupDictionary({word:"КІТАП"},assets,base);assert.equal(d.total,1);assert.equal(d.entries[0].word,"кітап");assert.ok(d.entries[0].historyUrl.includes("action=history"));assert.equal((await lookupDictionary({word:"unknown"},assets,base)).total,0);await assert.rejects(lookupDictionary({word:"кітап",limit:99},assets,base))});

test("KazNERD indexed search and official inventory",async()=>{const {searchNER}=await import("./ner.mjs");const {officialInventory}=await import("./official-inventory.mjs");const manifest={chunkSize:128,sentences:2,labels:["LOCATION"],limitations:["fixture"],split:"test"};const assets={fetch:r=>Promise.resolve(Response.json(r.url.includes("manifest")?manifest:r.url.includes("index-")?{"entity:location":{total:2,ids:[0,1]}}:[{id:"kaznerd:test:1",tokens:[["Атырау","B-LOCATION"]]},{id:"kaznerd:test:2",tokens:[["Алматы","B-LOCATION"]]}]))};const d=await searchNER({q:"LOCATION",mode:"entity",limit:1},assets,base);assert.equal(d.total,2);assert.equal(d.results[0].tokens[0][1],"B-LOCATION");assert.equal(d.returned,1);assert.equal(officialInventory.filter(x=>x.kind==="subcorpus").length,23);assert.equal(officialInventory.filter(x=>x.kind==="tool").length,20);assert.ok(officialInventory.every(x=>x.integration==="not_connected"));assert.equal((await(await get("/api/v1/sources")).json()).officialInventory.length,43)});

test("form observations preserve source ambiguity and unknown forms",async()=>{const t=data.corpus.flatMap(s=>s.tokens).find(t=>t[3]!=="PUNCT");const args={q:t[1],mode:"form"};const d=core.call("get_form_observations",args);assert.equal(d.status,"attested");assert.equal(d.matchedTokens,core.call("search_corpus",args).matchedTokens);assert.ok(d.observations.every(x=>x.examples.length&&x.count>0));assert.equal(d.productiveAnalysis.status,"not_connected");assert.equal(core.call("get_form_observations",{q:"zzzznotkazakh"}).status,"not_attested");assert.throws(()=>core.call("get_form_observations",{q:"x",mode:"text"}));assert.deepEqual(await(await get("/api/v1/observations?"+new URLSearchParams(args))).json(),d);const r=await rpc({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"get_form_observations",arguments:args}});assert.deepEqual((await r.json()).result.structuredContent,d)});

test("bounded morphology contract",async()=>{const {makeMorphology}=await import("./morphology.mjs");const run=makeMorphology(async()=>({source:{id:"fixture"},transducer:{lookup:q=>q==="кітап"?[{output:"кітап<n><nom>",weight:0}]:[]}}));assert.equal((await run("analyze",{q:"кітап"})).results[0].output,"кітап<n><nom>");assert.equal((await run("analyze",{q:"unknown"})).results.length,0);await assert.rejects(run("generate",{q:"invalid"}));assert.equal((await get("/api/v1/morphology/analyze?q=кітап")).status,503)});

test("sentence-led research data and publication",async()=>{
 const {studies,forms,paradigms,tokenize,isWord,norm}=await import("../expression-data.mjs");
 const {readFileSync}=await import("node:fs");const {Script}=await import("node:vm");
 assert.equal(studies.length,15);assert.equal(new Set(studies.map(s=>norm(s.q))).size,15);
 let total=0;for(const s of studies){assert.ok(s.v.length>=2);assert.equal(s.v[0].relation,"base");for(const v of s.v){assert.ok(v.note&&["base","near","related"].includes(v.relation));assert.ok(tokenize(v.text).filter(isWord).length>=2);total++}}
 assert.equal(total,33);
 for(const [form,parts] of Object.entries(forms))assert.equal(parts.map(p=>p[0]).join(""),form);
 for(const [form,p] of Object.entries(paradigms)){assert.ok(p.rows.length>=4);assert.ok(p.rows.some(r=>r[1]+r[2]===form))}
 const html=readFileSync(new URL("./public/expression.html",import.meta.url),"utf8");
 const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
 new Script(script.replace(/^\s*import[^;]+;/gm,""),{filename:"expression-ui.js"});
 assert.ok(html.includes('id="compare" type="checkbox"'));assert.ok(!html.includes('id="compare" type="checkbox" checked'));
 const home=readFileSync(new URL("./public/index.html",import.meta.url),"utf8");assert.ok(home.includes('href="./expression.html"'));assert.ok(!home.includes("data-expression-entry"));assert.ok(!home.includes("data-research-workspace"));assert.ok(html.includes('class="wrap mast"'));assert.ok(html.includes('--blue:#70c7db;--gold:#f5c333'));
 assert.ok(readFileSync(new URL("./public/expression-data.mjs",import.meta.url),"utf8").includes("export const studies"));
});

test("all sentence-led studies have complete lexical coverage and grounded editorial links",async()=>{
 const {studies,lexicon,forms,paradigms,tokenize,isWord,norm,classExamples}=await import("../expression-data.mjs");
 const topics=new Set(data.editorial.topics.map(t=>t.id));
 let tokenCount=0,variantCount=0;
 for(const s of studies)for(const v of s.v){variantCount++;assert.ok(v.ru&&v.focus&&v.explanation&&v.status==="editorial_review_pending");assert.ok(v.topics.length&&v.topics.every(t=>topics.has(t)));assert.ok(v.terms.length&&v.links.length);
  for(const w of tokenize(v.text).filter(isWord)){tokenCount++;assert.ok(lexicon[norm(w)],"Missing word card: "+w)}
  for(const [a,b,label] of v.links){assert.ok(label&&norm(v.text).includes(norm(a))&&norm(v.text).includes(norm(b)),"Broken link: "+v.text)}
 }
 assert.equal(variantCount,33);assert.equal(tokenCount,162);
 assert.equal(Object.keys(lexicon).length,116);
 for(const [word,e] of Object.entries(lexicon)){assert.ok(e.pos&&e.lemma&&e.meaning&&e.topics.every(t=>topics.has(t)));assert.equal(e.parts.map(p=>p.piece).join(""),word);if(e.status==="editorial_segmentation")assert.ok(forms[word]);}
 for(const [word,p] of Object.entries(paradigms)){assert.ok(lexicon[word]);assert.ok(p.rows.some(r=>r[1]+r[2]===word));}
 for(const id of Object.keys(classExamples))assert.ok(topics.has(id));
});

test("all 15 studies have verified evidence, dated references and targeted links",async()=>{
 const {evidenceByStudy,historicalByStudy,sourceMetadata,researchLinks}=await import("../expression-evidence.mjs");
 const {evidenceRecords}=await import("./public/expression-evidence-records.mjs");
 const byId=new Map(data.corpus.map(s=>[s.id,s]));
 assert.equal(evidenceByStudy.length,15);assert.equal(historicalByStudy.length,15);
 assert.equal(researchLinks.length,15);assert.ok(evidenceByStudy.every(x=>x.length===3));
 const refs=[...evidenceByStudy.flat(),...historicalByStudy];assert.equal(refs.length,60);
 for(const r of refs){const s=byId.get(r.id),record=evidenceRecords[r.id];assert.ok(s&&record&&sourceMetadata[r.document]);assert.equal(record.text,s.text);assert.equal(record.tokens.length,s.tokens.length);assert.ok(s.text.toLowerCase().includes(r.match.toLowerCase()));assert.ok(r.note&&r.relation)}
 for(const r of historicalByStudy){const m=sourceMetadata[r.document];assert.ok(m.year&&m.dateSource&&m.dateKind)}
 for(let i=0;i<15;i++){assert.ok(researchLinks[i].length===3);assert.ok(researchLinks[i].every(n=>Number.isInteger(n)&&n>=0&&n<15&&n!==i));}
 assert.equal(new Set(refs.map(r=>r.id)).size,48);
});

test("research catalogue and editorial provenance for all sections",async()=>{
 const {makeResearch}=await import("./research.mjs");const r=makeResearch(data);
 const c=r.call("get_research_catalogue");assert.deepEqual(c.sections,{expression:15,literacy:12,culture:12});assert.equal(c.corpus.nonPunctuationTokens,8440);
 for(const kind of ["expression","literacy","culture"]){for(const i of r.call("list_research_knowledge",{kind}).items){const d=r.call("get_research_knowledge",{kind,id:i.id});assert.equal(d.readOnly,true);if(kind==="culture")assert.equal(d.record.id,i.recordId);if(kind==="expression")assert.ok(d.words.length&&d.evidence.length===3&&d.historical.record.id)}}
 const x=r.call("inspect_literacy_patterns",{text:"мектепқа, қалаге, мектепқалар"});assert.equal(x.matches.length,2);assert.equal(x.matches[0].suggested,"мектепке");
 assert.throws(()=>r.call("inspect_literacy_patterns",{text:"x".repeat(501)}));assert.throws(()=>r.call("get_research_knowledge",{kind:"culture",id:"missing"}));
});
test("sample analysis denominators and exact API/MCP parity",async()=>{
 const {makeResearch}=await import("./research.mjs");const r=makeResearch(data),a=r.call("analyze_corpus_sample",{q:"кітап",limit:50});
 assert.equal(a.matchedTokens,4);assert.equal(a.forms.reduce((n,x)=>n+x.count,0),a.matchedTokens);assert.equal(a.neighbors.reduce((n,x)=>n+x.count,0),a.denominators.neighborEvents);assert.equal(a.dependencies.reduce((n,x)=>n+x.count,0),a.denominators.dependencyEvents);
 assert.equal(r.call("analyze_corpus_sample",{q:"zzzznotkazakh"}).matchedTokens,0);assert.throws(()=>r.call("analyze_corpus_sample",{q:"кітап",window:10}));
 const cases=[["get_research_catalogue","catalogue",{}],["list_research_knowledge","list",{kind:"culture"}],["get_research_knowledge","knowledge",{kind:"expression",id:"expression-1"}],["inspect_literacy_patterns","literacy",{text:"мектепқа"}],["analyze_corpus_sample","analyze",{q:"кітап",window:2}]];
 for(const [name,path,args] of cases){const h=await(await get("/api/v1/research/"+path+"?"+new URLSearchParams(args))).json(),m=await rpc({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}});assert.deepEqual((await m.json()).result.structuredContent,h);assert.equal(h.readOnly,true)}
});
