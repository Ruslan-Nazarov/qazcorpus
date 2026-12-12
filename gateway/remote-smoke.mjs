import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const base="https://qazcorpus.papanda-runaz.workers.dev";
const get=async(path,params={})=>{const u=new URL(path,base);for(const [k,v] of Object.entries(params))u.searchParams.set(k,String(v));const r=await fetch(u,{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);return r.json()};
const client=new Client({name:"qazcorpus-acceptance",version:"1.0.0"});
const transport=new StreamableHTTPClientTransport(new URL("/mcp",base));
let health;for(let i=0;i<24;i++){health=await get("/api/health");if(health.gatewayVersion==="0.6.0")break;console.log("Waiting for deployment",health.gatewayVersion);await new Promise(r=>setTimeout(r,8000))}assert.equal(health.gatewayVersion,"0.6.0","Expected new Worker deployment");assert.equal(health.ok,true);console.log("LIVE health revision",health.revision);
try{
 await client.connect(transport);
 console.log("LIVE MCP initialized",JSON.stringify(client.getServerVersion()));
 const tools=await client.listTools();
 const names=tools.tools.map(x=>x.name).sort();
 for(const name of ["get_catalogue","get_context","get_grammar_concept","get_sentence_analysis","get_source","get_statistics","get_word_analysis","search_corpus"])assert.ok(names.includes(name));
 // Existing operations tested even if this run races with Cloudflare deployment.
 if(names.includes("search_parallel")){assert.ok(names.includes("list_data_sources"));const p={q:"кітап",language:"kaz",target:"rus",limit:3};const a=await get("/api/v1/parallel",p);const m=await client.callTool({name:"search_parallel",arguments:p});assert.ok(!m.isError,JSON.stringify(m.content));const b=m.structuredContent??JSON.parse(m.content[0].text);for(const d of [a,b]){assert.ok(d.returned>0);for(const x of d.results){assert.ok(x.url&&x.licenseUrl);assert.ok(x.translations.every(t=>t.relation==="direct_translation_link"&&t.language==="rus"))}}assert.deepEqual(a,b);console.log("LIVE Tatoeba API/MCP",a.returned,b.returned,JSON.stringify(a.coverage),a.snapshotFetchedAt);}
 else console.log("New source adapter not deployed yet; baseline only");
 console.log("LIVE MCP tools",names.join(", "));
 async function compare(name,args,path){
  const m=await client.callTool({name,arguments:args});assert.ok(!m.isError,JSON.stringify(m.content));
  const actual=m.structuredContent??JSON.parse(m.content[0].text);const expected=await get(path,args);
  assert.deepEqual(actual,expected);console.log("MCP/API equal",name,JSON.stringify(args),actual.total??actual.scope?.sentences??actual.sentence?.id??actual.topic?.id??actual.card?.tokenId??actual.source?.id??"OK");return actual;
 }
 if(names.includes("lookup_dictionary")){const d=await compare("lookup_dictionary",{word:"кітап"},"/api/v1/dictionary");assert.ok(d.total>0&&d.entries[0].historyUrl);console.log("LIVE dictionary",JSON.stringify(d.coverage));}
 assert.ok(names.includes("lookup_dictionary")&&names.includes("search_named_entities")&&names.includes("search_parallel"));const n=await compare("search_named_entities",{q:"LOCATION",mode:"entity",limit:2},"/api/v1/entities");assert.ok(n.total>0&&n.results.some(x=>x.tokens.some(t=>t[1].endsWith("LOCATION"))));const inventory=await compare("list_data_sources",{},"/api/v1/sources");assert.equal(inventory.officialInventory.length,43);console.log("LIVE KazNERD",JSON.stringify(n.coverage));
 assert.ok(names.includes("get_form_observations"),"Stage 4 tool missing");
 const obs=await compare("get_form_observations",{q:"кітап",mode:"lemma"},"/api/v1/observations");assert.equal(obs.status,"attested");assert.ok(obs.matchedTokens>0);assert.ok(obs.observations.every(x=>x.examples.length>0));
 const absent=await compare("get_form_observations",{q:"zzzznotkazakh",mode:"form"},"/api/v1/observations");assert.equal(absent.status,"not_attested");assert.equal(absent.matchedTokens,0);
 const page=await fetch(new URL("/gateway.html",base));assert.equal(page.status,200);assert.ok((await page.text()).includes('id="obsform"'),"Stage 4 UI missing");
 const c=await compare("get_catalogue",{},"/api/v1/catalogue");assert.equal(c.scope.sentences,1078);assert.equal(c.editorial.cards,614);
 const x=await compare("search_corpus",{q:"кітап"},"/api/v1/search");assert.ok(x.total>0);
 const y=await compare("search_corpus",{pos:"VERB",feature:"Case=Dat"},"/api/v1/search");
 await compare("get_context",{id:x.results[0].id},"/api/v1/context");
 await compare("get_sentence_analysis",{id:"kz_4"},"/api/v1/sentence");
 await compare("get_word_analysis",{id:"kz_4:2"},"/api/v1/word");
 await compare("get_grammar_concept",{id:"kk.noun.dat"},"/api/v1/grammar");
 await compare("get_statistics",{q:"кітап"},"/api/v1/stats");
 await compare("get_source",{id:"ud-kk-ktb-r2.18"},"/api/v1/source");
 assert.ok(names.includes("analyze_morphology")&&names.includes("generate_morphology"));
 const samples=[["кітаптар","кітап<n><pl><nom>"],["кітаптарға","кітап<n><pl><dat>"]];
 for(const [form,lexical] of samples){const a=await compare("analyze_morphology",{q:form},"/api/v1/morphology/analyze");assert.ok(a.results.some(x=>x.output===lexical),JSON.stringify(a));const g=await compare("generate_morphology",{q:lexical},"/api/v1/morphology/generate");assert.ok(g.results.some(x=>x.output===form),JSON.stringify(g));console.log("LIVE HFST roundtrip",form,lexical,JSON.stringify(a.results),JSON.stringify(g.results))}
 const unknown=await compare("analyze_morphology",{q:"zzzznotkazakh"},"/api/v1/morphology/analyze");assert.equal(unknown.results.length,0);
 const invalid=await fetch(new URL("/api/v1/morphology/generate?q=invalid",base));assert.equal(invalid.status,400);
 const ui=await fetch(new URL("/gateway.html",base));assert.ok((await ui.text()).includes('id="morphform"'));
 const manifest=await get("/morphology/manifest.json");for(const mode of ["analyze","generate"]){const m=manifest.models[mode];assert.ok(m.bytes>0&&/^[a-f0-9]{64}$/.test(m.sha256));const r=await fetch(new URL("/morphology/"+m.file,base));assert.equal(r.status,200);const bytes=await r.arrayBuffer();assert.equal(bytes.byteLength,m.bytes);const hash=Buffer.from(await crypto.subtle.digest("SHA-256",bytes)).toString("hex");assert.equal(hash,m.sha256)}
 console.log("LIVE HFST model hashes verified");
 const bad=await client.callTool({name:"search_corpus",arguments:{}});assert.equal(bad.isError,true);console.log("Invalid query rejected");
 const rc=await compare("get_research_catalogue",{},"/api/v1/research/catalogue");assert.equal(rc.sections.expression,15);assert.equal(rc.sections.literacy,12);assert.equal(rc.sections.culture,12);
 await compare("get_research_knowledge",{kind:"expression",id:"expression-1"},"/api/v1/research/knowledge");
 await compare("get_research_knowledge",{kind:"culture",id:"thought"},"/api/v1/research/knowledge");
 const lr=await compare("inspect_literacy_patterns",{text:"мектепқа"},"/api/v1/research/literacy");assert.equal(lr.matches[0].suggested,"мектепке");
 const sr=await compare("analyze_corpus_sample",{q:"кітап",window:2},"/api/v1/research/analyze");assert.equal(sr.matchedTokens,4);
 const wp=await fetch(new URL("/research-workspace.html",base));assert.equal(wp.status,200);assert.ok((await wp.text()).includes('data-tab="literacy"'));
 console.log("REMOTE RESEARCH ACCEPTANCE PASSED");
 console.log("REMOTE MCP ACCEPTANCE PASSED");
}finally{await client.close()}
