// Bounded research operations shared by HTTP, MCP and local browser tests.
import {literacy,culture,inspectLiteracy} from "../research-content.mjs";
import {studies,lexicon,forms,paradigms,tokenize,isWord,norm} from "../expression-data.mjs";
import {evidenceByStudy,historicalByStudy,sourceMetadata,researchLinks} from "../expression-evidence.mjs";
export function makeResearch(data){
 const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
 const str=(x,n,max=160)=>{if(typeof x!=="string"||!x.trim()||x.length>max)fail("Invalid "+n);return x.trim()};
 const int=(x,d,min,max)=>{if(x===undefined||x==="")return d;if(!/^\d+$/.test(String(x)))fail("Invalid integer");x=Number(x);if(!Number.isSafeInteger(x)||x<min||x>max)fail("Integer out of range");return x};
 const source={id:"ud-kk-ktb-r2.18",title:"UD Kazakh-KTB",version:"r2.18",url:"https://github.com/UniversalDependencies/UD_Kazakh-KTB/tree/r2.18",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/"};
 const byId=new Map(data.corpus.map(s=>[s.id,s]));
 const record=id=>{const s=byId.get(id);if(!s)fail("Unknown corpus record",404);return {id,text:s.text,source,document:id.split(":")[0],tokens:s.tokens.map(t=>({id:t[0],form:t[1],lemma:t[2],upos:t[3],features:t[4],head:t[5],deprel:t[6]}))}};
 const topicIds=new Set(data.editorial.topics.map(t=>t.id));
 const envelope=x=>({revision:data.revision,readOnly:true,official:false,...x});
 const allTokens=data.corpus.flatMap(s=>s.tokens.filter(t=>t[3]!=="PUNCT"));
 const catalogue=()=>envelope({sections:{expression:studies.length,literacy:literacy.length,culture:culture.length},corpus:{...source,sentences:data.corpus.length,nonPunctuationTokens:allTokens.length},status:"editorial_demo_not_independently_reviewed",paidModels:false});
 const summaries=kind=>kind==="expression"?studies.map((s,i)=>({id:"expression-"+(i+1),title:s.q,variants:s.v.length})):kind==="literacy"?literacy.map(x=>({id:x.id,title:x.title,kind:x.kind})):culture.map(x=>({id:x.id,title:x.title,recordId:x.recordId}));
 const list=p=>{const kind=p.kind||"expression";if(!["expression","literacy","culture"].includes(kind))fail("Unknown kind");return envelope({kind,items:summaries(kind)})};
 const get=p=>{const kind=str(p.kind,"kind"),id=str(p.id,"id");if(kind==="expression"){const i=studies.findIndex((s,i)=>"expression-"+(i+1)===id);if(i<0)fail("Unknown study",404);return envelope({kind,id,study:studies[i],words:[...new Set(studies[i].v.flatMap(v=>tokenize(v.text).filter(isWord).map(norm)))].map(w=>({word:w,...lexicon[w],morphemes:forms[w]||null,paradigm:paradigms[w]||null})),evidence:evidenceByStudy[i].map(x=>({...x,record:record(x.id)})),historical:{...historicalByStudy[i],record:record(historicalByStudy[i].id),work:sourceMetadata[historicalByStudy[i].document]},related:researchLinks[i].map(j=>"expression-"+(j+1)),status:"editorial_review_pending"})}
 if(kind==="literacy"){const item=literacy.find(x=>x.id===id);if(!item)fail("Unknown case",404);return envelope({kind,item})}
 if(kind==="culture"){const item=culture.find(x=>x.id===id);if(!item)fail("Unknown reading",404);return envelope({kind,item,record:record(item.recordId),work:sourceMetadata[item.recordId.split(":")[0]]||null})}fail("Unknown kind")};
 const inspect=p=>envelope(inspectLiteracy(str(p.text,"text",500)));
 const top=(m,n)=>[...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"kk")).slice(0,n).map(([label,count])=>({label,count}));
 const inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
 function analyze(p){
 const q=norm(str(p.q,"q")),mode=p.mode||"lemma",limit=int(p.limit,20,1,50),window=int(p.window,2,1,5),pos=p.pos||"",feature=p.feature||"",relation=p.relation||"";
 if(!["lemma","form"].includes(mode))fail("Invalid mode");for(const [n,v] of Object.entries({pos,feature,relation}))if(typeof v!=="string"||v.length>80)fail("Invalid "+n);
 const matches=[],formsCount=new Map(),neighbors=new Map(),deps=new Map(),docs=new Map(),examples=[];
 let matchedSentences=0,neighborEvents=0,dependencyEvents=0,filteredDenominator=0;
 for(const s of data.corpus){const words=s.tokens.filter(t=>t[3]!=="PUNCT"),doc=s.id.split(":")[0];let hit=false;
 for(let i=0;i<words.length;i++){const t=words[i];if(pos&&t[3]!==pos||feature&&!t[4].split("|").includes(feature)||relation&&t[6]!==relation)continue;filteredDenominator++;if(norm(t[mode==="lemma"?2:1])!==q)continue;
 hit=true;matches.push(t);inc(formsCount,t[1]);inc(docs,doc);
 for(let j=Math.max(0,i-window);j<=Math.min(words.length-1,i+window);j++){if(i===j)continue;inc(neighbors,words[j][2]);neighborEvents++}
 for(const other of words){if(other[0]===t[0])continue;if(other[5]===t[0]){inc(deps,"child:"+other[6]+":"+other[2]);dependencyEvents++}else if(other[0]===t[5]){inc(deps,"head:"+t[6]+":"+other[2]);dependencyEvents++}}
 if(examples.length<limit)examples.push({recordId:s.id,tokenId:t[0],form:t[1],text:s.text});
 }if(hit)matchedSentences++}
 return envelope({query:{q,mode,window,pos,feature,relation},source,denominators:{sentences:data.corpus.length,nonPunctuationTokens:allTokens.length,eligibleTokens:filteredDenominator,neighborEvents,dependencyEvents},matchedTokens:matches.length,matchedSentences,perMillionSampleTokens:allTokens.length?matches.length/allTokens.length*1e6:0,forms:top(formsCount,limit),neighbors:top(neighbors,limit),dependencies:top(deps,limit),documents:top(docs,limit),examples,limitation:"Sample only. Neighbor counts are positional events, not collocational significance. Documents are not a diachronic series."})
 }
 const S={type:"string",minLength:1,maxLength:160},K={enum:["expression","literacy","culture"]};
 const defs=[
 ["get_research_catalogue","Coverage and limitations of the research workspaces",{type:"object",properties:{},additionalProperties:false},catalogue],
 ["list_research_knowledge","List editorial research, literacy cases or cultural readings",{type:"object",properties:{kind:K},additionalProperties:false},list],
 ["get_research_knowledge","Retrieve structured editorial knowledge with attested records, source and uncertainty",{type:"object",properties:{kind:K,id:S},required:["kind","id"],additionalProperties:false},get],
 ["inspect_literacy_patterns","Check exact demonstration patterns, not a full spellchecker",{type:"object",properties:{text:{type:"string",minLength:1,maxLength:500}},required:["text"],additionalProperties:false},inspect],
 ["analyze_corpus_sample","Sample frequency, observed forms, positional neighbors and UD dependencies; denominators included",{type:"object",properties:{q:S,mode:{enum:["lemma","form"]},pos:S,feature:S,relation:S,limit:{type:"integer",minimum:1,maximum:50},window:{type:"integer",minimum:1,maximum:5}},required:["q"],additionalProperties:false},analyze]
 ];
 const tools=defs.map(([name,description,inputSchema])=>({name,description,inputSchema,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}}));
 function call(name,p={}){const d=defs.find(x=>x[0]===name);if(!d)fail("Unknown research tool",404);if(!p||Array.isArray(p)||typeof p!=="object")fail("Invalid arguments");for(const k of Object.keys(p))if(!Object.hasOwn(d[2].properties,k))fail("Unknown argument "+k);return d[3](p)}
 for(const x of [...literacy,...culture])if(!x.topics.every(t=>topicIds.has(t)))throw Error("Unknown grammar topic in "+x.id);
 for(const x of culture)if(!norm(record(x.recordId).text).includes(norm(x.match)))throw Error("Invalid cultural record "+x.id);
 return {tools,call};
}
